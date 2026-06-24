# CLAUDE.md

## Project Overview
Full-stack monorepo boilerplate with a React frontend and Express backend, both written in TypeScript. Built for local development with hot reload on both sides.

## Tech Stack
| Layer | Tool | Version |
|-------|------|---------|
| Frontend | React + Vite | ^19 / ^8 |
| Backend | Express | ^5 |
| Language | TypeScript | ^6 |
| Styling | Tailwind CSS | ^3 |
| Runtime | Node.js | system |
| Dev runner | concurrently + nodemon | root |
| Server executor | ts-node | ^10 |
| Test runner (server) | Jest + ts-jest | ^30 / ^29 |
| Test runner (client) | Vitest | ^4 |
| Integration testing | supertest | ^7 |
| E2E testing | Playwright | ^1 |

## Project Structure
```
Testing/                        ← monorepo root
├── package.json                ← root scripts (dev, client, server, e2e)
├── playwright.config.ts        ← Playwright config: browsers, baseURL, webServer auto-start
├── .gitignore
├── e2e/                        ← Playwright E2E tests
│   └── tests/
│       └── app.spec.ts         ← Stage 4: 5 browser tests (real Chromium)
├── client/                     ← React + Vite app
│   ├── index.html              ← Vite entry HTML (at client root, NOT in public/)
│   ├── vite.config.ts          ← Vite config: react plugin, port 3000, proxy /api → :5001
│   ├── src/
│   │   ├── App.tsx             ← main component
│   │   ├── App.css             ← empty (Tailwind handles styles)
│   │   ├── index.tsx           ← React entry point
│   │   ├── index.css           ← Tailwind directives (@tailwind base/components/utilities)
│   │   ├── declarations.d.ts   ← module declarations (SVG, CSS)
│   │   └── reportWebVitals.ts
│   ├── public/                 ← static assets (favicon, manifest, logos) — NOT index.html
│   ├── tailwind.config.js      ← content: src/**/*.{ts,tsx}
│   ├── postcss.config.js
│   ├── tsconfig.json           ← moduleResolution: bundler, types: ["vite/client"]
│   └── package.json            ← scripts: vite / vite build / vitest run
└── server/
    ├── src/
    │   ├── index.ts            ← entry point: imports app, calls app.listen() only
    │   ├── app.ts              ← Express app config (middleware + routes), no listen — safe to import in tests
    │   ├── utils.ts            ← pure utility functions (testable)
    │   ├── routes/
    │   │   └── greet.ts        ← greetHandler (exported, no side effects)
    │   └── __tests__/
    │       ├── utils.test.ts        ← Stage 1: pure function unit tests (5 tests)
    │       ├── greet.test.ts        ← Stage 2: route handler tests with mocked req/res (4 tests)
    │       └── integration.test.ts  ← Stage 3: supertest integration tests, real HTTP (5 tests)
    ├── jest.config.js          ← preset: ts-jest, env: node
    ├── .env                    ← PORT=5001
    ├── tsconfig.json           ← module: commonjs, types: ["node", "jest"]
    └── package.json            ← test: jest
```

## Getting Started
```bash
# Install all dependencies
npm install                          # root (concurrently)
npm install --prefix client
npm install --prefix server
```

## Development Commands
```bash
# Run both client + server (from root)
npm run dev

# Run individually
npm run client    # React on :3000 (Vite)
npm run server    # Express on :5001 (nodemon, hot reload)

# Build client for production
npm run build --prefix client        # outputs to client/dist/

# Build server for production
npm run build --prefix server        # outputs to server/dist/
npm run start --prefix server        # runs server/dist/index.js
```

## Testing Commands
```bash
# Run all server tests
npm test --prefix server             # runs Jest via ts-jest

# Run a specific test file (Jest positional arg — works in Jest 30)
npm test --prefix server -- utils.test.ts         # Stage 1 only (5 tests)
npm test --prefix server -- greet.test.ts         # Stage 2 only (4 tests)
npm test --prefix server -- integration.test.ts   # Stage 3 only (5 tests)

# Run client tests
npm test --prefix client             # Vitest

# Run E2E tests (requires both servers running, or Playwright auto-starts them)
npm run e2e                          # headless Chromium, all 5 E2E tests
npm run e2e:headed                   # same but visible browser window
npm run e2e:ui                       # Playwright UI mode (interactive)
```

