# Database — locale e produzione (Netlify)

Netlify **non** esegue PostgreSQL: il DB vive su un servizio gestito. L’app su Netlify si connette solo via `DATABASE_URL`.

## Ambienti

| Ambiente | Dove | Uso |
|----------|------|-----|
| **Locale** | `infra/local/docker-compose.yml` | Sviluppo con Docker |
| **Produzione** | [Neon](https://neon.tech) (consigliato) o Supabase | Host collegato a Netlify |

## Variabili (produzione Neon)

| Variabile | Ruolo |
|-----------|--------|
| `DATABASE_URL` | Connection string **pooled** (Prisma a runtime su Netlify) |
| `DIRECT_DATABASE_URL` | Connection **direct** (solo `prisma db push` / migrate da locale o CI) |

Vedi `neon.env.example` e [docs/NETLIFY_DEPLOY_PLAN.md](../../docs/NETLIFY_DEPLOY_PLAN.md).

## Schema

- Definizione: `prisma/schema.prisma`
- Seed dati (7185 affermazioni): `prisma/seed.ts` + `research/listato_parsed.json` (generato in locale, non in git)
- Import alternativo: `tools/db/import_postgres.py`

## Flusso tipico primo deploy

1. Crea progetto Neon → copia URL pooled + direct.
2. In locale: `research:export` → `npm run prisma:push` → `npm run prisma:seed` (con `DATABASE_URL` / `DIRECT_DATABASE_URL` puntati a Neon).
3. Su Netlify: imposta le stesse env **senza** rieseguire seed a ogni build.