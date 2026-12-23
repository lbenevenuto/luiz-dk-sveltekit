# luiz.dk

Personal URL shortener and playground for serverless tooling. Built with SvelteKit, Bun, and Cloudflare Workers, with Drizzle ORM on SQLite/D1.

## Features

- Short URLs with optional expiry and normalized URLs
- Clerk auth with admin area
- D1 + KV + Durable Object counter
- Analytics via Cloudflare Analytics Engine
- Sentry error tracking (optional)

## Requirements

- Bun (CI pins the version in `.github/actions/setup/action.yml`)
- Node >= 26.13 for semantic-release and the Cloudflare CLI (`cf`)

## Environment

See `.env.example` for the variables. Copy it to `.env` for local dev and for `bun run build`, and fill in the Clerk keys: without them the pages answer 500. `bun run preview` reads the same file. Delete an old `.dev.vars`: the preview would take the secrets from there and everything else from `.env`.

The live values, except the secrets, are in `cloudflare.config.ts`.

## Local development

```sh
bun install
cp .env.example .env
bun run db:migrate
bun run dev
```

Local data lives in `./data/local.db`.

## Cloudflare preview (Workers)

```sh
bunx cf d1 migrations apply f3811db7-7a47-4476-af34-8bb5d8ad7358 --local
bun run preview
```

Do not leave out `--local`: without it, `cf` migrates the live database.

`bun run preview` makes its own build with the values from `.env`. Run `bun run build` again before a manual deploy, and deploy with `bunx cf deploy --prebuilt --mode production`, which refuses a preview build. For that build, set `PUBLIC_SENTRY_DSN` and `SENTRY_AUTH_TOKEN` in the shell, or browser errors and source maps do not reach Sentry.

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
