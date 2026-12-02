# Caricare le 7.185 domande nel DB di produzione (Supabase / Neon)

Netlify **non** contiene il database: ospita solo il codice.  
Supabase (o Neon) è PostgreSQL gestito; l’app legge le domande con `DATABASE_URL`.

## Modello

```
[Supabase Postgres]  ←── seed una tantum (dal tuo PC)
        ↑
   DATABASE_URL
        ↑
[Netlify — Next.js + API]
```

Non serve importare CSV dalla UI Supabase: usi **Prisma seed** (già nel progetto).

---

## 1. Crea progetto Supabase

1. [supabase.com](https://supabase.com) → **New project** (regione EU).
2. Salva la **password** del database.
3. **Project Settings → Database → Connection string**
   - **Transaction pooling** (porta 6543) → `DATABASE_URL` (per Netlify)
   - **Session mode** o URI diretta (porta 5432) → `DIRECT_DATABASE_URL` (per `prisma db push`)

Esempio variabili: `infra/database/supabase.env.example`.

---

## 2. Prepara l’export sul PC

Nel repo (hai già il TXT MIT in `research/`):

```powershell
cd d:\progetti\patente-quiz
npm run research:export
```

Crea/aggiorna `research/listato_parsed.json` (7185 righe). Non è su Git; va rigenerato se manca.

---

## 3. Seed verso Supabase (dal PC)

Crea un file `.env.production.local` (non committare) o modifica temporaneamente `.env`:

```env
DATABASE_URL="...transaction pooler supabase..."
DIRECT_DATABASE_URL="...session/direct supabase..."
```

Poi:

```powershell
npm install
npx prisma generate
npm run prisma:push
npm run prisma:seed
```

Il seed (`prisma/seed.ts`):

- crea tabella/topic/list_version
- inserisce **7185** `statements`
- collega `imagePath` da `research/figure_ref_map.json` se presente
- crea admin `admin@patente-quiz.local` / `admin123` (**cambiala dopo**)

Verifica su Supabase: **Table Editor → `statements`** → circa 7185 righe.

---

## 4. Collega Netlify

Site → **Environment variables** (stesso progetto Supabase):

| Variabile | Valore |
|-----------|--------|
| `DATABASE_URL` | Transaction pooler Supabase |
| `DIRECT_DATABASE_URL` | Session/direct (utile ai build) |
| `NEXTAUTH_SECRET` | stringa casuale lunga |
| `NEXTAUTH_URL` | `https://xxx.netlify.app` |

Deploy il sito da Git. **Non** mettere `prisma:seed` nel comando di build Netlify.

---

## 5. Push del codice su Git

Dopo il commit locale, collega GitHub e push:

```powershell
gh auth login
gh repo create patente-quiz --private --source=. --remote=origin --push
```

Oppure crea il repo manualmente su GitHub e:

```powershell
git remote add origin https://github.com/TUO_USER/patente-quiz.git
git push -u origin main
```

Poi Netlify → **Import from Git** → seleziona il repo.

---

## Aggiornamento listato in futuro

1. `npm run research:all`
2. `npm run prisma:seed` (o re-import) puntando a produzione
3. Push codice/figure se cambiate

Vedi anche [NETLIFY_DEPLOY_PLAN.md](./NETLIFY_DEPLOY_PLAN.md).