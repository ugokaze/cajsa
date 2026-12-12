# cajsa

A minimal starter for SvelteKit 3 and Svelte 5. It runs on Bun in development and ships as a Docker image in production.

## Stack

- SvelteKit 3 and Svelte 5 (runes mode)
- UnoCSS in global mode with `presetWind4`
- TypeScript with `strict` and a few extra checks
- ESLint and Prettier
- Vitest for unit tests (server) and component tests (browser)
- Playwright for end-to-end tests
- GitHub Actions for CI
- `@sveltejs/adapter-bun` and Docker for production

## Requirements

- [Bun](https://bun.com/docs/installation) 1.4 or newer
- Node.js LTS, because Playwright and some tooling run on Node
- Docker, only if you want to build the production image

## Getting started

```powershell
bun install
bun run dev
```

The dev server runs at http://localhost:5173.

## Scripts

- `bun run dev` starts the dev server.
- `bun run build` is not enough on its own, see "Building" below.
- `bun run preview` serves the production build with Vite.
- `bun run check` runs `svelte-check`.
- `bun run lint` runs Prettier in check mode and then ESLint.
- `bun run format` formats everything with Prettier.
- `bun run test:unit -- --run` runs Vitest once.
- `bun run test:e2e` installs Playwright browsers and runs the e2e tests.

Before every push, run `bun run format && bun run lint`. CI runs the same checks first.

## Project structure

```text
src/
  lib/          shared code, import it as #lib/...
  routes/       pages and layouts
static/         files served as is
uno.config.ts   UnoCSS config
vite.config.ts  Vite, SvelteKit, adapter and Vitest config
```

SvelteKit 3 has no `svelte.config.js`. Its config lives in `vite.config.ts`.

## Styling

UnoCSS runs in global mode. The generated CSS is loaded once in `src/routes/+layout.svelte`:

```text
import 'virtual:uno.css';
```

You may see a `transform_index_html_unsupported` warning from the UnoCSS plugins. It is harmless as long as your styles apply, because SvelteKit does not use `index.html` the way plain Vite does.

## Building

The adapter calls Bun's build API, so the build itself must run in Bun. The `--bun` flag overrides Vite's Node shebang:

```powershell
bun run --bun build
bun ./build
```

The server listens on port `3000` by default. Configure it with environment variables:

- `PORT` and `HOST` set the listener.
- `ORIGIN` sets the public origin of the app. Set it when you serve plain HTTP, for example `ORIGIN=http://localhost:3000`. Without it the adapter assumes HTTPS and form submissions can fail the CSRF check.

## Docker

```powershell
docker build -t cajsa .
docker run --rm -p 3000:3000 -e ORIGIN=http://localhost:3000 cajsa
```

Then open http://localhost:3000.

### Adding runtime dependencies

The adapter bundles `devDependencies` into the build and leaves `dependencies` external, so they need `node_modules` at runtime. The current image has no `node_modules` because the project has no runtime dependencies yet.

When you add your first package to `dependencies`, add this stage to the `Dockerfile`:

```dockerfile
FROM oven/bun:1 AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --ignore-scripts
```

Then copy the result into the final stage:

```dockerfile
COPY --from=prod-deps /app/node_modules ./node_modules
```

## Testing

- Unit tests: `src/**/*.spec.ts` and `src/**/*.test.ts` run in Node. Files ending in `.svelte.spec.ts` or `.svelte.test.ts` run as component tests in a real Chromium browser.
- End-to-end tests: `src/**/*.e2e.ts`. Playwright builds the app and serves it on http://127.0.0.1:4173 before running them.

## Continuous integration

The workflow in `.github/workflows/ci.yml` runs on pushes to `main` and on pull requests. It runs lint, type check, unit tests and e2e tests, and uploads `test-results` when a run fails.

## Notes for Windows

`.gitattributes` forces LF line endings. Keep it, otherwise Git converts files to CRLF and Prettier reports every file.
