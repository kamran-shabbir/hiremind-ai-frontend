# AGENTS.md: hiremind-ai-frontend

React web client of **HireMind AI** (task prefix `HM`). Follow the global skills `engineering-standards` (Frontend section), `git-guardian`, `quality-gate` and `multi-repo-orchestrator`.

- Product context and service map: `../AGENTS.md`. API contracts: `../engineering-docs/contracts/`.
- Dev server: port 5173. Backend: `http://localhost:3000/api/v1`.
- All HTTP goes through `src/lib/api-client.ts`. Never call `fetch` elsewhere.
- Before committing: `npm run lint && npm run typecheck && npm test && npm run build`.
