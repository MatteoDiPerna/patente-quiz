# Runbook deploy e import

## Prerequisiti

- Node.js 20+
- Python 3.11+ (`pip install pymupdf psycopg2-binary` per script dati)
- Docker (PostgreSQL locale)

## Import dati (idempotente)

```bash
npm run research:all          # baseline, export, verify, coverage (tools/research/)
npm run figures:extract       # opzionale: estrae immagini grezze dal PDF
npm run figures:map           # mappa figure_ref -> public/figures/
npm run figures:baseline      # aggiorna FIGURES_COVERAGE.json
npm run research:coverage     # include gate G3
```

## Database produzione

```bash
npm run db:up
cp .env.example .env          # DATABASE_URL, NEXTAUTH_*
npm install
npm run prisma:push
npm run prisma:seed           # 7185 affermazioni + admin

# Alternativa import Python (senza Prisma seed):
# npm run db:import:pg
```

Admin seed: `admin@patente-quiz.local` / `admin123` (cambiare in produzione).

## Build e avvio

```bash
npm run build
npm run start
```

## Netlify (consigliato per questo progetto)

Vedi **[NETLIFY_DEPLOY_PLAN.md](./NETLIFY_DEPLOY_PLAN.md)** (Neon + plugin Next.js).

## Vercel + Postgres gestito

1. Imposta `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL` su Vercel.
2. Esegui `prisma migrate deploy` (o `db push` in staging).
3. Seed una tantum: `npm run prisma:seed` da CI o macchina trusted.
4. Allegare `research/coverage_status.json` agli artifact di build (opz.) per audit.

## Backup

- Dump giornaliero PostgreSQL (`pg_dump`).
- Conservare `research/SOURCES_MANIFEST.json` e SHA del listato MIT.

## Monitoraggio

- Health: `GET /` (200).
- Admin copertura: `/admin` (ruolo ADMIN).