## Architecture & Key Concepts
- **Proxy**: Vite dev server proxies all `/api/*` requests to `http://localhost:5001`. Defined in `client/vite.config.ts` → `server.proxy`.
- **Server hot reload**: nodemon watches `server/src/**/*.ts` and re-executes via ts-node on change.
- **No separate API client**: frontend uses native `fetch('/api/...')` — proxy handles forwarding.
- **Single active endpoint**: `GET /api/greet?name=<optional>` → `{ message: string }`
- **Pure utilities in utils.ts**: business logic extracted from route handlers so it can be unit tested independently.
- **Routes in routes/**: handlers exported from `routes/*.ts`, never inline in `index.ts` — keeps handlers testable without booting the server.
- **E2E with Playwright**: `playwright.config.ts` at root. `webServer` array auto-starts server (:5001) and client (:3000) before tests run. `reuseExistingServer: true` locally so running `npm run e2e` while `npm run dev` is active skips server startup. `data-testid` attributes on Demo components give stable selectors.
- **Testing pyramid**: Stage 1 (unit) → Stage 2 (handler mock) → Stage 3 (integration HTTP) → Stage 4 (E2E browser). 14 server tests + 5 E2E tests = 19 total.

## Code Conventions
- All files TypeScript — no `.js` in `src/`
- React components: `React.FC` type, named exports at bottom
- Express handlers: explicit `Request`, `Response` types from `express`
- Styling: Tailwind utility classes inline on JSX elements — no custom CSS except when Tailwind can't cover it
- Imports: ES module `import` syntax everywhere (no `require`)
- Test files: live in `src/__tests__/`, named `*.test.ts`

## Environment Variables
| Variable | Purpose | Required |
|----------|---------|----------|
| `PORT` | Express server port | No (defaults to 5001) |

File: `server/.env` — git-ignored.

Client env vars use `VITE_` prefix (not `REACT_APP_`). Access via `import.meta.env.VITE_FOO`.

## Testing
- Server: `npm test --prefix server` — Jest + ts-jest, tests in `server/src/__tests__/`
- Client: `npm test --prefix client` — Vitest
- Test pattern: `**/__tests__/**/*.test.ts`
- Stage 1 (`utils.test.ts`): pure function tests — no mocks, assert on return value
- Stage 2 (`greet.test.ts`): route handler tests — mock `req`/`res`, assert on `res.json` spy
- Stage 3 (`integration.test.ts`): supertest integration tests — real HTTP, real Express, assert on `res.status`/`res.body`/`res.headers`
- Stage 4 (`e2e/tests/app.spec.ts`): Playwright E2E — real Chromium, real UI interaction, assert on DOM state
- Isolate a test file: pass filename as positional arg → `npm test --prefix server -- <filename>`

## Git & Remote
- Repo: https://github.com/Lawrence-Amlan-Gomes/Testing.git
- Branch: main

## Important Notes for AI Assistance
- Always read CLAUDE.md before starting any task
- Always update CLAUDE.md after any task that changes the project structure, stack, commands, conventions, or environment variables
- **Port 5000 is taken by macOS AirPlay Receiver (ControlCenter)** — server runs on 5001, proxy points to 5001
- **Vite `index.html` lives at `client/index.html`** (project root), NOT in `client/public/` — this is Vite's convention, opposite of CRA
- **Proxy config is in `vite.config.ts`**, not `client/package.json` — no `"proxy"` field in package.json
- `client/tsconfig.json` uses `moduleResolution: bundler` — do not revert to `node` (deprecated in TS 6, removed in TS 7)
- `client/tsconfig.json` has `"types": ["vite/client"]` for `import.meta.env` support
- `server/tsconfig.json` must keep `"types": ["node", "jest"]` — "jest" required for Jest globals (describe, it, expect) to typecheck
- `declarations.d.ts` in client src handles SVG and CSS module imports for TypeScript
- Pure logic lives in `utils.ts`, not inline in route handlers — keeps routes testable
- Route handlers live in `routes/`, not inline in `index.ts` — `index.ts` calls `app.listen()` on import, which would boot the server if imported by a test
- `app.ts` owns Express config and exports the app with no side effects — supertest and any future test imports `app.ts`, never `index.ts`
- `jest.fn()` positional filename arg isolates tests — `--testPathPattern` was renamed to `--testPathPatterns` in Jest 30; use positional arg instead
- Playwright `getByText()` can match code blocks displayed in the UI — scope with `.locator('header')` or similar to avoid strict mode violations when text appears in both DOM and displayed code snippets
- Playwright browsers installed via `npx playwright install chromium` — only Chromium installed to keep footprint small
- Client env vars: Vite uses `VITE_` prefix + `import.meta.env` — not `REACT_APP_` + `process.env`
