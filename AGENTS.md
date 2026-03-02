# AGENTS.md

## Cursor Cloud specific instructions

This is a single Next.js 14 client-side web application (CSV SQL Analyzer). There is no backend, no database, and no external services — all CSV parsing (PapaParse) and SQL execution (SQL.js/WASM) happen in the browser.

### Quick reference

| Action | Command |
|--------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` (port 3000) |
| Lint | `npm run lint` |
| Build | `npm run build` |
| Generate sample data | `node scripts/generate-sample-data.js` |

See `README.md` for full documentation and example SQL queries.

### Gotchas

- The repo ships without `.eslintrc.json`. Running `npm run lint` for the first time triggers an interactive prompt. The config file (extending `next/core-web-vitals`) is created during environment setup to avoid this.
- The SQL table name for uploaded CSV data is always `tablename`.
- No environment variables or secrets are required.
