# patente-quiz

Web app MVP per la preparazione all’**esame teorico patente B** (listato MIT Circ. 19281). Approccio **data-first**.

Struttura del repo: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

## Avvio rapido

```powershell
npm run research:all
npm run figures:map

npm run db:up
npm install
npm run setup:db
npm run dev
```

In `.env`: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.

- **Admin demo:** `admin@patente-quiz.local` / `admin123`
- Piano: [PROJECT_PLAN_PATENTE_B.md](./PROJECT_PLAN_PATENTE_B.md)
- Copertura: [research/COVERAGE_REPORT.md](./research/COVERAGE_REPORT.md)
- Stato MVP: [MVP_CHECKLIST.md](./MVP_CHECKLIST.md)

## Stack

Next.js 15 (`src/`), Prisma, PostgreSQL, NextAuth, Tailwind.  
Parser listato: `packages/listato-parser`. Pipeline dati: `tools/`.

**Deploy Netlify:** [docs/NETLIFY_DEPLOY_PLAN.md](./docs/NETLIFY_DEPLOY_PLAN.md) · DB cloud: [infra/database/README.md](./infra/database/README.md).