# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- Perplexity AI provider (manifest type `ai`): Gladys chat completion requests are answered by the Perplexity API with built-in web search, sources appended to the answer.
- Configuration: API key, model, fast model for the intent router, search recency and temperature.
- Descriptions and manifest texts in English, French, German and Spanish; documentation in the same four languages.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The template demo devices, weather example, scene triggers, scene actions and widget.

[Unreleased]: https://github.com/gboulvin/gladys-perplexity/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-perplexity/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-perplexity/releases/tag/v1.1.0
