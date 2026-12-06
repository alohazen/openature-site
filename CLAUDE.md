# Openature Platform

Openature is an AI-ready, source-linked database of sustainability in Asia (businesses, organisations, places, events, practices, suppliers, report insights), with three audiences:

1. **Explorers**: people curious about sustainability use the public website to discover places and learn practical knowledge (for example, solar roofs).
2. **AI agents**: an MCP server and machine-readable pages let assistants search Openature and cite it (GEO).
3. **Businesses** (revenue): database/API access, supplier ↔ business matching, research requests. Rule: nobody can pay to be selected.

## Layout

- this repo: public website, clone of `alohazen/openature-site` (React + Vite + Tailwind, Express server for forms and /admin).
  - Live: https://alohazen.github.io/openature-site/ (GitHub Pages, built by `.github/workflows/deploy.yml` on every push to `main`).
  - GitHub Pages is static, so `/api/*` (newsletter, submit, corrections, admin) does not work there yet.
  - Content currently lives in TypeScript files in `site/src/data/` (to move into the database).
- `docs/PLAN.md`: why and roadmap. `docs/IMPLEMENTATION.md`: workstreams, API contract, where things live. Read both before working.
- `db/schema.sql` (database, IDs, graph), `db/ids.ts`. `workers/api/` (API + MCP Worker), `agent/` (VPS research agent).

## Related places

- Older private version: `../../Openature` (repo `alohazen/openature`, Next.js on Cloudflare) and the handover pack `../../Openature Fieldbook` (Vision, research XLSX and PDFs).
- VPS: research workspace `/home/OS-GAIN/workspaces/openature`, used by the Hermes agent "Jeison" (Telegram). Claude works on the VPS as `ssh OS-GAIN-Claude`, in `/home/gainclaude/claude-code`.

## Rules

- Every record needs a source link. No human review: the research agent publishes automatically when automatic quality checks pass, and sends Ivan a Telegram summary after each run (decided 6 Dec 2026). Everything must be easy to hide or undo.
- Launch budget is zero: prefer free tiers (GitHub Pages, Cloudflare, free OpenRouter models, the existing VPS).
- Ask Ivan before pushing to `main` (it publishes the live site) or making anything public.
