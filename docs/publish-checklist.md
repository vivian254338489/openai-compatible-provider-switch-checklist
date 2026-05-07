# Publish Checklist

Use this checklist before publishing a public GitHub repo or release.

## Required QA

- Run `npm run check`.
- Run one CLI demo with the included fixtures.
- Confirm the project is offline-first and does not call real APIs.
- Confirm fixtures contain no API keys, bearer tokens, account IDs, or private customer data.
- Confirm README includes `https://www.tken.shop/v1`.
- Confirm README includes the primary CTA:
  `https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_switch_checklist&utm_content=readme_hero_cta`
- Confirm README includes:
  `Disclosure: I work on TKEN-related developer tooling.`
- Confirm README clearly says the project is independent and unofficial.
- Confirm copy avoids risky claims: official partner, reseller, guaranteed, unlimited, cheapest, uptime promises, or speed promises.

## Suggested GitHub Metadata

- Repository name: `openai-compatible-provider-switch-checklist`
- Description: `Offline checklist CLI for OpenAI-compatible provider migration, base_url switches, and route comparison.`
- Homepage: `https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_switch_checklist&utm_content=repo_homepage`
- Topics: `openai-compatible`, `provider-migration`, `base-url`, `llm-routing`, `model-aliases`, `tool-calling`, `embeddings`, `nodejs`, `cli`, `checklist`

## Release Angle

Use a practical release title:

```text
v0.1.0 Offline provider switch checklist
```

Release note focus:

- fixture-based provider comparison
- SDK env var changes
- model alias mapping
- route and capability checks
- rollback plan

## Post-Publish

- Create one issue for fixture schema examples.
- Create one issue for CI coverage.
- Verify the repo homepage, description, topics, release, and issues are visible.
