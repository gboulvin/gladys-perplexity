import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { validateAiCompletion } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from '../src/config.js';
import { askPerplexity, buildBody, convertMessages } from '../src/perplexity.js';

const config = normalizeConfig({ api_key: 'pplx-secret' });

const fakeFetch = (payload, status = 200) => {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return { ok: status < 400, status, json: async () => payload };
  };
  impl.calls = calls;
  return impl;
};

test('convertMessages merges system messages, flattens tools and alternates roles', () => {
  const result = convertMessages([
    { role: 'system', content: 'Be brief.' },
    { role: 'system', content: 'Speak French.' },
    { role: 'assistant', content: 'Hello' },
    { role: 'user', content: [{ type: 'text', text: 'News?' }, { type: 'image_url' }] },
    { role: 'user', content: 'Today.' },
    { role: 'assistant', content: null, tool_calls: [] },
    { role: 'tool', content: '{"ok":true}', tool_call_id: 'a' },
  ]);
  assert.deepEqual(result, [
    { role: 'system', content: 'Be brief.\n\nSpeak French.' },
    { role: 'user', content: 'News?\n\nToday.\n\nTool result:\n{"ok":true}' },
  ]);
});

test('buildBody picks the fast model for the router and drops the tools', () => {
  const request = {
    messages: [{ role: 'user', content: 'hi' }],
    tools: [{ type: 'function', function: { name: 'x' } }],
    tool_choice: 'auto',
    purpose: 'intent-classification',
    max_tokens: 50,
  };
  const body = buildBody(request, normalizeConfig({ model: 'sonar-pro', fast_model: 'sonar' }));
  assert.equal(body.model, 'sonar');
  assert.equal(body.max_tokens, 50);
  assert.equal(body.tools, undefined);
  assert.equal(body.tool_choice, undefined);
  assert.equal(
    buildBody({ messages: [] }, normalizeConfig({ model: 'sonar-pro' })).model,
    'sonar-pro',
  );
});

test('buildBody sends the recency filter only when set', () => {
  assert.equal(buildBody({ messages: [] }, config).search_recency_filter, undefined);
  const day = normalizeConfig({ search_recency: 'day' });
  assert.equal(buildBody({ messages: [] }, day).search_recency_filter, 'day');
});

test('askPerplexity calls the API with the key and appends the sources', async () => {
  const fetchImpl = fakeFetch({
    choices: [{ message: { content: 'It rains.' } }],
    citations: ['https://example.com/a', 'https://example.com/b'],
  });
  const completion = await askPerplexity(
    { messages: [{ role: 'user', content: 'Weather?' }] },
    config,
    fetchImpl,
  );
  assert.equal(fetchImpl.calls[0].url, 'https://api.perplexity.ai/chat/completions');
  assert.equal(fetchImpl.calls[0].init.headers.Authorization, 'Bearer pplx-secret');
  assert.match(
    completion.choices[0].message.content,
    /^It rains\.\n\nSources:\n- https:\/\/example.com\/a/,
  );
  assert.deepEqual(validateAiCompletion(completion), []);
});

test('askPerplexity leaves the router answer free of sources', async () => {
  const fetchImpl = fakeFetch({
    choices: [{ message: { content: 'chat' } }],
    citations: ['https://example.com/a'],
  });
  const completion = await askPerplexity(
    { messages: [{ role: 'user', content: 'x' }], purpose: 'intent-classification' },
    config,
    fetchImpl,
  );
  assert.equal(completion.choices[0].message.content, 'chat');
});

test('askPerplexity fails without key, without user message, and on API errors', async () => {
  const request = { messages: [{ role: 'user', content: 'x' }] };
  await assert.rejects(askPerplexity(request, normalizeConfig(), fakeFetch({})), /API key/);
  await assert.rejects(
    askPerplexity({ messages: [{ role: 'system', content: 's' }] }, config, fakeFetch({})),
    /no user message/,
  );
  await assert.rejects(askPerplexity(request, config, fakeFetch({}, 401)), (err) => {
    assert.match(err.message, /HTTP 401/);
    assert.doesNotMatch(err.message, /pplx-secret/);
    return true;
  });
  await assert.rejects(askPerplexity(request, config, fakeFetch({ choices: [] })), /without text/);
});

test('the SDK fake Gladys relays a chat request to the handler', async () => {
  const gladys = createFakeGladys();
  const fetchImpl = fakeFetch({ choices: [{ message: { content: 'Hi' } }] });
  gladys.onAiChat((request) => askPerplexity(request, config, fetchImpl));
  await gladys.connect();
  const ack = await gladys.fake.aiChat({ messages: [{ role: 'user', content: 'Hello' }] });
  assert.equal(ack.success, true);
  assert.equal(ack.data.choices[0].message.content, 'Hi');
  await gladys.disconnect();
});
