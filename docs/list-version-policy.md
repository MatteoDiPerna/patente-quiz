# Policy versioni listato ministeriale

**Data:** 2025-12-02  
**Stato:** decisione di progetto (rivedi al provvedimento MIT su listato 2024)

## Versioni identificate

| Codice | Artefatto | Affermazioni (baseline ufficiale) | In esercizio esame (stima) |
|---|---|---:|---|
| `MIT-2024-19281` | `research/LISTATO_definitivo_2024.txt` | **7.185** | **Non ancora** — Circ. 19281: messa in esercizio dopo traduzioni e audio |
| `PORTALE-2021-AB` | PDF «Conseguimento A-B» (da acquisire) | ~7.020 (stima letteratura, da verificare su file) | **Presunto in uso** in sede d’esame fino a nuovo provvedimento |

## Decisione corrente

| Ambito | Versione | Motivazione |
|---|---|---|
| **Import DB (sviluppo)** | `MIT-2024-19281` | Listato strutturato, hash tracciabile, allineamento futuro |
| **Baseline copertura** | Stesso file del manifest | §4.5 — confronto obbligatorio con TXT MIT |
| **Immagini** | `PORTALE-2021-AB` mappate su `figure_ref` del 2024 | Il TXT 2024 porta solo numero figura, non bytes immagine |
| **Simulazione esame utente (MVP)** | `PORTALE-2021-AB` **se** confermato `in_exam_use`; altrimenti `MIT-2024-19281` con disclaimer | Fedeltà esame reale > novità listato non ancora in vigore |

## Disclaimer in app (obbligatorio fino a chiarimento MIT)

> Le affermazioni provengono dal listato pubblicato dal Ministero delle Infrastrutture e dei Trasporti. La versione in vigore presso la Motorizzazione civile può differire fino all’attivazione ufficiale del listato 2024. Consultare il Portale dell’Automobilista per aggiornamenti.

## Trigger di revisione

- Pubblicazione provvedimento MIT su data esercizio listato 2024
- Nuovo file in `SOURCES_MANIFEST.json` con hash diverso
- Riforme Codice della Strada con esclusione affermazioni (senza elenco pubblico: monitoraggio manuale)