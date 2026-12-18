# Architecture: hiremind-ai-frontend

## Layers
```
src/
  app/            App shell: providers (QueryClient), router
  components/     Shared, feature-agnostic UI
    layout/       Page chrome (RootLayout)
    ui/           Design-system primitives (Badge, Button, ...)
  features/<x>/   Self-contained feature: api.ts (query hooks), components, schemas, hooks
  lib/            Cross-cutting utilities: env (Zod-validated), api-client
  pages/          Route-level components composed from features
  styles/         Tailwind entry and theme tokens
  test/           Test setup and render helpers
e2e/              Playwright specs
```

## Data flow
`Page → feature component → feature query hook (TanStack Query) → lib/api-client → backend /api/v1`

- `apiRequest` is the **only** place that calls `fetch`. It normalizes errors into `ApiError` using the backend error envelope.
- Server state lives in TanStack Query; local UI state lives in components. Redux Toolkit gets added only when complex global client state appears.
- Forms: React Hook Form + Zod schemas colocated in the feature (`features/<x>/schemas.ts`).

## Conventions
- Path alias `@/` maps to `src/`.
- Named exports; one component per file; tests next to the code (`*.test.tsx`).
- Accessibility: semantic landmarks, labelled controls, visible focus, `prefers-reduced-motion` respected.
