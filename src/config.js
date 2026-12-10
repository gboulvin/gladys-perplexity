// Configuration filled in by the user from the manifest `config_schema`.
// Defaults MUST stay consistent with the manifest `default` values.
export const DEFAULT_CONFIG = {
  model: 'sonar',
  fast_model: 'sonar',
  search_recency: 'any',
  temperature: 0.2,
};

export const SEARCH_RECENCY_VALUES = ['any', 'hour', 'day', 'week', 'month', 'year'];

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings, and a cleared field as an empty string).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const text = (value, fallback) =>
    typeof value === 'string' && value.trim() !== '' ? value.trim() : fallback;
  const temperature = Number(raw.temperature ?? DEFAULT_CONFIG.temperature);
  return {
    api_key: text(raw.api_key, ''),
    model: text(raw.model, DEFAULT_CONFIG.model),
    fast_model: text(raw.fast_model, DEFAULT_CONFIG.fast_model),
    search_recency: SEARCH_RECENCY_VALUES.includes(raw.search_recency)
      ? raw.search_recency
      : DEFAULT_CONFIG.search_recency,
    temperature: Number.isFinite(temperature)
      ? Math.min(2, Math.max(0, temperature))
      : DEFAULT_CONFIG.temperature,
  };
}
