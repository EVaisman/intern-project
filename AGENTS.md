# AGENTS.md

## Cursor Cloud specific instructions

This is a single-service, frontend-only Next.js 14 application (CSV SQL Analyzer). There is no backend, database, or Docker dependency.

### Services

| Service | Command | Port |
|---------|---------|------|
| Next.js dev server | `npm run dev` | 3000 |

### Key commands

Standard npm scripts are in `package.json`. See `README.md` for full documentation.

- **Lint:** `npm run lint`
- **Build:** `npm run build`
- **Dev server:** `npm run dev` (http://localhost:3000)

### Non-obvious notes

- On first setup, ESLint requires a `.eslintrc.json` config file to avoid an interactive prompt. The file should contain `{"extends": "next/core-web-vitals"}`.
- The app's "Run End-to-End Test" button requires `public/sample-data-10mb.csv`. Generate it with `node scripts/generate-sample-data.js` before testing that feature.
- The SQL engine (sql.js) loads its WASM binary from CDN (`https://sql.js.org/dist/`) at runtime, so internet access is required for the app to function.
- The SQL table name for uploaded CSV data is always `tablename`.
