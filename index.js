// Entry point: SDK wiring only. Perplexity is an AI provider (manifest
// `type: "ai"`): Gladys relays its chat completion requests to onAiChat.
// Handlers are registered BEFORE connect().

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { askPerplexity } from './src/perplexity.js';

const gladys = new GladysIntegration();

const MISSING_KEY = {
  en: 'API key missing.',
  fr: 'Clé d’API manquante.',
  de: 'API-Schlüssel fehlt.',
  es: 'Falta la clave de API.',
};

const reportStatus = () =>
  gladys.setConnectionStatus(Boolean(config.api_key), config.api_key ? undefined : MISSING_KEY);

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

gladys.onAiChat(async (request) => {
  logger.info(`onAiChat <- purpose=${request.purpose ?? 'chat'}`);
  return askPerplexity(request, config);
});

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  await reportStatus();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await reportStatus();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Perplexity integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
