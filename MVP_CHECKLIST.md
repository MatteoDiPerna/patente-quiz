# MVP Checklist (PROJECT_PLAN §17–18)

## Dati (Fase 1–3)

- [x] Listato MIT 2024 — 7185 affermazioni parse + verifica
- [x] `SOURCES_MANIFEST.json`, `LEGAL_SOURCES.md`, `COVERAGE_REPORT.md`
- [x] Gate G0–G2 + export canonico + import DB (SQLite locale; PostgreSQL via `setup:db`)
- [x] Figure G3 — **98,55%** (`272/276` ref) — gap in `FIGURES_COVERAGE.json`

## App (§7.1)

- [x] Homepage, registrazione, login, privacy + termini
- [x] Dashboard + 25 capitoli, quiz, simulazione, ripasso, statistiche
- [x] Admin: copertura, versioni listato, verifica affermazione
- [x] Middleware route protette

## Qualità e deploy

- [x] Test parser + scoring (`npm run test:all`), `npm run build`, `docs/DEPLOY.md`

## Produzione (§18 — manuale)

- [ ] Deploy: [docs/NETLIFY_DEPLOY_PLAN.md](docs/NETLIFY_DEPLOY_PLAN.md) + Neon + commit `public/figures/`
- [ ] Avviare Docker PostgreSQL e `npm run setup:db` (locale)
- [ ] Secret/backup/monitoraggio/performance §16