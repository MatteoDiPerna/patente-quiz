# Architettura repository

Layout allineato a un progetto software engineering: **applicazione**, **pacchetti riusabili**, **tooling**, **dati** e **documentazione** separati.

```
patente-quiz/
├── src/                    # Applicazione web (Next.js App Router)
│   ├── app/                # Route, API, pagine
│   ├── components/         # UI React
│   ├── content/            # Testi UI (copy) in TypeScript
│   ├── lib/                # Dominio server (auth, exam, prisma)
│   ├── types/              # Tipi condivisi
│   └── middleware.ts       # Protezione route
├── packages/
│   └── listato-parser/     # Libreria Python: parse listato MIT
├── tools/
│   ├── research/           # Pipeline dati, copertura, figure
│   ├── db/                 # Import PostgreSQL / SQLite
│   └── repo_paths.py       # Path repo condivisi
├── research/               # Artefatti e sorgenti MIT (non codice app)
├── prisma/                 # Schema e seed DB
├── public/                 # Asset statici (figure quiz)
├── infra/
│   ├── database/           # Neon / variabili produzione
│   └── local/              # docker-compose PostgreSQL locale
├── netlify.toml            # Build Netlify + plugin Next.js
└── docs/                   # Runbook e architettura
```

## Layer

| Layer | Responsabilità |
|--------|----------------|
| `src/` | UX, API, autenticazione, logica esami |
| `packages/listato-parser` | Verità sul formato listato MIT (parse + baseline) |
| `tools/` | Job offline ripetibili (import, report, mapping immagini) |
| `research/` | File sorgente, manifest SHA, report copertura generati |
| `prisma/` | Persistenza PostgreSQL produzione |

## Flusso dati

1. `LISTATO_definitivo_2024.txt` → parser (`packages/listato-parser`)
2. Export JSON → verifica → `import_state` / `COVERAGE_REPORT`
3. Seed Prisma o `tools/db/import_*` → PostgreSQL
4. App legge DB + `public/figures` per i quiz

Vedi anche [DEPLOY.md](./DEPLOY.md) e [PROJECT_PLAN_PATENTE_B.md](../PROJECT_PLAN_PATENTE_B.md).