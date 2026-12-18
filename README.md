# hiremind-ai-frontend

Web client for **HireMind AI**: AI-powered hiring, resume parsing and candidate evaluation platform.

| Related repo | Role |
|---|---|
| [`hiremind-ai-backend`](https://github.com/kamran-shabbir/hiremind-ai-backend) | NestJS API (auth, business logic, persistence) |
| [`hiremind-ai-service`](https://github.com/kamran-shabbir/hiremind-ai-service) | FastAPI AI service |
| [`hiremind-ai-docs`](https://github.com/kamran-shabbir/hiremind-ai-docs) | Architecture, API contracts, ADRs |

## Tech stack
React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · React Router · TanStack Query · React Hook Form + Zod · Vitest + Testing Library · Playwright

## Getting started
```bash
cp .env.example .env.local
npm install
npm run dev            # http://localhost:5173
```
The backend needs to be running at `VITE_API_URL` for live data. Tests mock the network.

## Environment variables
| Name | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | yes | `http://localhost:3000/api/v1` | Backend base URL including the version prefix |
| `VITE_APP_NAME` | no | `HireMind AI` | Display name |

## Scripts
| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type check and production build into `dist/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit/component tests (Vitest) |
| `npm run test:e2e` | Playwright e2e (first run `npx playwright install chromium`) |

## Quality checks
Run before every push: `npm run lint && npm run typecheck && npm test && npm run build`. CI runs the same checks plus `npm audit` and gitleaks.

## Project structure
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Branching & contributing
`feature/* → dev → staging → prod`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Deployment
Not configured yet. Planned: Vercel (development ← `dev`, staging ← `staging`, production ← `prod` with manual approval).

## Troubleshooting
- **"API unavailable" badge**: the backend isn't running, or `VITE_API_URL` is wrong.
- **Port in use**: the dev server uses `strictPort`. Free port 5173, or change it in `vite.config.ts`.

## License
[MIT](LICENSE)
