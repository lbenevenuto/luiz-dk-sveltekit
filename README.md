# luiz.dk

Personal URL shortener and playground for serverless tooling. Built with SvelteKit, Bun, and Cloudflare Pages, with Drizzle ORM on SQLite/D1.

## Features

- Short URLs with optional expiry and normalized URLs
- Clerk auth with admin area
- D1 + KV + Durable Object counter
- Analytics via Cloudflare Analytics Engine
- Sentry error tracking (optional)

## Requirements

- Bun (CI pins the version in `.github/actions/setup/action.yml`)
- Node >= 26.13 for semantic-release and Wrangler tooling

## Environment

See `.env.example` for the variables. Copy it to `.env` for local dev and for `bun run build`, and fill in the Clerk keys: without them the pages answer 500. For Cloudflare Pages preview, also copy `.dev.vars.example` to `.dev.vars`. While `.dev.vars` exists, `bun run dev` takes the Worker variables from it instead of `.env`.

## Local development

```sh
bun install
cp .env.example .env
bun run db:migrate
bun run dev
```

Local data lives in `./data/local.db`.

## Cloudflare preview (Pages)

```sh
bun run build
cp .dev.vars.example .dev.vars
bunx wrangler d1 migrations apply luiz_dk --local
bun run preview
```

The preview cannot create new short links, because their counter runs in a separate Worker (`durable-object-global-counter`).

## Database and migrations

- Generate migrations: `bun run db:generate`
- Apply locally: `bun run db:migrate`
- Apply to production D1: `bun run db:migrate:prod` (requires Cloudflare env vars)

## Scripts

- Lint: `bun run lint`
- Typecheck: `bun run check`
- Test: `bun run test`

## Docs

- `docs/CLERK_SETUP.md`
- `AGENTS.md`
