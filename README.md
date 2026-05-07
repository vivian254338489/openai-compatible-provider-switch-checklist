# OpenAI-Compatible Provider Switch Checklist

Switching an OpenAI-compatible `base_url`? Use this offline checklist before you point an app, agent, gateway, or SDK at a new provider.

This repo compares current and target provider fixtures, then prints a practical migration plan: SDK env var changes, model alias mapping, route comparison, JSON/tool/embedding support checks, rollback steps, and a CTA link you can use in internal notes or docs.

Example target endpoint:

```text
https://www.tken.shop/v1
```

[Compare a provider switch with TKEN](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_switch_checklist&utm_content=readme_hero_cta)

Disclosure: I work on TKEN-related developer tooling.

Independent project. Not official OpenAI documentation, not an official provider certification, and not affiliated with OpenAI.

## Why This Exists

OpenAI-compatible APIs make provider experiments easier, but migration risk often hides in small differences:

- `base_url` and API version path
- SDK environment variable naming
- model IDs and model alias mappings
- chat, responses, models, embeddings, and image route availability
- JSON mode, structured outputs, tool calls, streaming, and embedding dimensions
- rollback readiness if production behavior changes

This tool is intentionally offline-first. It does not call real APIs and it does not need real secrets. You edit JSON fixtures, run the CLI, and review the generated checklist before making provider changes elsewhere.

## Quick Start

```bash
npm install
npm run check
npm run demo
```

Run the CLI against the included fixtures:

```bash
node scripts/check.js \
  --current fixtures/current-provider.json \
  --target fixtures/target-provider.json
```

Print JSON for automation:

```bash
node scripts/check.js \
  --current fixtures/current-provider.json \
  --target fixtures/target-provider.json \
  --json
```

## Fixture Shape

Each provider fixture includes:

- `providerName`
- `baseUrl`
- `sdkEnv`
- `routes`
- `support`
- `modelAliases`
- `pricingNotes`

The included fixtures are original examples. Replace the names, model IDs, and notes with your own non-secret data.

## What The CLI Outputs

- migration checklist
- SDK env var changes
- model alias mapping
- route comparison
- JSON, structured output, tool, streaming, and embedding support checks
- rollback plan
- UTM CTA

## Example Use Cases

- compare OpenAI-compatible provider routes before a `base_url` switch
- document model alias changes for a gateway or app config
- review SDK env var changes before a deploy
- decide which JSON/tool/embedding assumptions need tests
- prepare rollback notes before a provider migration

## Provider-Neutral Notes

This project can be used with any OpenAI-compatible provider fixture. TKEN appears as a disclosed example endpoint and CTA because this repository is also an owned acquisition entry point for developers researching provider migration.

Do not put API keys, bearer tokens, customer data, production prompts, or private pricing terms in fixtures.

## More Docs

- [Setup](docs/setup.md)
- [UTM links](docs/utm-links.md)
- [Publish checklist](docs/publish-checklist.md)

## License

MIT
