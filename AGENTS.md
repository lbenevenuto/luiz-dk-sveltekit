# AGENTS.md

> Guidelines for AI coding agents operating in this repository.

## CRITICAL RULES — NEVER SKIP

- **Never commit or push** without explicit user instruction
- **Never skip writing tests** — all new code requires test coverage
- **Never make unrelated changes** — stick strictly to the assigned task
- **Never use `any` type** — define proper TypeScript types
- **Never disable ESLint rules** — fix the underlying issue instead (exception: external lib typedefs in `app.d.ts`)
- **Never create files** unless absolutely necessary
- **Never proactively create documentation** unless explicitly requested
- **Never over-engineer** — build only what's requested

### Required Workflow

- Use **GitHub MCP tools** for PRs/issues/branches (not CLI commands)
- Use **Context7** for library documentation lookups
- Add **Copilot as reviewer** on PRs, assign PR to author
- Keep PR descriptions **concise** — no AI attribution
- Read **all links** in prompts before implementing
- Run `bun run lint && bun run check && bun run test` before completing tasks
- Use **Conventional Commits** for semantic-release
- Update **AGENTS.md** after changes that affect conventions

#### Verification Required

**AFTER each workflow step, VERIFY it succeeded:**

| Workflow Item        | Verification Action                                       |
| -------------------- | --------------------------------------------------------- |
| Create PR            | Read PR to confirm it exists with correct title/body      |
| Add Copilot reviewer | Read PR to confirm `requested_reviewers` includes Copilot |
| Assign PR to author  | Read PR to confirm `assignees` includes PR author         |
| Run lint/check/test  | Confirm exit code 0, do not proceed on failure            |

**Never assume a command succeeded — always verify the result.**

---

## Commit Convention

