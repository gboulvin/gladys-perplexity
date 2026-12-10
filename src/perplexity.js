// -----------------------------------------------------------------------------
// Perplexity driver: turns a Gladys chat completion request into a call to the
// Perplexity API (OpenAI-compatible, with web search built in) and the answer
// back into an OpenAI-compatible completion.
//
// The Sonar models do not support tool calling, so the tools of the request
// are dropped and any tool exchange is flattened to plain text: Gladys gets
// web-grounded answers, but Perplexity cannot drive devices by itself.
// -----------------------------------------------------------------------------

import { AI_CHAT_PURPOSES } from '@gladysassistant/integration-sdk';

export const API_URL = 'https://api.perplexity.ai/chat/completions';
// Below the 120 s / 20 s the core waits for, so the user gets our own error.
const TIMEOUT_MS = 100_000;
const FAST_TIMEOUT_MS = 18_000;

// Content of a message as plain text (image parts and the like are dropped).
function textOf(content) {
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .filter((part) => part?.type === 'text' && typeof part.text === 'string')
      .map((part) => part.text)
      .join('\n');
  }
  return '';
}

/**
 * Perplexity wants optional system messages first, then strictly alternating
 * user / assistant turns ending on a user one. Flatten the tool exchanges to
 * text and merge consecutive turns of the same role.
 */
export function convertMessages(messages = []) {
  const system = [];
  const turns = [];
  const push = (role, text) => {
    if (!text) {
      return;
    }
    const last = turns.at(-1);
    if (last && last.role === role) {
      last.content += `\n\n${text}`;
    } else {
      turns.push({ role, content: text });
    }
  };
  for (const message of messages) {
    const text = textOf(message.content);
    if (message.role === 'system') {
      if (text) {
        system.push(text);
      }
    } else if (message.role === 'assistant') {
      push('assistant', text);
    } else if (message.role === 'tool') {
      push('user', `Tool result:\n${text}`);
    } else {
      push('user', text);
    }
  }
  // The first turn must be a user one.
  while (turns.length > 0 && turns[0].role !== 'user') {
    turns.shift();
  }
  const result = [];
  if (system.length > 0) {
    result.push({ role: 'system', content: system.join('\n\n') });
  }
  return [...result, ...turns];
}

/**
 * Build the Perplexity request body from a Gladys chat completion request.
 */
export function buildBody(request, config) {
  const fast = request.purpose === AI_CHAT_PURPOSES.INTENT_CLASSIFICATION;
  const body = {
    model: fast ? config.fast_model : config.model,
    messages: convertMessages(request.messages),
    temperature: config.temperature,
  };
  if (Number.isInteger(request.max_tokens) && request.max_tokens > 0) {
    body.max_tokens = request.max_tokens;
  }
  if (config.search_recency !== 'any') {
    body.search_recency_filter = config.search_recency;
  }
  return body;
}

/**
 * Ask Perplexity. Resolves an OpenAI-compatible completion whose content ends
 * with the sources Perplexity used, when it returned any.
 * @param {object} request Gladys chat completion request
 * @param {object} config normalized config
 * @param {typeof fetch} [fetchImpl] injectable for the tests
 */
export async function askPerplexity(request, config, fetchImpl = fetch) {
  if (!config.api_key) {
    throw new Error('No Perplexity API key: fill it in the integration configuration.');
  }
  const body = buildBody(request, config);
  if (body.messages.every((m) => m.role === 'system')) {
    throw new Error('The request holds no user message.');
  }
  const fast = request.purpose === AI_CHAT_PURPOSES.INTENT_CLASSIFICATION;
  const response = await fetchImpl(API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.api_key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(fast ? FAST_TIMEOUT_MS : TIMEOUT_MS),
  });
  if (!response.ok) {
    // Status only: never echo the key, and the body may repeat the request.
    throw new Error(`Perplexity API error (HTTP ${response.status}).`);
  }
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Perplexity returned an answer without text.');
  }
  const sources = Array.isArray(data.citations)
    ? data.citations.filter((url) => typeof url === 'string').slice(0, 5)
    : [];
  const withSources =
    sources.length > 0 && !fast
      ? `${content}\n\nSources:\n${sources.map((url) => `- ${url}`).join('\n')}`
      : content;
  return { choices: [{ message: { role: 'assistant', content: withSources } }] };
}
