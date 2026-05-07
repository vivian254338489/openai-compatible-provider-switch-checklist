# Setup

This project is a local Node CLI. It compares JSON fixtures only and does not call a provider API.

## Requirements

- Node.js 18 or newer
- npm

## Install

```bash
npm install
```

## Run Checks

```bash
npm run check
```

## Run The Demo

```bash
npm run demo
```

## Use Your Own Fixtures

Copy the example fixtures:

```bash
cp fixtures/current-provider.json fixtures/my-current-provider.json
cp fixtures/target-provider.json fixtures/my-target-provider.json
```

Edit the copies with non-secret data, then run:

```bash
node scripts/check.js \
  --current fixtures/my-current-provider.json \
  --target fixtures/my-target-provider.json
```

## Fixture Guidance

- Keep `baseUrl` to a public host and API version path, such as `https://www.tken.shop/v1`.
- Use placeholder model IDs when you do not want to publish real routing details.
- Use `pricingNotes` as a reminder to verify pricing in your private source of truth.
- Never commit API keys, bearer tokens, account IDs, or private customer data.

## Output Review

Before switching a real app, review:

- target-side route removals
- missing JSON, tool, streaming, or embedding support
- aliases that need a new target model
- env var names and deployment secret values
- rollback env values and deploy path
