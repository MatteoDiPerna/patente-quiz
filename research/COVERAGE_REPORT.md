# Report copertura listato ministeriale

| Generato | 2026-12-02 |
| Versione listato | MIT-2024-19281 |
| SHA-256 sorgente | `ae6abe5095c23cfbc55ecb01abc117bcb98d49f90a356ac3df1ec470e77c20d6` |

## Totale

| Metrica | Valore |
|---|---:|
| Affermazioni ufficiali (baseline) | 7185 |
| Importate | 7185 |
| Verificate | 7185 |
| Mancanti | 0 |
| **Copertura %** | **100.0%** |

## Gate (§4.5 PROJECT_PLAN)

- **G0** (manifest + LEGAL_SOURCES): ✅
- **G1** (copertura ≥ 99,5%): ✅
- **G2** (tutte verificate vs MIT TXT): ✅
- **Export canonico** (`listato_parsed.json`): ✅
- **Fase 3 DB completata**: ✅
- **G3 figure ≥95%**: ✅ (98.55%)
- **Storage export**: `research/listato_parsed.json`
- **Storage DB**: `sqlite:patente.db`

> Fase 3 chiusa richiede export verificato, import DB e gate immagini G3 (vedi `FIGURES_COVERAGE.json`).
> Senza `import_state.json` la copertura DB risulta **0%**.

## Per capitolo

| ID | Capitolo | Ufficiali | Importate | Verificate | Mancanti | % |
|---|---|---:|---:|---:|---:|---:|
| T01 | Definizioni stradali e di traffico | 583 | 583 | 583 | 0 | 100.0 |
| T02 | Segnali di pericolo | 662 | 662 | 662 | 0 | 100.0 |
| T03 | Segnali di divieto | 521 | 521 | 521 | 0 | 100.0 |
| T04 | Segnali di obbligo | 433 | 433 | 433 | 0 | 100.0 |
| T05 | Segnali di precedenza | 243 | 243 | 243 | 0 | 100.0 |
| T06 | Segnaletica orizzontale e segni sugli ostacoli | 261 | 261 | 261 | 0 | 100.0 |
| T07 | Semafori e segnalazioni degli agenti del traffic | 253 | 253 | 253 | 0 | 100.0 |
| T08 | Segnali di indicazione | 416 | 416 | 416 | 0 | 100.0 |
| T09 | Segnali complementari, temporanei e di cantiere | 181 | 181 | 181 | 0 | 100.0 |
| T10 | Pannelli integrativi dei segnali | 263 | 263 | 263 | 0 | 100.0 |
| T11 | Limiti di velocità, pericolo e passaggi a livell | 265 | 265 | 265 | 0 | 100.0 |
| T12 | Distanza di sicurezza | 121 | 121 | 121 | 0 | 100.0 |
| T13 | Norme di circolazione e posizione sulla carreggi | 375 | 375 | 375 | 0 | 100.0 |
| T14 | Esempi di precedenza agli incroci | 415 | 415 | 415 | 0 | 100.0 |
| T15 | Norme sul sorpasso | 156 | 156 | 156 | 0 | 100.0 |
| T16 | Fermata, sosta, arresto e partenza | 241 | 241 | 241 | 0 | 100.0 |
| T17 | Ingombro della carreggiata, veicolo fermo e auto | 358 | 358 | 358 | 0 | 100.0 |
| T18 | Uso delle luci, dispositivi acustici, spie e sim | 176 | 176 | 176 | 0 | 100.0 |
| T19 | Cinture di sicurezza, seggiolini, casco e dispos | 138 | 138 | 138 | 0 | 100.0 |
| T20 | Patenti, documenti di circolazione e sanzioni | 243 | 243 | 243 | 0 | 100.0 |
| T21 | Prevenzione e comportamento in caso di incidente | 181 | 181 | 181 | 0 | 100.0 |
| T22 | Condizioni fisiche, alcool, droga e primo soccor | 131 | 131 | 131 | 0 | 100.0 |
| T23 | Responsabilità civile, penale e assicurazione RC | 107 | 107 | 107 | 0 | 100.0 |
| T24 | Consumi, ambiente e inquinamento | 103 | 103 | 103 | 0 | 100.0 |
| T25 | Elementi del veicolo, manutenzione e tenuta di s | 359 | 359 | 359 | 0 | 100.0 |

## Riproducibilità

```bash
python scripts/research/baseline.py
python scripts/research/coverage.py
```

Machine-readable: `research/coverage_status.json`
