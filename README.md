# BOCHKE

A store builder for small fashion and beauty sellers. The owner makes a store from a phone, adds products
and shares one link; customers order with cash on delivery. English and Arabic.

## Docs

- `docs/PRD.md`: what the product is and who it's for
- `docs/store/`: technical spec, test plan and release checklist
- `docs/deploy.md`: how to put it on a server with Docker
- `docs/flows/`: how each feature works, as diagrams
- `docs/STATUS.md`: what is done and what is next
- `docs/i18n-plan.md`: Arabic/English for the app UI
- `docs/auth-billing-plan.md`: accounts (better-auth) and paid plans (Polar)
- `CODE_RULES.md`: rules every change must follow
- `AGENTS.md`: instructions for AI agents working in this repo

## Folders

```text
src/app/                 routes only (pages + API route handlers)
src/features/            one folder per feature (owns its components, logic, types)
src/shared/              code used by 2+ features (db connection, UI primitives)
scripts/                 CLI scripts (compiled with tsconfig.generator.json)
docs/                    product and technical docs
docs/app-ui-reference/   design reference for the app's own UI
```

## Run

```bash
cp .env.example .env     # fill in the values
npm install
npm run dev
```

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run check:messages
npm test
npm run build
npm run test:api         # needs MongoDB and a finished build
```
