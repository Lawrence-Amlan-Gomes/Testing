import React, { useState } from 'react';
import './App.css';

const UTILS_CODE = `export function formatGreeting(name?: string): string {
  if (!name || name.trim() === '') {
    return 'Hello! Welcome to the app.';
  }
  return \`Hello, \${name.trim()}! Welcome to the app.\`;
}`;

const UTILS_TEST_CODE = `import { formatGreeting } from '../utils';

describe('formatGreeting', () => {
  it('returns default greeting when no name given', () => {
    const result = formatGreeting();
    expect(result).toBe('Hello! Welcome to the app.');
  });

  it('includes the name in the greeting', () => {
    const result = formatGreeting('Lawrence');
    expect(result).toBe('Hello, Lawrence! Welcome to the app.');
  });

  it('trims whitespace from the name', () => {
    const result = formatGreeting('  Lawrence  ');
    expect(result).toBe('Hello, Lawrence! Welcome to the app.');
  });

  it('returns default greeting for empty string', () => {
    const result = formatGreeting('');
    expect(result).toBe('Hello! Welcome to the app.');
  });

  it('returns default greeting for whitespace only', () => {
    const result = formatGreeting('   ');
    expect(result).toBe('Hello! Welcome to the app.');
  });
});`;

const GREET_HANDLER_CODE = `import { Request, Response } from 'express';
import { formatGreeting } from '../utils';

export function greetHandler(req: Request, res: Response): void {
  const name = req.query.name as string | undefined;
  res.json({ message: formatGreeting(name) });
}`;

const INTEGRATION_APP_CODE = `import express from 'express';
import cors from 'cors';
import { greetHandler } from './routes/greet';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/greet', greetHandler);

export default app;`;

const INTEGRATION_INDEX_CODE = `import dotenv from 'dotenv';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`;

const INTEGRATION_TEST_CODE = `import request from 'supertest';
import app from '../app';

describe('GET /api/greet', () => {
  it('returns default greeting when no name param', async () => {
    const res = await request(app).get('/api/greet');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello! Welcome to the app.' });
  });

  it('returns named greeting when name param provided', async () => {
    const res = await request(app).get('/api/greet?name=Lawrence');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello, Lawrence! Welcome to the app.' });
  });

  it('returns default greeting when name param is empty string', async () => {
    const res = await request(app).get('/api/greet?name=');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello! Welcome to the app.' });
  });

  it('trims whitespace from name param', async () => {
    const res = await request(app).get('/api/greet?name=%20Lawrence%20');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Hello, Lawrence! Welcome to the app.' });
  });

  it('returns JSON content-type', async () => {
    const res = await request(app).get('/api/greet');
    expect(res.headers['content-type']).toMatch(/application\\/json/);
  });
});`;

const GREET_TEST_CODE = `import { Request, Response } from 'express';
import { greetHandler } from '../routes/greet';

const mockRes = (): Response => {
  const res = {} as Response;
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('greetHandler', () => {
  it('returns default greeting when no name param', () => {
    const req = { query: {} } as Request;
    const res = mockRes();
    greetHandler(req, res);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Hello! Welcome to the app.'
    });
  });

  it('returns named greeting when name param provided', () => {
    const req = { query: { name: 'Lawrence' } } as unknown as Request;
    const res = mockRes();
    greetHandler(req, res);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Hello, Lawrence! Welcome to the app.'
    });
  });

  it('returns default greeting when name is empty string', () => {
    const req = { query: { name: '' } } as unknown as Request;
    const res = mockRes();
    greetHandler(req, res);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Hello! Welcome to the app.'
    });
  });

  it('trims whitespace from name param', () => {
    const req = { query: { name: '  Lawrence  ' } } as unknown as Request;
    const res = mockRes();
    greetHandler(req, res);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Hello, Lawrence! Welcome to the app.'
    });
  });
});`;

const VITE_CONFIG_CODE = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
});`;

const VITE_INDEX_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>React App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
    <script type="module" src="/src/index.tsx"></script>
  </body>
</html>`;

const E2E_CONFIG_CODE = `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/tests',
  timeout: 30000,
  expect: { timeout: 10000 },
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command: 'npm run server',
      url: 'http://localhost:5001/api/greet',
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
    {
      command: 'npm run client',
      url: 'http://localhost:3000',
      reuseExistingServer: !process.env.CI,
      timeout: 120000,
    },
  ],
});`;