Uses [semantic-release](https://semantic-release.gitbook.io/semantic-release/) — commits directly control versioning.

| Commit message                                                        | Release type |
| --------------------------------------------------------------------- | ------------ |
| `fix(scope): description`                                             | Patch        |
| `docs`, `refactor`, `style`, `ci`, `build`, `chore`, `test` or `perf` | Patch        |
| `feat(scope): description`                                            | Minor        |
| `perf(scope): description` + `BREAKING CHANGE:` footer                | Major        |

---

## Tech Stack

- **Framework:** SvelteKit (Svelte 5 runes) on Cloudflare Workers
- **Runtime:** Bun (package manager), Node >= 26.13 (for semantic-release and the Cloudflare CLI, `cf`)
- **Database:** Drizzle ORM on SQLite (local) / Cloudflare D1 (prod)
- **Auth:** Clerk (`@clerk/backend` server-side, JS SDK client-side with types from `@clerk/shared/types`; raise the major version of `@clerk/shared` only together with the script versions in `src/routes/+layout.svelte`)
- **Styling:** Tailwind CSS v4 (utility-first)
- **Validation:** Zod v4
- **Monitoring:** Sentry (`@sentry/sveltekit`)
- **Cloudflare Bindings:** D1 (DB), KV (CACHE), Analytics Engine, Durable Objects

---

## Commands

| Task               | Command                                                                      |
| ------------------ | ---------------------------------------------------------------------------- |
| Install            | `bun install`                                                                |
| Dev                | `bun run dev`                                                                |
| Build              | `bun run build`                                                              |
| Preview            | `bun run preview`                                                            |
| Lint               | `bun run lint`                                                               |
| Format             | `bun run format`                                                             |
| Typecheck          | `bun run check`                                                              |
| Generate types     | `bun run types` (writes `.cloudflare/types/index.d.ts`)                      |
| Tail logs          | `bun run tail` (stream logs from the live Worker)                            |
| Test (all)         | `bun run test`                                                               |
| Test (watch)       | `bun run test:unit`                                                          |
| Test (single file) | `bunx vitest run src/lib/adapters/analytics.test.ts`                         |
| Test (by name)     | `bunx vitest run -t "should handle errors"`                                  |
| Test (coverage)    | `bun run test -- --coverage`                                                 |
| DB generate        | `bun run db:generate`                                                        |
| DB migrate (local) | `bun run db:migrate`                                                         |
| DB migrate (prod)  | `bun run db:migrate:prod`                                                    |
| Clear artifacts    | `bun run clear` (cleanup script; see `package.json` for exact paths removed) |

**CI:** Runs `lint -> check -> test (with coverage thresholds) -> build` on push to `main` and all PRs. Uses `.github/actions/setup` which installs Node 26 and Bun 1.5.0 and runs `bun install --frozen-lockfile`.

**Pre-commit:** Husky + lint-staged runs prettier + eslint on `*.{js,ts,svelte}` and prettier on `json`, `jsonc`, `css`, `html`, `md`, `yml`.

**Deploy:** Triggered on GitHub release published. CI runs `bun run build`, then `bunx cf deploy --prebuilt --mode production` with the release tag and commit. `--mode production` refuses a build made by `bun run preview`. A deploy keeps the secrets that are already stored on the Worker. Deploys run one at a time, and a newer release cancels one that is still waiting. Do not re-run an old deploy while another one runs or waits: the old version can end up live.

**Environment setup:**

- Local dev: copy `.env.example` → `.env`, then `bun run db:migrate`
- Cloudflare preview: `bun run preview` makes its own build with the values from `.env`. Do not create `.dev.vars`: the dev server ignores it, and the preview would take only the secrets from it
- Required for `build` / `test`: `PUBLIC_SENTRY_DSN` (may be empty; declared in `src/env.ts`, read via `$app/env/public`); `SALT` and `BASE_URL` are runtime vars
- Prod migrations need: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN`

---

## Code Style

### Formatting (Prettier)

Config lives in `.prettierrc`:

- **Tabs** for indentation
- **Single quotes**, no trailing commas
- **Print width:** 120
- Plugins: `prettier-plugin-svelte`, `prettier-plugin-tailwindcss`

### Imports

- Use `#lib/` with the file extension for library imports (`#lib/server/auth.ts`), `$app/` for SvelteKit internals. The alias is declared under `imports` in `package.json`
- Use `import type` for type-only imports
- Group order: framework → external libs → `#lib/server` → `#lib/` → relative
- Zod: `import { z } from 'zod'`

### TypeScript

- **Strict mode** enabled (`"strict": true`)
- `tsconfig.json` extends `$app/tsconfig` and uses `"moduleResolution": "bundler"`
- Prefer inference where obvious; explicit types for function signatures
- Use `interface` for object shapes, `type` for unions/aliases
- Drizzle types: `typeof table.$inferSelect` / `$inferInsert`
- Never use `as any`, `@ts-ignore`, `@ts-expect-error` (except external lib typedefs)

### Naming Conventions

| Item                | Convention                | Example                    |
| ------------------- | ------------------------- | -------------------------- |
| Files (lib/utils)   | kebab-case                | `rate-limit.ts`            |
| Svelte components   | PascalCase                | `FormInput.svelte`         |
| Svelte stores       | kebab-case + `.svelte.ts` | `toast.svelte.ts`          |
| Functions/variables | camelCase                 | `createShortUrl`, `userId` |
| Types/Interfaces    | PascalCase                | `ClickData`, `UserRole`    |
| Constants           | UPPER_SNAKE_CASE          | `CUSTOM_CODE_REGEX`        |
| DB columns          | snake_case                | `short_code`               |
| Test files          | colocated, `*.test.ts`    | `analytics.test.ts`        |

### Error Handling

- **API endpoints:** Return `json({ error: string }, { status })` for client errors
- **Auth guards:** Throw `error(401, message)` or `error(403, message)`
- **Redirects:** Throw `redirect(302, '/path')`; for another site add `{ external: true }`, or SvelteKit throws
- **Validation:** Zod `safeParse()` → return 400 with error details
- **Infrastructure:** Try-catch, log with `logger.error()`, fail-open when appropriate
- **Never** use empty catch blocks

---

## Svelte 5 Patterns

Uses **Svelte 5 runes exclusively** — no legacy `$:`, `export let`, or stores API.

- **Props:** `let { prop1, prop2 = default }: PropsType = $props()`
- **State:** `let value = $state<Type>(initial)`
- **Derived:** `const computed = $derived(expression)`
- **Bindable:** `value = $bindable('')` for two-way binding

### Styling

- **Colors:** The site is dark only. Use the tokens in `src/routes/layout.css` (`ground`, `panel`, `raised`, `line`, `ink`, `muted`, `accent`, `on-accent`, `danger`, and `provider`, `provider-line` for the social sign-in buttons), never Tailwind palette colors or `dark:` variants
- **Shared classes:** `.page`, `.page-center`, `.page-title`, `.section-title`, `.panel`, `.link`, `.btn`, `.btn-quiet`, `.btn-danger`, `.field`, `.data-table`

---

## Server-Side Patterns

### Route Handlers (`+server.ts`)

Export typed handlers: `export const GET: RequestHandler = async ({ request, locals }) => { ... }`. Access Cloudflare bindings via `env` from `cloudflare:workers`, auth via `locals.auth`, and always validate input with Zod.

### Load Functions (`+page.server.ts`)

Export typed load: `export const load: PageServerLoad = async ({ locals }) => { ... }`. Do auth checks first: `if (!locals.auth.userId) throw redirect(302, '/login')`. Use `requireAuth(locals)` / `requireAdmin(locals)` from `#lib/server/auth.ts`.

### Database Access

Get DB via `getDatabaseAdapter()` from `#lib/adapters/factory.ts` (already resolved onto `locals.db` by `dbHandle`). Drizzle query builder: `db.select().from(urls).where(eq(urls.shortCode, code))`. Schemas in `src/lib/server/db/schemas/` with barrel export from `index.ts`.

### Logging

Use structured logger from `#lib/server/logger.ts`:

```typescript
logger.info('event.name', { key: 'value' });
logger.error('error.name', { error: err instanceof Error ? err.message : String(err) });
```

---

## Testing

- **Framework:** Vitest with two projects in `vite.config.ts`: `server` (`node`, `*.test.ts`) and `client` (`jsdom`, `*.svelte.test.ts`)
- **Component interaction tests:** Name them `*.svelte.test.ts` and use Svelte's `mount`; jsdom lacks `showModal` and `scrollIntoView`, so stub them
- **Assertions required:** `expect.requireAssertions` is enabled — every test MUST have at least one `expect()`
- **Mocking:** Use `vi.mock()` for module mocks, `vi.fn()` for function mocks, `vi.spyOn()` for spies
- **Test colocation:** Tests live next to source files (`foo.ts` -> `foo.test.ts`)
- **Route tests:** Named `server.test.ts` in the route directory
- **SvelteKit mocks:** Mock `#lib/*` and `$app/*` paths via `vi.mock()`
- **Cloudflare mocks:** Server code that imports `cloudflare:workers` needs `vi.mock('cloudflare:workers', () => ({ env: { ... } }))` in its test

---

## Architecture Notes

- **Adapter pattern:** `src/lib/adapters/` provides swappable implementations (Cloudflare vs local dev)
- **Factory functions:** `src/lib/adapters/factory.ts` resolves correct adapter based on `dev` flag
- **Env vars and bindings:** Import `env` and `waitUntil` from `cloudflare:workers`, NOT `process.env`. The adapter no longer fills `event.platform`. Declare every variable and secret in `cloudflare.config.ts`: locally, nothing else reaches `env`
- **Error hooks:** SvelteKit also passes expected errors (404s, `error(4xx)`) to `handleError`, so the handlers skip them
- **Auth state:** On public routes (`src/lib/routes/public.ts`) `authHandle` does not ask Clerk for the user, so `locals.auth.user` is `null` and `locals.auth.role` is never `admin`, not even for an admin
- **Hooks chain:** `requestIdHook` -> `initialHook` -> `sentryInitHandle` -> `Sentry.sentryHandle()` -> `dbHandle` -> `authHandle` -> `securityHeadersHandle`
- **Lockfile:** `bun.lock` (text-based). CI uses `bun install --frozen-lockfile`.
- **Generated types:** `bun run types` generates `.cloudflare/types/index.d.ts` from `cloudflare.config.ts`
- **SSR bundle:** The adapter makes Vite bundle every server package with the `workerd` condition. Sentry must resolve to its Workers build, because its Node build crashes the first request of every cold Worker. The `environments.ssr` settings in `vite.config.ts` keep the dev server working with this
- **Worker config:** `cloudflare.config.ts` holds the live settings. It reads `.env` only in `development` mode (dev server and preview). `compatibilityFlags` includes `nodejs_als` and `nodejs_compat` for Node.js API support in Workers
- **SvelteKit config:** Lives in the `sveltekit()` plugin in `vite.config.ts` (there is no `svelte.config.js`), which enables `tracing.server`
- **Prettier tailwind:** `.prettierrc` references `tailwindStylesheet: "./src/routes/layout.css"` — update if moving the Tailwind entry point
- **Prepare script caveat:** The `prepare` script uses `|| echo ''` which swallows errors from `bun run types` and `svelte-kit sync`. A failure in either will still allow `husky` to run and the script to exit 0.
