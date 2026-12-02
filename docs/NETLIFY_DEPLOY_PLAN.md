# Piano deploy completo su Netlify

Obiettivo: pubblicare **patente-quiz** (Next.js 15 + Prisma + NextAuth) su Netlify, con database PostgreSQL gestito esternamente e UX **mobile-first** su smartphone.

---

## 1. Cosa va dove

| Componente | Netlify | Fuori da Netlify |
|------------|---------|------------------|
| Frontend + API (`src/app/api/*`) | Sì (`@netlify/plugin-nextjs`) | — |
| PostgreSQL | No | **Neon** (consigliato) o Supabase |
| Immagini quiz (`public/figures/`) | Sì (static) | Devono essere nel repo o generata pre-deploy |
| Pipeline Python (`tools/`, `packages/`) | No in runtime | Eseguita **in locale** prima del push |
| `research/*.txt` (MIT) | Opzionale (non servono in prod) | Per rigenerare export/seed |

---

## 2. Prerequisiti account

1. [Netlify](https://www.netlify.com/) — sito collegato al repository Git.
2. [Neon](https://neon.tech) — database PostgreSQL (piano free disponibile).
3. Repository Git con il progetto (senza `.env`).

---

## 3. Preparazione dati (una tantum o ad ogni aggiornamento listato)

Sul tuo PC (Python + Node):

```bash
npm run research:all          # export + verify + coverage
npm run figures:map           # -> public/figures/
npm run figures:baseline
```

**Importante:** le figure mappate in `public/figures/` devono essere **versionate** (non ignorate da git) altrimenti Netlify non le serve. Dopo `figures:map`, fai commit della cartella.

Genera l’export per il seed:

```bash
npm run research:export
```

Conserva `research/listato_parsed.json` in locale per il seed su Neon (il file può restare fuori da git per dimensione; rigeneralo prima di ogni seed).

---

## 4. Database Neon

1. Crea un progetto Neon (region EU se possibile).
2. Crea un branch `main` (default).
3. Da **Connection details** → scheda **Prisma**, copia:
   - `DATABASE_URL` (con `-pooler`, per l’app)
   - `DIRECT_DATABASE_URL` (senza pooler, per migrazioni)

4. In locale, con `.env` puntato a Neon:

```env
DATABASE_URL="...pooler..."
DIRECT_DATABASE_URL="...direct..."
```

```bash
npm install
npm run prisma:push
npm run prisma:seed
```

Verifica in console Neon: tabelle `users`, `statements`, … e ~7185 righe in `statements`.

Admin di default (seed): `admin@patente-quiz.local` / `admin123` — **cambiala subito** in produzione.

Dettaglio variabili: `infra/database/neon.env.example` e `infra/database/README.md`.

---

## 5. Collegamento repository → Netlify

1. Netlify → **Add new site** → **Import an existing project** → Git provider.
2. Build settings (se non legge `netlify.toml`):
   - **Build command:** `npm run build`
   - **Publish directory:** lasciato al plugin Next.js (vedi `netlify.toml`)
3. **Environment variables** (Site settings → Environment variables):

| Chiave | Valore |
|--------|--------|
| `DATABASE_URL` | URL pooled Neon |
| `DIRECT_DATABASE_URL` | URL direct Neon (necessario al build Prisma se usi migrate; consigliato impostarlo) |
| `NEXTAUTH_SECRET` | Stringa casuale lunga (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | `https://patente-quiz.netlify.app` (o il tuo URL esatto, **obbligatorio** se login dà Server error) |
| `NEXTAUTH_SECRET` | **Obbligatorio** in production (senza → `/api/auth/error`) |
| `NODE_VERSION` | `20` (già in `netlify.toml`) |

4. **Non** eseguire `prisma:seed` nel comando di build Netlify (lento, rischio timeout). Seed solo da locale verso Neon.

5. Deploy → attendi build verde.

---

## 6. Dominio e HTTPS

- Netlify fornisce `*.netlify.app` con TLS.
- Dopo il primo deploy, aggiorna `NEXTAUTH_URL` se cambi dominio custom.
- In **Domain management** collega il dominio e riabilita deploy.

---

## 7. Mobile (smartphone)

L’app è pensata **mobile-first**:

- Viewport e safe-area in `src/app/layout.tsx` / `globals.css`
- Header con menu compatto su schermi piccoli (`SiteHeader`)
- Pulsanti VERO/FALSO grandi nel quiz (`QuizRunner`)
- Larghezza contenuto `max-w-3xl` con padding touch-friendly

**Checklist manuale post-deploy:** iPhone Safari + Chrome Android — login, simulazione, timer, scroll risultati, immagini figure.

---

## 8. Limiti e note Netlify

- **Timeout funzioni:** Route Handler/API hanno limiti di durata (piano dipendente); evitare job lunghi in API.
- **Connessioni DB:** usa sempre URL **pooled** di Neon per `DATABASE_URL`.
- **Immagini:** servite da `public/`; non serve S3 per l’MVP.
- **File grandi:** PDF MIT in `research/` non è necessario in produzione; non aumentare inutilmente la dimensione del deploy.

---

## 9. Aggiornamenti successivi

| Tipo | Azione |
|------|--------|
| Nuovo codice UI/API | `git push` → deploy automatico Netlify |
| Nuovo listato MIT | `research:all`, `figures:map`, `prisma:seed` verso Neon da locale, poi push codice/figure |
| Solo env | Netlify UI → redeploy |

---

## 10. Rollback e backup

- **Netlify:** deploy precedente → **Publish deploy** (rollback istantaneo).
- **Neon:** snapshot / branch (piani a pagamento); minimo: `pg_dump` periodico da locale con `DIRECT_DATABASE_URL`.

---

## 11. Checklist go-live

- [ ] Neon creato e seed 7185 affermazioni
- [ ] `public/figures/` committato (≥95% G3)
- [ ] Env Netlify: `DATABASE_URL`, `DIRECT_DATABASE_URL`, `NEXTAUTH_*`
- [ ] `NEXTAUTH_URL` = URL finale del sito
- [ ] Password admin cambiata
- [ ] Test smartphone: login, quiz, simulazione 20 min
- [ ] Privacy/Termini raggiungibili dal footer/header

---

## 12. Riferimenti nel repo

- Config build: `netlify.toml`
- Architettura: `docs/ARCHITECTURE.md`
- Runbook generale: `docs/DEPLOY.md`
- DB: `infra/database/README.md`