const E2E_TEST_CODE = `import { test, expect } from '@playwright/test';

test.describe('Testing Playground', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads with correct header', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Testing Playground');
  });

  test('header badge shows stage 4 complete', async ({ page }) => {
    await expect(page.locator('header').getByText('Stage 1 + 2 + 3 + 4 complete')).toBeVisible();
  });

  test('default greeting when no name entered', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByRole('button').click();
    await expect(demo.getByTestId('demo-result'))
      .toHaveText('Hello! Welcome to the app.');
  });

  test('named greeting when name is entered', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByPlaceholder('Enter a name (or leave empty)').fill('Lawrence');
    await demo.getByRole('button').click();
    await expect(demo.getByTestId('demo-result'))
      .toHaveText('Hello, Lawrence! Welcome to the app.');
  });

  test('enter key submits the form', async ({ page }) => {
    const demo = page.getByTestId('demo-stage-3');
    await demo.getByPlaceholder('Enter a name (or leave empty)').fill('Lawrence');
    await demo.getByPlaceholder('Enter a name (or leave empty)').press('Enter');
    await expect(demo.getByTestId('demo-result'))
      .toHaveText('Hello, Lawrence! Welcome to the app.');
  });
});`;

interface CodeWindowProps {
  filename: string;
  code: string;
}

const CodeWindow: React.FC<CodeWindowProps> = ({ filename, code }) => (
  <div className="rounded-xl overflow-hidden border border-gray-700 shadow-lg">
    <div className="bg-gray-800 px-4 py-2.5 flex items-center gap-2">
      <span className="w-3 h-3 rounded-full bg-red-400" />
      <span className="w-3 h-3 rounded-full bg-yellow-400" />
      <span className="w-3 h-3 rounded-full bg-green-400" />
      <span className="ml-3 text-gray-300 text-xs font-mono tracking-wide">{filename}</span>
    </div>
    <pre className="bg-gray-900 p-5 text-sm text-gray-100 overflow-x-auto font-mono leading-relaxed m-0">
      <code>{code}</code>
    </pre>
  </div>
);

interface TerminalProps {
  command: string;
  label?: string;
}

const Terminal: React.FC<TerminalProps> = ({ command, label = 'Run the tests' }) => (
  <div className="rounded-xl overflow-hidden border border-gray-700 shadow-lg">
    <div className="bg-gray-800 px-4 py-2.5 flex items-center gap-2">
      <span className="text-gray-400 text-xs font-mono">{label}</span>
    </div>
    <div className="bg-black px-5 py-4 font-mono text-sm flex items-center gap-2">
      <span className="text-green-400 select-none">$</span>
      <span className="text-white">{command}</span>
    </div>
  </div>
);

interface FileBadgeProps {
  name: string;
}

const FileBadge: React.FC<FileBadgeProps> = ({ name }) => (
  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-100 text-indigo-700 text-xs font-mono rounded-md border border-indigo-200">
    {name}
  </span>
);

interface DemoProps {
  stage: 1 | 2 | 3;
}

