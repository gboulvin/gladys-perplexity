# Perplexity

Answers with built-in web search: news, opening hours and more.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Perplexity** and click **Install**.
3. Wait for the container to start.

## Configuration

1. Create an API key in your [Perplexity account](https://docs.perplexity.ai/).
2. Open the **Configuration** tab of the integration and paste the key.
3. Optionally pick the models (`sonar` by default, `sonar-pro` for deeper answers), the search recency and the temperature.
4. In the Gladys AI settings, select **Perplexity** as the AI provider.

## Usage

Once selected, every AI request of Gladys (chat, intent router, scenes, weekly digest) is answered by Perplexity, with fresh information from the web such as news or opening hours. The sources found are listed at the end of each answer.

Limits: Perplexity's Sonar models do not support tool calling, so they answer questions but cannot control devices or create scenes by themselves.

## Privacy

Perplexity is a cloud service: your messages and the data Gladys attaches to them are sent to Perplexity, and your API key usage is billed by Perplexity. There are no scene triggers, scene actions or widgets for an AI provider.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-perplexity/issues).
