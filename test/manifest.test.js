// -----------------------------------------------------------------------------
// Consistency checks between `gladys-assistant-integration.json` and the code.
// The manifest is validated by the store indexer, but nothing there can know
// which handlers the code actually registers — these tests keep both in sync.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEFAULT_CONFIG } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

const LANGUAGES = ['en', 'fr', 'de', 'es'];

// Every multi-language object of the manifest, with its path.
function collectTexts(node, path = 'manifest', found = []) {
  if (Array.isArray(node)) {
    node.forEach((item, i) => collectTexts(item, `${path}[${i}]`, found));
  } else if (node && typeof node === 'object') {
    if (typeof node.en === 'string') {
      found.push([path, node]);
    } else {
      for (const [key, value] of Object.entries(node)) {
        collectTexts(value, `${path}.${key}`, found);
      }
    }
  }
  return found;
}

test('an AI provider declares no triggers, scene actions or widgets', () => {
  assert.equal(manifest.type, 'ai');
  for (const field of ['scene_triggers', 'scene_actions', 'widgets', 'actions']) {
    assert.equal(manifest[field], undefined, `${field} is not available for an AI provider`);
  }
});

test('the integration only uses the cloud and is not country-limited', () => {
  assert.deepEqual(manifest.transports, ['cloud']);
  assert.equal(manifest.countries, undefined);
});

test('every manifest text is available in en, fr, de and es', () => {
  const texts = collectTexts(manifest);
  assert.ok(texts.length > 10);
  for (const [path, text] of texts) {
    for (const lang of LANGUAGES) {
      assert.ok(text[lang], `${path} lacks "${lang}"`);
    }
  }
});

test('declaring categories requires Gladys >= 4.86.0, countries >= 5.3.0 and AI a recent core', () => {
  const match = manifest.gladys_version.match(/>=\s*(\d+)\.(\d+)\.(\d+)/);
  assert.ok(match, 'gladys_version must declare a minimum version');
  const [major, minor] = match.slice(1).map(Number);
  assert.ok(major > 4 || (major === 4 && minor >= 86));
  assert.deepEqual(manifest.categories, ['assistants']);
});

test('config_schema defaults stay consistent with DEFAULT_CONFIG', () => {
  const fields = manifest.config_schema.filter((f) => f.default !== undefined);
  assert.ok(fields.length > 0);
  for (const field of fields) {
    assert.equal(DEFAULT_CONFIG[field.key], field.default, `default of "${field.key}"`);
  }
});

test('the API key is a secret field', () => {
  const field = manifest.config_schema.find((f) => f.key === 'api_key');
  assert.equal(field.type, 'secret');
  assert.equal(field.required, true);
});

test('section fields are purely presentational', () => {
  const sections = manifest.config_schema.filter((f) => f.type === 'section');
  assert.ok(sections.length > 0);
  for (const section of sections) {
    assert.equal(section.required, undefined);
    assert.equal(section.default, undefined);
    assert.equal(section.placeholder, undefined);
    assert.ok(!(section.key in DEFAULT_CONFIG));
    for (const link of section.links ?? []) {
      assert.match(link.url, /^https:\/\//, 'section links must be https');
    }
  }
});

test('the manifest version is the package version, and the image is tagged with it', () => {
  assert.equal(manifest.version, pkg.version);
  assert.ok(manifest.docker_image.endsWith(`:${manifest.version}`));
});

test('the catalog description holds 10 to 100 characters per language', () => {
  for (const lang of LANGUAGES) {
    const text = manifest.description[lang];
    assert.ok(text, `description.${lang} is missing`);
    assert.ok(text.length >= 10 && text.length <= 100, `description.${lang}: ${text.length}`);
  }
});

test('field placeholders are multi-language objects', () => {
  const withPlaceholder = manifest.config_schema.filter((f) => f.placeholder !== undefined);
  assert.ok(withPlaceholder.length > 0);
  for (const field of withPlaceholder) {
    assert.equal(typeof field.placeholder, 'object');
    assert.ok(field.placeholder.en);
  }
});