const Demo: React.FC<DemoProps> = ({ stage }) => {
  const [name, setName] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setLoading(true);
    setResult('');
    setError('');
    try {
      const url = name.trim() ? `/api/greet?name=${encodeURIComponent(name)}` : '/api/greet';
      const res = await fetch(url);
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      setResult(data.message);
    } catch {
      setError('Could not reach server. Make sure npm run dev is running.');
    } finally {
      setLoading(false);
    }
  };

  const label =
    stage === 1 ? 'Call formatGreeting()' :
    stage === 2 ? 'Send GET /api/greet' :
    'Hit Real HTTP Endpoint';
  const hint =
    stage === 1
      ? 'Calls the pure function via the API. Try empty, whitespace, or a real name.'
      : stage === 2
      ? 'Sends an HTTP request through the full route handler stack.'
      : 'Same real HTTP call supertest makes in CI — real status code, real JSON body, real headers.';

  return (
    <div data-testid={`demo-stage-${stage}`} className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 space-y-3">
      <p className="text-sm font-semibold text-indigo-800">Try It Live</p>
      <p className="text-xs text-indigo-600">{hint}</p>
      <div className="flex gap-3">
        <input
          type="text"
          placeholder="Enter a name (or leave empty)"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          className="flex-1 px-4 py-2 text-sm border border-indigo-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={run}
          disabled={loading}
          className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {loading ? 'Loading...' : label}
        </button>
      </div>
      {result && (
        <div className="flex items-start gap-2">
          <span className="text-green-500 text-sm font-mono mt-0.5">→</span>
          <p data-testid="demo-result" className="text-sm font-semibold text-green-700 font-mono">{result}</p>
        </div>
      )}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Testing Playground</h1>
            <p className="text-xs text-gray-500">React + Vite + Express + TypeScript</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-gray-500">Stage 1 + 2 + 3 + 4 + 5 complete</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-16">

        {/* ───────────────── STAGE 1 ───────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-600 text-white text-sm font-bold shrink-0">1</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Pure Function Testing</h2>
              <p className="text-sm text-gray-500 mt-0.5">No mocks. No HTTP. Just input → output.</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">The Concept</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              A <strong>pure function</strong> takes inputs, returns an output, and does nothing else —
              no database calls, no HTTP requests, no side effects. Given the same input, it always
              returns the same output. This makes it the easiest thing to test: call it, check the return value.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              In <FileBadge name="server/src/utils.ts" /> we have <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">formatGreeting</code> — a pure function that builds a greeting string.
              It lives in <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">utils.ts</code> (not inside the route handler) specifically so it can be tested
              independently of Express.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Source — <FileBadge name="server/src/utils.ts" />
            </p>
            <CodeWindow filename="server/src/utils.ts" code={UTILS_CODE} />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Tests — <FileBadge name="server/src/__tests__/utils.test.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>Each test follows the <strong>AAA pattern</strong>:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li><strong>Arrange</strong> — set up the inputs</li>
                <li><strong>Act</strong> — call the function</li>
                <li><strong>Assert</strong> — check the return value with <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">expect(...).toBe(...)</code></li>
              </ul>
              <p className="text-xs text-gray-500 mt-2">5 tests cover: no name, valid name, whitespace trim, empty string, whitespace-only string.</p>
            </div>
            <CodeWindow filename="server/src/__tests__/utils.test.ts" code={UTILS_TEST_CODE} />
          </div>

          <Demo stage={1} />

          <Terminal command="npm test --prefix server -- utils.test.ts" label="Run Stage 1 tests" />
        </section>

        <div className="border-t border-gray-200" />

        {/* ───────────────── STAGE 2 ───────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-violet-600 text-white text-sm font-bold shrink-0">2</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Route Handler Testing</h2>
              <p className="text-sm text-gray-500 mt-0.5">Mock req and res. Assert on what the handler sends back.</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">The Concept</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Route handlers can't return values — they call <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">res.json()</code> or <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">res.send()</code>. They also
              need a <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">req</code> object with query params, body, headers — which normally come from HTTP.
              In tests, you build <strong>fake versions</strong> with just the fields your handler uses.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">jest.fn()</code> creates a <strong>spy</strong> — a fake function that records every call.
              After running the handler, you assert on <em>what arguments</em> it was called with.
              That's how you verify what the handler sent to the client without a real HTTP connection.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              The handler lives in <FileBadge name="server/src/routes/greet.ts" /> (not in <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.ts</code>).
              Why? <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.ts</code> calls <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">app.listen()</code> on import — if a test imported it, the server would boot. Extracting the handler to its own file means tests can import it with zero side effects.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Source — <FileBadge name="server/src/routes/greet.ts" />
            </p>
            <CodeWindow filename="server/src/routes/greet.ts" code={GREET_HANDLER_CODE} />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Tests — <FileBadge name="server/src/__tests__/greet.test.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>Key differences from Stage 1:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li>No return value to check — assert on <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">res.json</code> call instead</li>
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">mockRes()</code> builds a fake response object with a spy on <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">json</code></li>
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">as unknown as Request</code> — cast trick to pass partial objects as full Express types</li>
                <li>4 tests: no param, valid name, empty string, whitespace trim</li>
              </ul>
            </div>
            <CodeWindow filename="server/src/__tests__/greet.test.ts" code={GREET_TEST_CODE} />
          </div>

          <Demo stage={2} />

          <Terminal command="npm test --prefix server -- greet.test.ts" label="Run Stage 2 tests" />
        </section>

        <div className="border-t border-gray-200" />

        {/* ───────────────── STAGE 3 ───────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-600 text-white text-sm font-bold shrink-0">3</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Integration Testing</h2>
              <p className="text-sm text-gray-500 mt-0.5">Real HTTP. Real Express. No mocks.</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">The Concept</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Stage 1 tested the brain (<code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">formatGreeting</code>). Stage 2 tested the wiring (handler + mocks).
              Stage 3 closes the loop — <strong>supertest</strong> boots the real Express app, sends real HTTP requests, and
              asserts on real status codes, real JSON bodies, and real response headers. No fakes anywhere.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              This required splitting <FileBadge name="server/src/index.ts" /> into two files.
              Previously, <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.ts</code> called <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">app.listen()</code> on import — if a test imported it, the server
              would boot and bind a real port. Instead: <FileBadge name="server/src/app.ts" /> owns the Express config and exports the app, <FileBadge name="server/src/index.ts" /> just calls listen. Tests import <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">app.ts</code> directly — supertest manages its own ephemeral connection per test.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Integration tests catch what unit tests miss: misconfigured middleware, wrong route paths,
              missing CORS headers, broken JSON serialization. If a bug only appears over real HTTP — this is the layer that finds it.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              The Split — <FileBadge name="server/src/app.ts" /> and <FileBadge name="server/src/index.ts" />
            </p>
            <div className="grid grid-cols-1 gap-3">
              <CodeWindow filename="server/src/app.ts" code={INTEGRATION_APP_CODE} />
              <CodeWindow filename="server/src/index.ts" code={INTEGRATION_INDEX_CODE} />
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Tests — <FileBadge name="server/src/__tests__/integration.test.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>Key differences from Stage 2:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li>Import <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">app</code> not the handler — supertest wraps it and manages the HTTP lifecycle</li>
                <li>Assert on <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">res.status</code> — Stage 2 couldn't check status codes at all</li>
                <li>Assert on <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">res.body</code> — parsed JSON from a real response, not a spy call</li>
                <li>Assert on <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">res.headers</code> — catch missing Content-Type, CORS, etc.</li>
                <li>5 tests, <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">async/await</code> throughout — real network I/O, even if loopback</li>
              </ul>
            </div>
            <CodeWindow filename="server/src/__tests__/integration.test.ts" code={INTEGRATION_TEST_CODE} />
          </div>

          <Demo stage={3} />

          <Terminal command="npm test --prefix server -- integration.test.ts" label="Run Stage 3 tests" />
          <Terminal command="npm test --prefix server" label="Run all 14 tests (Stage 1 + 2 + 3)" />
        </section>

        <div className="border-t border-gray-200" />

        {/* ───────────────── STAGE 4 ───────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-rose-600 text-white text-sm font-bold shrink-0">4</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">End-to-End Testing</h2>
              <p className="text-sm text-gray-500 mt-0.5">Real browser. Full stack. Playwright controls everything.</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">The Concept</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Stages 1–3 tested code in isolation. Stage 4 tests the <strong>entire system at once</strong> — Playwright launches a real Chromium browser, navigates to the running app, interacts with the UI exactly like a user would, and asserts on what appears on screen.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              This catches bugs that lower-level tests can't: broken fetch calls, React state that doesn't update, buttons that don't submit, UI that renders but with wrong text. If the whole stack is wired together incorrectly, E2E finds it.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              <strong>Where it lives:</strong> <FileBadge name="playwright.config.ts" /> at the root configures browsers and auto-starts both servers. <FileBadge name="e2e/tests/app.spec.ts" /> contains the tests. <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">data-testid</code> attributes on the Demo components give Playwright stable selectors that don't break when CSS or text changes.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 space-y-1">
              <p className="font-semibold">Testing pyramid complete</p>
              <p className="text-xs">Unit (Stage 1) → Handler mock (Stage 2) → Integration HTTP (Stage 3) → Browser E2E (Stage 4). Each layer catches different failures. E2E is the slowest and most expensive — run it last, trust the lower layers for speed.</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Config — <FileBadge name="playwright.config.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>Key config decisions:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">webServer</code> array — starts Express on :5001 and Vite on :3000 before tests run</li>
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">reuseExistingServer</code> — skips startup if servers already running (fast local dev loop)</li>
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">baseURL</code> — all <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">page.goto('/')</code> calls are relative to this</li>
                <li><code className="bg-gray-100 px-1 py-0.5 rounded font-mono">trace: 'on-first-retry'</code> — records a full trace on failure for debugging</li>
              </ul>
            </div>
            <CodeWindow filename="playwright.config.ts" code={E2E_CONFIG_CODE} />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Tests — <FileBadge name="e2e/tests/app.spec.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>5 tests cover:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li>Page loads — <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">h1</code> has correct text</li>
                <li>Badge — stage 4 complete text visible</li>
                <li>Default greeting — click with no name → correct message on screen</li>
                <li>Named greeting — fill input + click → personalised message</li>
                <li>Enter key — fill input + press Enter → same result as clicking</li>
              </ul>
            </div>
            <CodeWindow filename="e2e/tests/app.spec.ts" code={E2E_TEST_CODE} />
          </div>

          <Terminal command="npm run e2e" label="Run E2E tests (headless)" />
          <Terminal command="npm run e2e:headed" label="Run E2E tests (watch in browser)" />
        </section>

        <div className="border-t border-gray-200" />

        {/* ───────────────── STAGE 5 ───────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500 text-white text-sm font-bold shrink-0">5</span>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Vite Migration</h2>
              <p className="text-sm text-gray-500 mt-0.5">Replace CRA with Vite. Cold start drops from ~15s to ~100ms.</p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Why CRA Is Dead</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Create React App was deprecated in 2023. It bundles your entire app through <strong>webpack</strong> on every dev startup — even if you only changed one file. On a project with 500 modules, that means webpack has to parse, transform, and bundle all 500 every time you run <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">npm start</code>. That's where the 15-second cold start comes from.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              <strong>Vite</strong> skips bundling entirely in development. It serves your source files as <strong>native ES modules</strong> — the browser requests each module directly over HTTP and Vite transforms only the files that are requested. On a cold start, Vite only has to transform <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.tsx</code> and its immediate imports. Everything else is lazy. That's where 100ms comes from.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              In production, both CRA and Vite bundle (Vite uses <strong>Rollup</strong>). The output is equivalent. The difference is entirely in the dev loop — which is where you spend 100% of your development time.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800 space-y-1">
              <p className="font-semibold">Native ESM vs webpack bundle</p>
              <p className="text-xs">CRA: <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">npm start</code> → webpack bundles all modules → one JS file → browser loads it. Vite: <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">npm start</code> → dev server starts → browser requests files → Vite transforms on demand.</p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              What changed — <FileBadge name="client/vite.config.ts" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>Three things previously scattered across CRA are now in one file:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-500 ml-2">
                <li><strong>React plugin</strong> — replaces Babel config hidden inside <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">react-scripts</code></li>
                <li><strong>Port</strong> — Vite defaults to 5173, we pin it to 3000 so Playwright and the proxy don't break</li>
                <li><strong>Proxy</strong> — moved from <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">"proxy"</code> in <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">package.json</code> to <code className="bg-gray-100 px-1 py-0.5 rounded font-mono">server.proxy</code> here</li>
              </ul>
            </div>
            <CodeWindow filename="client/vite.config.ts" code={VITE_CONFIG_CODE} />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              What changed — <FileBadge name="client/index.html" />
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm text-gray-600">
              <p>In CRA, <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.html</code> lived in <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">public/</code> and was a template — CRA injected the script tag during the build. In Vite, <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">index.html</code> is the <strong>actual entry point</strong> at the project root. You add the script tag yourself, pointing directly to your TypeScript source. Vite handles the transform.</p>
            </div>
            <CodeWindow filename="client/index.html" code={VITE_INDEX_HTML_CODE} />
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">What Else Changed</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2"><span className="text-amber-500 font-bold mt-0.5">→</span><span>Removed <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">react-scripts</code> and <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">ajv@^8</code> (webpack compat hack). Added <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">vite</code>, <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">@vitejs/plugin-react</code>, <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">vitest</code>.</span></li>
              <li className="flex items-start gap-2"><span className="text-amber-500 font-bold mt-0.5">→</span><span>Client env vars now use <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">VITE_</code> prefix and <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">import.meta.env.VITE_FOO</code> — not <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">REACT_APP_</code> + <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">process.env</code>. (We have no client env vars yet, so nothing to rename.)</span></li>
              <li className="flex items-start gap-2"><span className="text-amber-500 font-bold mt-0.5">→</span><span>Client test runner changed from <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">react-scripts test</code> (Jest) to <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-xs">vitest</code>. Server tests stay on Jest — no reason to change what works.</span></li>
              <li className="flex items-start gap-2"><span className="text-amber-500 font-bold mt-0.5">→</span><span>All 19 tests still pass. E2E picked up the new Vite server with no config changes — port 3000 stayed the same.</span></li>
            </ul>
          </div>

          <Terminal command="npm run dev" label="Start both servers (Vite + Express)" />
          <Terminal command="npm run build --prefix client" label="Production build (Rollup via Vite)" />
        </section>

        <footer className="pb-8 text-center text-xs text-gray-400">
          React + Vite + Express + TypeScript · Jest + Vitest
        </footer>
      </main>
    </div>
  );
};

export default App;
