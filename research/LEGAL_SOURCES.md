# Registro fonti e limiti d’uso

| Metadati | Valore |
|---|---|
| **Ultimo aggiornamento** | 2025-12-02 |
| **Responsabile revisione** | Team patente-quiz |
| **Regola** | Nessun import in produzione da fonti con `Uso import = No` senza nuova riga approvata qui |

## Legenda colonne

| Colonna | Significato |
|---|---|
| **Uso import** | `Sì` = contenuto entra nel DB; `No` = solo consultazione/confronto |
| **Base giuridica** | Fondamento o **riserva** (da confermare con legale se necessario) |
| **Citazione UI** | Testo attribuzione obbligatorio in app |

---

## Fonti istituzionali (MIT / Portale)

| ID | Fonte | URL | Titolare | Uso import | Base giuridica | Citazione UI | Note |
|---|---|---|---|---|---|---|---|
| MIT-01 | `LISTATO_definitivo (1).txt` (Circ. **19281** 05/07/2024) | [TXT](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/LISTATO_definitivo%20%281%29.txt) | MIT — DGMOT | **Sì** | Pubblicazione ministeriale a favore di editori/software house; dati PA — verificare con D.Lgs. 82/2005 art. 52 c.2 e policy AgID/MIT | «Quiz dal listato Ministero delle Infrastrutture e dei Trasporti (Circ. 19281)» | Copia locale: `research/LISTATO_definitivo_2024.txt`. Hash in `SOURCES_MANIFEST.json`. |
| MIT-02 | Circolare 19281 (testo) | [PDF](https://mit.gov.it/nfsmitgov/files/media/normativa/2024-07/circolare_protocollo_19281_%2005-07-2024.pdf) | MIT | No (solo metadati) | Atto amministrativo | Come sopra | Contesto pubblicazione listato |
| MIT-03 | Scheda sintesi 25 capitoli | [PDF](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/scheda%20di%20sintesi%20nuovo%20listato%20patenti%20A1%2C%20A2%2C%20A%2C%20B1%2C%20B%20con%20codice%2096%2C%20BE.pdf) | MIT | **Sì** (metadati) | Allegato circolare | Come sopra | Trascrizione manuale obbligatoria; PDF non text-extractable in automatico |
| MIT-04 | DM 27/10/2021 (modalità esame 30/20/3) | [GU](https://www.gazzettaufficiale.biz/atti/2021/20210292/21A07153.htm) | MIT | No | Norma vigente | «Esame secondo DM 27/10/2021» | Solo regole esame |
| MIT-05 | Circ. 38460 (applicazione DM 2021) | [PDF](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2021-12/circolare_protocollo_%2038460_del_14-12-2021.pdf) | MIT | No | Circolare interpretativa | — | Database invariato nel 2021 |
| MIT-06 | `210926_Conseguimento_A-B_italiano.pdf` | [Quiz A/B Portale](https://www.ilportaledellautomobilista.it/web/portale-automobilista/-/quiz-per-le-patenti-am-a-b-superiori-e-cqc) | MIT / Portale Automobilista | **Sì** (immagini; incrocio testi) | Interpretazione open data PA — **riserva** da confermare | «Figure dal Portale dell’Automobilista» | In `research/`; 408 immagini estratte (mapping `figure_ref` in corso) |
| MIT-07 | Circ. 28819 (procedure patente B) | [PDF](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2019-09/Circolare_protocollo_28819_del_19-09-2019.pdf) | MIT | No | Circolare (parti obsolete su 40/30/4) | — | Programma contenuti esame |

---

## Fonti terze (vietato import bulk)

| ID | Fonte | URL | Titolare | Uso import | Base giuridica | Citazione UI | Note |
|---|---|---|---|---|---|---|---|
| TH-01 | Edizioni NECA ListatoAB.pdf | neca.it | Editore privato | **No** | Copyright commerciale | — | Solo confronto qualità/completezza |
| TH-02 | Quiz aggregatori (officina.it, autoscuole, app commerciali) | vari | Privati | **No** | ToS e copyright | — | Non sono sorgente primaria |
| TH-03 | Repository GitHub derivati | vari | Community | **No** salvo stesso hash MIT + LICENSE esplicita | Dipende da LICENSE | — | Mai senza verifica hash vs manifest |

---

## Decisioni operative (2025-12-02)

1. **Sorgente testi primaria**: `MIT-2024-19281` / file TXT manifest (`MIT-01`).
2. **Figure**: estrazione solo da `MIT-06` quando disponibile locally; nessun ridisegno.
3. **Contenuti commerciali**: mai pipeline automatica da `TH-*`.
4. **In dubbio su riuso**: trattare come **No** fino a riga esplicita in questa tabella.

---

## Azioni aperte

- [x] Scaricare PDF Conseguimento A-B e aggiungere a `SOURCES_MANIFEST.json`
- [ ] Mapping `figure_ref` (listato 2024) ↔ asset PDF
- [ ] Verifica legale formale su riuso commerciale / monetizzazione (opzionale pre-launch)
- [ ] Aggiornare registro se MIT pubblica provvedimento messa in esercizio listato 2024