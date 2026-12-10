import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and no key when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), { api_key: '', ...DEFAULT_CONFIG });
});

test('normalizeConfig keeps and trims the user values', () => {
  const config = normalizeConfig({
    api_key: ' pplx-1 ',
    model: 'sonar-pro',
    search_recency: 'day',
  });
  assert.equal(config.api_key, 'pplx-1');
  assert.equal(config.model, 'sonar-pro');
  assert.equal(config.search_recency, 'day');
});

test('normalizeConfig falls back on empty or invalid values', () => {
  const config = normalizeConfig({ model: '  ', search_recency: 'decade', temperature: 'abc' });
  assert.equal(config.model, DEFAULT_CONFIG.model);
  assert.equal(config.search_recency, 'any');
  assert.equal(config.temperature, DEFAULT_CONFIG.temperature);
});

test('normalizeConfig coerces and clamps the temperature', () => {
  assert.equal(normalizeConfig({ temperature: '0.7' }).temperature, 0.7);
  assert.equal(normalizeConfig({ temperature: 9 }).temperature, 2);
  assert.equal(normalizeConfig({ temperature: -1 }).temperature, 0);
});
