# AGENTS.md

## Cursor Cloud specific instructions

This is a single-service Next.js 14 app (CSV SQL Analyzer). All data processing happens client-side via SQL.js (WebAssembly). There is no backend, no database, and no environment variables.

### Quick reference

| Action | Command |
|--------|---------|
| Install deps | `npm install` |
| Dev server | `npm run dev` (port 3000) |
| Lint | `npm run lint` |
| Build | `npm run build` |
| Generate sample data | `node scripts/generate-sample-data.js` |

See `README.md` for full usage and architecture details.

### Non-obvious notes

- The project requires an `.eslintrc.json` with `{"extends": "next/core-web-vitals"}` for `npm run lint` to run non-interactively. Without it, Next.js prompts for ESLint config selection, which hangs in non-TTY environments.
- SQL.js WASM binary is fetched from `https://sql.js.org/dist/` at runtime in the browser. The browser needs internet/CDN access for the app to function.
- The SQL table name for uploaded CSV data is always `tablename` (hardcoded in the app).
- Sample CSV files in `public/` are gitignored (except the small sample). Run `node scripts/generate-sample-data.js` to regenerate the 10MB test file.
