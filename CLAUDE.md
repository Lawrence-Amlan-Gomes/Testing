# CLAUDE.md

## Project Overview
Full-stack monorepo boilerplate with a React frontend and Express backend, both written in TypeScript. Built for local development with hot reload on both sides.

## Tech Stack
| Layer | Tool | Version |
|-------|------|---------|
| Frontend | React (CRA) | ^19 |
| Backend | Express | ^5 |
| Language | TypeScript | ^6 |
| Styling | Tailwind CSS | ^3 |
| Runtime | Node.js | system |
| Dev runner | concurrently + nodemon | root |
| Server executor | ts-node | ^10 |

## Project Structure
```
Testing/                        ← monorepo root
├── package.json                ← root scripts (dev, client, server)
├── .gitignore
├── client/                     ← React CRA app
│   ├── src/
│   │   ├── App.tsx             ← main component
│   │   ├── App.css             ← empty (Tailwind handles styles)
│   │   ├── index.tsx           ← React entry point
│   │   ├── index.css           ← Tailwind directives (@tailwind base/components/utilities)
│   │   ├── declarations.d.ts   ← module declarations (SVG, CSS)
│   │   └── reportWebVitals.ts
│   ├── tailwind.config.js      ← content: src/**/*.{ts,tsx}
│   ├── postcss.config.js
│   ├── tsconfig.json           ← moduleResolution: bundler
│   └── package.json            ← proxy: http://localhost:5001
└── server/
    ├── src/
    │   └── index.ts            ← Express entry point
    ├── .env                    ← PORT=5001
    ├── tsconfig.json           ← module: commonjs, types: ["node"]
    └── package.json            ← dev: nodemon + ts-node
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
npm run client    # React on :3000
npm run server    # Express on :5001 (nodemon, hot reload)

# Build server for production
npm run build --prefix server        # outputs to server/dist/
npm run start --prefix server        # runs server/dist/index.js
```

## Architecture & Key Concepts
- **Proxy**: CRA dev server proxies all `/api/*` requests to `http://localhost:5001`. Defined in `client/package.json` → `"proxy"`.
- **Server hot reload**: nodemon watches `server/src/**/*.ts` and re-executes via ts-node on change.
- **No separate API client**: frontend uses native `fetch('/api/...')` — proxy handles forwarding.
- **Single active endpoint**: `GET /api/greet` → `{ message: string }`

## Code Conventions
- All files TypeScript — no `.js` in `src/`
- React components: `React.FC` type, named exports at bottom
- Express handlers: explicit `Request`, `Response` types from `express`
- Styling: Tailwind utility classes inline on JSX elements — no custom CSS except when Tailwind can't cover it
- Imports: ES module `import` syntax everywhere (no `require`)

## Environment Variables
| Variable | Purpose | Required |
|----------|---------|----------|
| `PORT` | Express server port | No (defaults to 5001) |

File: `server/.env` — git-ignored.

## Testing
- Client: `npm test --prefix client` — CRA Jest + React Testing Library
- Server: no tests configured yet

## Important Notes for AI Assistance
- Always read CLAUDE.md before starting any task
- Always update CLAUDE.md after any task that changes the project structure, stack, commands, conventions, or environment variables
- **Port 5000 is taken by macOS AirPlay Receiver (ControlCenter)** — server runs on 5001, proxy points to 5001
- Proxy change in `client/package.json` requires full `npm run dev` restart to take effect
- `client/tsconfig.json` uses `moduleResolution: bundler` — do not revert to `node` (deprecated in TS 6, removed in TS 7)
- `server/tsconfig.json` must keep `"types": ["node"]` or `require`/`process`/`console` will error
- `ajv@^8` is pinned in client devDependencies to fix CRA webpack compatibility
- `declarations.d.ts` in client src handles SVG and CSS module imports for TypeScript
