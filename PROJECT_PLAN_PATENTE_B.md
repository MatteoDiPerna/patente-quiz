# Project Plan — Web App preparazione esame teorico Patente B (Italia)

| Metadati documento | Valore |
|---|---|
| **Versione** | 1.1 |
| **Data redazione** | 2 dicembre 2025 |
| **Ultimo aggiornamento** | 2 dicembre 2025 — criteri vincolanti completamento fase dati |
| **Ambito** | Patente B (con listato conpante A1, A2, A, B1, B96, BE) |
| **Principio guida** | **Data-first**: database domande completo prima del frontend |
| **Stato ricerca normativa** | Aggiornata alla data di redazione; monitoraggio continuo richiesto |

---

## Executive Summary

Il progetto mira a una **piattaforma EdTech web** per prepararsi all’**esame teorico della patente B** in Italia, con quiz per argomento, simulazioni fedeli alle regole ufficiali, analisi errori e ripasso mirato.

**Priorità assoluta**: costruire un **database completo, tracciabile e verificabile** delle affermazioni del listato ministeriale, con immagini, classificazione per 25 capitoli, versionamento e metriche di copertura.

**Regola di completamento (non negoziabile)**: nessuna fase iniziale (ricerca, acquisizione, “setup database”) si considera **chiusa** per il solo fatto di aver reperito online **un sottoinsieme** di quiz (es. alcune centinaia di domande su siti di autoscuole, app o aggregatori). L’unico criterio accettabile è la **verifica documentata della copertura** rispetto al **listato ministeriale ufficiale** della versione in scope, con **registro scritto delle limitazioni** di utilizzo per ogni fonte (vedi §4.5).

**Dati verificati sul listato MIT 2024** (file `LISTATO_definitivo (1).txt`, circolare prot. **19281** del 05/07/2024):

| Metrica | Valore verificato (parse automatico, 02/12/2025) |
|---|---|
| Affermazioni V/F totali | **7.185** (3.612 VERO, 3.573 FALSO) |
| Blocchi (quesiti tematici) | **701** |
| Capitoli ministeriali | **25** (prefisso numerico blocchi `01`–`25`) |
| Blocchi con riferimento figura `[nnn]` | **327** |

**Regole d’esame attuali** (patente B, A1, A2, A, B1, BE): **30** affermazioni **Vero/Falso**, **20 minuti**, massimo **3 errori** (dal **20/12/2021**, DM 27/10/2021). Estrazione **casuale** dal database ministeriale; algoritmo di composizione scheda **non pubblicato** nel dettaglio.

**Criticità principale**: il listato **2024** è pubblicato ma, alla data del documento, **non risulta ancora in esercizio** fino a provvedimento su traduzioni FR/DE e file audio; in sede d’esame può ancora valere il listato pubblicato sul Portale dell’Automobilista (PDF 2021). Il progetto deve gestire **due versioni** del listato con flag `in_exam_use`.

**Stima durata complessiva**: **22–32 settimane** (1 persona + AI, part-time 20–25 h/settimana) per MVP production-ready; **14–18 settimane** fino a database + backend API; frontend MVP **+6–8 settimane**.

---

## 1. Visione e obiettivi del prodotto

### 1.1 Visione

Offrire la preparazione più **affidabile, trasparente e aggiornata** all’esame teorico patente B, ancorata alle **fonti istituzionali** e non a contenuti inventati o aggregati senza verifica.

### 1.2 Obiettivi misurabili

| # | Obiettivo | KPI |
|---|---|---|
| O1 | Copertura listato ufficiale applicabile | ≥ **99,5%** affermazioni importate e verificate |
| O2 | Correttezza risposte vs fonte | **100%** match testo + V/F su campione e su checksum file sorgente |
| O3 | Immagini associate | ≥ **95%** figure referenziate con asset disponibile (gap noto su listato 2024) |
| O4 | Simulazione esame | Timer 20 min, 30 domande, soglia 3 errori, navigazione e consegna coerenti |
| O5 | Apprendimento | % correttezza per capitolo, storico tentativi, ripasso errori |

### 1.3 Non-obiettivi (v1)

- App mobile nativa (solo PWA responsive).
- Gamification avanzata, social, classifiche pubbliche.
- Contenuti didattici originali che sostituiscano il Codice della Strada.
- Sostituzione dell’autoscuola o prenotazione esami MIT.

---

## 2. Analisi normativa dell’esame patente B

### 2.1 Sintesi regole d’esame (verificate)

| Elemento | Patente B (e A1, A2, A, B1, BE) | Fonte | Affidabilità |
|---|---|---|---|
| N. affermazioni | **30** | DM 27/10/2021; Circ. prot. 38460/14-12-2021 | **Alta** |
| Tipologia | **Vero / Falso** (barrare V o F) | DM 27/10/2021 | **Alta** |
| Durata | **20 minuti** | DM 27/10/2021 | **Alta** |
| Errori massimi | **3** (4º errore = bocciatura) | DM 27/10/2021 | **Alta** |
| Risposte non date | Trattate come **errate** (procedura informatizzata; verificare istruzioni sede) | Circ. 28819/2019 (procedura touch); aggiornare con circolari più recenti | **Media** |
| Estrazione domande | **Metodo casuale** dal database MIT | DM 27/10/2021; Circ. 38460 | **Alta** |
| Tentativi teoria | **2 prove** entro **6 mesi** dalla domanda | Portale Automobilista / Circ. 28819 | **Alta** |
| Ripetizione dopo bocciatura | Non prima di **1 mese + 1 giorno** | Portale Automobilista (PDF 10-2026) | **Alta** |
| Decorrenza nuovo formato | **20/12/2021** | DD prot. RD 439/13-12-2021 (via Circ. 38460) | **Alta** |
| DSA / audio | **40 minuti** + file audio (decreto 01/06/2021) | Circ. 38460; Portale | **Alta** |
| Lingue esame | IT; opzione **FR/DE** su richiesta | Circ. 28819 | **Alta** |

### 2.2 Differenze storiche (discrepanza esplicita)

| Fonte | Formato indicato | Nota |
|---|---|---|
| Circ. **28819** del 19/09/2019 | 40 domande, 30 min, 4 errori | **Superato** dal DM 27/10/2021; il testo della circolare non è stato integralmente aggiornato nelle sezioni procedurali |
| DM **27/10/2021** (GU n. 292/09-12-2021) | 30 domande, 20 min, 3 errori | **Vigente** per modalità di espletamento |
| Circ. **38460** del 14/12/2021 | Conferma: database **invariato**, solo formato prova cambiato | **Vigente** |

**Regola progetto**: l’app deve mostrare solo parametri **30/20/3** e segnalare contenuti legacy 40/30/4 come obsoleti.

### 2.3 Programma d’esame (contenuti)

La prova per patente **B** verte su contenuti allineati al programma ministeriale (decreto **19/12/2012** e integrazioni; richiamo in **Circ. 28819/2019**). Elenco sintetico ufficiale (lettere a–dd nel testo; alcune voci includono elementi BE/moto):

- Segnaletica verticale/orizzontale, segnalazioni, precedenze, limiti di velocità
- Comportamento vigile verso altri utenti
- Alcol, droghe, medicinali, affaticamento
- Distanza di sicurezza, frenata, tenuta di strada
- Condizioni strada/meteo, giorno/notte
- Tipologie di strada e norme (inclusi centri abitati, extraurbane, autostrade, gallerie)
- Utenti vulnerabili (pedoni, ciclisti, bambini)
- Documenti e formalità amministrative
- Incidenti e primo soccorso
- Sicurezza veicolo, carico, passeggeri
- Meccanica e manutenzione (pneumatici, freni, luci, …)
- Cinture, airbag, seggiolini
- Ambiente, consumi, emissioni
- Responsabilità civile/penale e assicurazione RCA
- Elementi BE (traino rimorchio >750 kg) nel listato comune A/B

**Riferimento normativo primario programma**: [Circolare prot. 28819 del 19/09/2019](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2019-09/Circolare_protocollo_28819_del_19-09-2019.pdf) — consultata **02/12/2025**.

### 2.4 Listato ministeriale e versioni

| Versione | Pubblicazione | File | Stato esercizio (02/12/2025) |
|---|---|---|---|
| Listato PDF Portale (es. `210926_Conseguimento A-B italiano.pdf`) | Portale dell’Automobilista | PDF tabellare con **testo + V/F + immagine** | **Presunto in uso** in sede d’esame (non verificato automaticamente in questo documento) |
| Listato **2024** | Circ. **19281** del 05/07/2024 | `LISTATO_definitivo (1).txt` + PDF allegato | **Pubblicato** per editori/software house; **data messa in esercizio da provvedimento** (traduzioni + audio) |
| Scheda sintesi 2024 | Allegato Circ. 19281 | PDF (contenuto prevalentemente grafico) | **25 capitoli**, distribuzione 30 domande per capitolo — **da trascrivere manualmente** dal PDF |

**Dato verificato listato 2024**: 7.185 affermazioni; conteggio indipendente da [LISTATO MIT](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/LISTATO_definitivo%20%281%29.txt).

**Discrepanza da monitorare**: fonti secondarie indicano **7.020** affermazioni nel PDF 2021 e **7.185** nel TXT 2024. Non inventare un unico “totale ufficiale” senza specificare la versione.

### 2.5 Composizione scheda d’esame (25 capitoli)

La Circ. 19281 allega una **scheda di sintesi** con:

- 25 capitoli del database;
- **numero di domande estratte** per capitolo nella scheda da 30;
- numerazione blocchi e conteggio proposizioni per blocco.

**Informazione da scheda (citata in letteratura specialistica; conferma manuale richiesta sul PDF ministeriale)**:

| Capitoli con **2** affermazioni per scheda | Capitoli con **1** affermazione |
|---|---|
| 5 Segnali di precedenza; 12 Distanza di sicurezza; 13 Circolazione/posizione; 17 Ingombro carreggiata/autostrade; 22 Alcool/droga/primo soccorso | Restanti **20** capitoli |

Totale: 5×2 + 20×1 = **30**.

> **IMPORTANTE**: finché il listato 2024 non è in esercizio, **non è certo** che questa ripartizione sia già applicata al software d’esame in Motorizzazione. L’app deve offrire:
> - **Simulazione A — Condizioni ufficiali** (30/20/3, random puro da pool selezionato);
> - **Simulazione B — Ripartizione scheda sintesi 2024** (pesi per capitolo), con etichetta “Secondo scheda allegata Circ. 19281; verificare vigore in sede d’esame”.

### 2.6 Tabella fonti istituzionali

| # | Titolo | URL | Data doc. | Consultazione | Affidabilità |
|---|---|---|---|---|---|
| F1 | DM 27/10/2021 — modifiche prova teorica A/B | [GU / sintesi](https://www.gazzettaufficiale.biz/atti/2021/20210292/21A07153.htm) | 09/12/2021 | 02/12/2025 | Alta |
| F2 | Circ. prot. 38460 — applicazione DM 2021 | [PDF MIT](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2021-12/circolare_protocollo_%2038460_del_14-12-2021.pdf) | 14/12/2021 | 02/12/2025 | Alta |
| F3 | Circ. prot. 28819 — procedure patente B | [PDF MIT](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2019-09/Circolare_protocollo_28819_del_19-09-2019.pdf) | 19/09/2019 | 02/12/2025 | Alta (contenuti); Media (parametri numerici prova) |
| F4 | Circ. prot. **19281** — nuovo listato 2024 | [Pagina MIT](https://www.mit.gov.it/normativa/circolare-protocollo-19281-del-05072024) | 05/07/2024 | 02/12/2025 | Alta |
| F5 | Listato 2024 (TXT) | [LISTATO_definitivo.txt](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/LISTATO_definitivo%20%281%29.txt) | 07/2024 | 02/12/2025 | Alta |
| F6 | Portale — Foglio rosa e prove | [Pagina](https://www.ilportaledellautomobilista.it/web/portale-automobilista/foglio-rosa-e-prove-new) | aggiorn. continuo | 02/12/2025 | Alta |
| F7 | Info esami (PDF Automobilista 10-2026) | [PDF](https://www.ilportaledellautomobilista.it/gms/dettaglionormativa.downloadallegato:download/265195/CONSEGUIMENTI$0020INFO$0020E$0020MODULISTICA$0020AGGIORNATO$002010-2026.pdf) | 10-2026 | 02/12/2025 | Alta |
| F8 | D.Lgs. 59/2011 — allegato programma esame | [diritto.io](https://diritto.io/atto/it/stato/act/decreto-legislativo/2011-04-18/59/!all_II/) | 18/04/2011 | 02/12/2025 | Media (riepilogo) |

### 2.7 Diritti di utilizzo e riproduzione

| Contenuto | Osservazione | Strategia progetto |
|---|---|---|
| Listato TXT/PDF **MIT** | Pubblicato “a vantaggio di case editrici, software house…” (Circ. 19281) | Import da fonte MIT; citazione obbligatoria; conservare hash file sorgente |
| Dati PA senza licenza espressa | **D.Lgs. 82/2005, art. 52 c. 2** — riuso come open data (interpretazione adottata da progetti documentati; **verifica legale consigliata**) | Citare MIT/Portale; non rimuovere attribuzione |
| PDF **NECA**, quiz **commerciali** | Trascrizione editoriale; **non** assumere licenza libera | Solo confronto incrociato; **non** import bulk |
| Immagini segnali nel PDF ministeriale | Parte del materiale d’esame ufficiale | Estrazione da PDF Portale per uso didattico con attribuzione; verificare policy aggiornata AgID/MIT |

**Divieti**: scraping aggressivo di siti terzi, violazione ToS, ridistribuzione di database commerciali.

---

## 3. Mappatura completa degli argomenti (25 capitoli)

### 3.1 Convenzioni ID

- **Capitolo**: `T01` … `T25` (allineato a prefisso blocchi `01`–`25` nel listato 2024)
- **Blocco / quesito**: ID ministeriale a 5 cifre (es. `01001`, `12046`)
- **Affermazione**: suffisso `V01`… / `F01`… nel file sorgente

### 3.2 Tassonomia gerarchica ufficiale (25 capitoli)

> **Nota**: titoli allineati alla struttura consolidata del listato A-B e alla scheda sintesi 2024. Verificare ortografia esatta sul PDF “scheda di sintesi” (allegato Circ. 19281).

| ID | Nome capitolo | Blocchi | Affermazioni (2024) | Domande scheda esame (scheda 2024) | Affermazioni acquisite | Da reperire |
|---|---|---:|---:|---|---:|---:|
| T01 | Definizioni stradali e di traffico | 52 | 583 | 1 | 0 | 583 |
| T02 | Segnali di pericolo | 54 | 662 | 1 | 0 | 662 |
| T03 | Segnali di divieto | 45 | 521 | 1 | 0 | 521 |
| T04 | Segnali di obbligo | 40 | 433 | 1 | 0 | 433 |
| T05 | Segnali di precedenza | 20 | 243 | **2** | 0 | 243 |
| T06 | Segnaletica orizzontale e segni sugli ostacoli | 30 | 261 | 1 | 0 | 261 |
| T07 | Semafori e segnalazioni degli agenti del traffico | 27 | 253 | 1 | 0 | 253 |
| T08 | Segnali di indicazione | 43 | 416 | 1 | 0 | 416 |
| T09 | Segnali complementari, temporanei e di cantiere | 19 | 181 | 1 | 0 | 181 |
| T10 | Pannelli integrativi dei segnali | 25 | 263 | 1 | 0 | 263 |
| T11 | Limiti di velocità, pericolo e passaggi a livello | 20 | 265 | 1 | 0 | 265 |
| T12 | Distanza di sicurezza | 13 | 121 | **2** | 0 | 121 |
| T13 | Norme di circolazione e posizione sulla carreggiata | 38 | 375 | **2** | 0 | 375 |
| T14 | Esempi di precedenza agli incroci | 49 | 415 | 1 | 0 | 415 |
| T15 | Norme sul sorpasso | 10 | 156 | 1 | 0 | 156 |
| T16 | Fermata, sosta, arresto e partenza | 25 | 241 | 1 | 0 | 241 |
| T17 | Ingombro della carreggiata, veicolo fermo e autostrade | 44 | 358 | **2** | 0 | 358 |
| T18 | Uso delle luci, dispositivi acustici, spie e simboli | 22 | 176 | 1 | 0 | 176 |
| T19 | Cinture di sicurezza, seggiolini, casco e dispositivi | 13 | 138 | 1 | 0 | 138 |
| T20 | Patenti, documenti di circolazione e sanzioni | 20 | 243 | 1 | 0 | 243 |
| T21 | Prevenzione e comportamento in caso di incidente | 14 | 181 | 1 | 0 | 181 |
| T22 | Condizioni fisiche, alcool, droga e primo soccorso | 19 | 131 | **2** | 0 | 131 |
| T23 | Responsabilità civile, penale e assicurazione RCA | 13 | 107 | 1 | 0 | 107 |
| T24 | Consumi, ambiente e inquinamento | 15 | 103 | 1 | 0 | 103 |
| T25 | Elementi del veicolo, manutenzione e tenuta di strada | 31 | 359 | 1 | 0 | 359 |
| | **TOTALE** | **701** | **7.185** | **30** | **0** | **7.185** |

### 3.3 Competenze per area (estratto operativo)

Per ogni capitolo `Txx`, definire in DB:

- **Descrizione** (1–2 paragrafi)
- **Competenze** (elenco verificabile via quiz)
- **Riferimenti normativi** (CdS artt., regolamento esecuzione, decreti)
- **Sottoargomenti** = blocchi (es. `T02` → blocco `12001` “Strada deformata”, …)

**Esempio sottoalbero (T02 — estratto)**:

```
T02 Segnali di pericolo
├── 12001–12014 Curve, cunette, dossi
├── 12015–12018 Passaggi a livello
├── 12024–12027 Attraversamenti pedonali/ciclabili
├── 12046–12054 Semafori
└── … (54 blocchi totali)
```

*(Completamento automatico da parser listato in Fase 3.)*

---

## 4. Ricerca e raccolta domande

### 4.1 Inventario fonti

| Nome | URL | Proprietario | Tipo | N. stimato | Aggiornamento | Formato | Affidabilità | Estrazione | Licenza/condizioni |
|---|---|---|---:|---|---|---|---|---|
| **LISTATO 2024 TXT** | [MIT](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/LISTATO_definitivo%20%281%29.txt) | MIT | Affermazioni ufficiali | **7.185** | 07/2024 | TXT strutturato | **Alta** | Automatizzabile | Pubblicazione ministeriale; citare fonte |
| **Scheda sintesi 2024** | Allegato Circ. 19281 | MIT | Metadati capitoli | 25 capitoli | 07/2024 | PDF | **Alta** | Manuale (+ OCR) | Come sopra |
| **PDF Conseguimento A-B** | Portale Automobilista | MIT | Testo + **immagini** | ~7.020 (versione 2021, **stima secondaria**) | 09/2021+ | PDF | **Alta** | Semi-auto (pdfplumber) | Open data PA (verifica legale) |
| **Circ. 19281 PDF** | MIT | MIT | Testo integrale listato | ≈TXT | 07/2024 | PDF | **Alta** | Pesante | Come sopra |
| **NECA ListatoAB.pdf** | neca.it | Editore privato | Trascrizione | ~simile listato | dichiarato 2026 | PDF | **Media** | Solo validazione | **Copyright editore** — no import |
| **GitHub progetti open** | vari | Community | JSON derivati | variabile | variabile | JSON | **Media-Bassa** | Solo se stessa fonte MIT + licenza chiara | Verificare LICENSE |

### 4.2 Stima domande reperibili legalmente

| Scenario | Target affermazioni | Note |
|---|---:|---|
| Solo MIT TXT 2024 | **7.185** | Obiettivo primario progetto |
| MIT TXT + PDF 2021 (immagini) | 7.185 testi + ~300–400 figure uniche | Mapping per blocco/testo; gap possibili su nuove/ riscritte |
| Include contenuti NECA/commerciali | — | **Non previsto** |

### 4.3 Strategia di acquisizione

```mermaid
flowchart LR
  A[Download MIT TXT 2024] --> B[Parser blocchi V/F]
  C[Download PDF Portale immagini] --> D[Estrazione figure JPEG]
  B --> E[Normalizzazione testo]
  D --> E
  E --> F[Mapping figura_id ↔ asset]
  F --> G[Deduplica e QA]
  G --> H[(PostgreSQL)]
  I[Scheda sintesi PDF] --> J[Metadati capitoli / pesi esame]
  J --> H
```

| Attività | Automazione | Revisione umana |
|---|---|---|
| Download e hash SHA-256 sorgenti | ✅ | Verifica periodica nuovi file MIT |
| Parse TXT (blocco, V/F, figura) | ✅ | Campione 5% + test regressione |
| Trascrizione scheda sintesi | Parziale (OCR) | ✅ Obbligatoria |
| Estrazione immagini PDF | ✅ (script) | Controllo qualità visiva campione |
| Classificazione capitolo | ✅ da prefisso blocco | Validazione incrociata con scheda |
| Spiegazioni didattiche | ❌ | Opzionale post-MVP (non inventare “ufficiali”) |

### 4.4 Completezza del database (metriche)

Per ogni capitolo `Txx` e globale:

| Metrica | Formula |
|---|---|
| `official_total` | Da listato sorgente versione attiva |
| `imported` | Righe in `statements` |
| `verified` | Stato ≥ `VERIFIED` |
| `categorized` | `topic_id` valorizzato |
| `with_image` | `image_id` risolto |
| `missing` | `official_total - imported` |
| `coverage_pct` | `imported / official_total` |

**Obiettivo**: `coverage_pct = 100%` sul listato versione scelta prima del rilascio pubblico.

### 4.5 Criterio vincolante di completamento — copertura listato e limiti d’uso

Questa sezione definisce **quando** le fasi F1 (ricerca), F3 (acquisizione) e il gate verso backend/frontend sono realmente concluse.

#### 4.5.1 Cosa **non** equivale a fase completata

| Situazione | Perché è insufficiente |
|---|---|
| Trovate “molte” o “centinaia” di domande su siti web, API o app terze | Nessuna garanzia di completezza, aggiornamento o ufficialità |
| Campione percepito come “abbastanza” per una demo | Il listato applicabile contiene **migliaia** di affermazioni (es. **7.185** nel TXT MIT 2024 verificato localmente) |
| Import da database community/GitHub senza confronto con sorgente MIT | Derivato non tracciabile; rischio errori e licenze |
| Conteggio “a occhio” o percentuali non riproducibili | Non è verifica documentata |
| Solo lettura normativa senza identificazione file listato canonico | F1 non chiude il perimetro dati |

#### 4.5.2 Cosa **deve** esistere (deliverable obbligatori)

Prima di segnare **F3 completata** (e prima di **F5/F6** se il DB non è pieno), il repository deve contenere:

| Deliverable | Path suggerito | Contenuto minimo |
|---|---|---|
| **Manifest sorgenti ufficiali** | `research/SOURCES_MANIFEST.json` | URL, data download, **SHA-256**, versione listato, dimensione file |
| **Registro limiti d’uso** | `research/LEGAL_SOURCES.md` | Per ogni fonte: titolare, cosa si può/non si può fare, base giuridica o incertezza, citazione obbligatoria, restrizioni immagini |
| **Baseline ufficiale** | Derivata dal file MIT in manifest | Conteggi **per capitolo** e globali: blocchi, affermazioni V/F, riferimenti figura — generati da script, non manuali |
| **Report copertura** | `research/COVERAGE_REPORT.md` (+ JSON machine-readable) | `official_total` vs `imported` vs `verified` vs `missing` per T01–T25 e totale; `coverage_pct`; gap espliciti |
| **Report reconciliazione** | `research/RECONCILIATION.md` (se >1 versione) | Diff 2021 PDF vs 2024 TXT; decisione `in_exam_use` motivata |
| **Gate immagini** | Sezione in `COVERAGE_REPORT.md` | `figure_ref` attesi vs asset presenti; elenco ID mancanti |

Il report di copertura deve essere **riproducibile**: chiunque esegue `pnpm research:coverage` (o comando equivalente) ottiene gli stessi numeri della baseline.

#### 4.5.3 Soglie numeriche di accettazione

| Gate | Fase | Soglia | Note |
|---|---|---|---|
| G0 — Perimetro | F1 | Listato ufficiale identificato + manifest + `LEGAL_SOURCES.md` (bozza) | Normativa esame documentata **e** file listato canonico scaricato con hash |
| G1 — Acquisizione testi | F3 | `imported / official_total ≥ 99,5%` su versione target | Obiettivo operativo: **100%** |
| G2 — Verifica | F3 | Ogni affermazione importata ≥ stato `VERIFIED` contro file MIT | Match testo + V/F + `ministry_key` |
| G3 — Figure | F3 | ≥ **95%** `figure_ref` con asset **oppure** gap elencato con impatto UX | Non bloccare import testi per gap figure, ma non nascondere il gap |
| G4 — Frontend | F6 | **Solo se G1–G2** soddisfatti per versione `in_exam_use` | Vietato “MVP con 500 domande” |

Fino a G1–G2: è consentito lavoro su parser, schema DB e admin import; **non** è consentito considerare il progetto “pronto per utenti” o paragonare la copertura a siti commerciali.

#### 4.5.4 Stato attuale progetto (trasparenza al 02/12/2025)

| Elemento | Stato | Implicazione |
|---|---|---|
| File `LISTATO_definitivo_2024.txt` in `research/` | Presente; parse: **7.185** affermazioni | Baseline ufficiale disponibile |
| `SOURCES_MANIFEST.json` | **Presente** (hash SHA-256) | G0 parziale |
| `LEGAL_SOURCES.md` | **Presente** | Limiti d’uso formalizzati (revisione continua) |
| `baseline_official.json` | **Generato** (`npm run research:baseline`) | Conteggi riproducibili |
| `listato_parsed.json` + `verify_export.py` | **7.185** chiavi verificate vs TXT | Export canonico; **non** sostituisce PostgreSQL |
| `COVERAGE_REPORT.md` | **Presente** | Copertura testi **100%** su export; **F3 DB** ancora aperta |
| PDF Conseguimento A-B (figure) | **Mancante** in `research/` | Gate **G3** immagini non soddisfatto |
| Domande “trovate online” | Non usate come sorgente | Nessun avanzamento da aggregatori |

> **100% sul report** significa: tutte le affermazioni del TXT MIT sono nel export verificato. **Fase 3 completata** solo dopo import DB + report immagini, come da §4.5.3 G4.

#### 4.5.5 Modello tabella `LEGAL_SOURCES.md` (obbligatorio per ogni fonte usata)

```markdown
| ID | Fonte | URL | Titolare | Uso progetto | Consentito? | Base / riserva | Citazione UI | Note |
```

Per fonti **non** importate ma consultate (NECA, quiz commerciali): riga con **Uso = solo confronto**, **Consentito = no import**.

---

## 5. Progettazione del database

### 5.1 Scelta tecnologica

- **PostgreSQL 16+** (relazionale, JSONB dove utile, estensioni `pg_trgm` per deduplica fuzzy)
- **Prisma** (TypeScript, migrazioni, type-safety)

### 5.2 Schema ER (concettuale)

```mermaid
erDiagram
  LIST_VERSION ||--o{ TOPIC : contains
  LIST_VERSION ||--o{ QUESTION_BLOCK : contains
  TOPIC ||--o{ TOPIC : parent_of
  QUESTION_BLOCK ||--o{ STATEMENT : has
  STATEMENT }o--|| STATEMENT_IMAGE : uses
  SOURCE ||--o{ LIST_VERSION : documents
  STATEMENT ||--o{ STATEMENT_REVISION : history
  USER ||--o{ EXAM_SESSION : takes
  EXAM_SESSION ||--o{ EXAM_ANSWER : contains
  STATEMENT ||--o{ EXAM_ANSWER : answered
  USER ||--o{ USER_TOPIC_STATS : tracks
  TOPIC ||--o{ USER_TOPIC_STATS : for
```

### 5.3 Tabelle principali

#### `list_versions`

| Colonna | Tipo | Note |
|---|---|---|
| id | UUID PK | |
| code | VARCHAR | es. `MIT-2024-19281`, `PORTALE-2021-0926` |
| source_url | TEXT | |
| sha256 | CHAR(64) | Integrità |
| statement_count | INT | Atteso |
| in_exam_use | BOOLEAN | Flag operativo |
| published_at | DATE | |
| imported_at | TIMESTAMPTZ | |

#### `topics`

| Colonna | Tipo | Note |
|---|---|---|
| id | VARCHAR(3) PK | `T01`…`T25` |
| name | TEXT | |
| description | TEXT | |
| parent_id | VARCHAR(3) FK nullable | Per sottoargomenti futuri |
| sort_order | SMALLINT | |
| official_ref | TEXT | Riferimento scheda MIT |
| exam_questions_per_sheet | SMALLINT | 1 o 2 (scheda 2024) |
| metadata | JSONB | |

#### `question_blocks`

| Colonna | Tipo | Note |
|---|---|---|
| id | VARCHAR(5) PK | es. `12046` |
| topic_id | VARCHAR(3) FK | Da prefisso |
| list_version_id | UUID FK | |
| figure_ref | INT nullable | `[550]` nel TXT |
| statement_count | SMALLINT | |

#### `statements` (entità centrale)

| Colonna | Tipo | Note |
|---|---|---|
| id | UUID PK | |
| list_version_id | UUID FK | |
| block_id | VARCHAR(5) FK | |
| topic_id | VARCHAR(3) FK | |
| ministry_key | VARCHAR(16) UNIQUE | es. `12046-V03` |
| text | TEXT | |
| correct_answer | BOOLEAN | true=VERO, false=FALSO |
| image_id | UUID FK nullable | |
| explanation | TEXT nullable | Solo contenuti editoriali, non “ufficiali” |
| verification_status | ENUM | Vedi §11 |
| source_id | UUID FK | |
| created_at / updated_at | TIMESTAMPTZ | |

#### `statement_revisions`

Versionamento immutabile a ogni modifica testo/risposta.

#### `images`

| Colonna | Tipo | Note |
|---|---|---|
| id | UUID PK | |
| ministry_figure_number | INT UNIQUE | |
| storage_path | TEXT | S3/local |
| sha256 | CHAR(64) | |
| source_id | UUID FK | |
| rights_note | TEXT | |

#### `sources`

| id, name, url, kind, license, reliability_score, acquired_at |

#### `users`, `exam_sessions`, `exam_answers`, `user_topic_stats`

Standard SaaS; `exam_sessions.kind` = `TOPIC_PRACTICE` | `OFFICIAL_SIMULATION` | `WRONG_REVIEW`.

### 5.4 Indici e vincoli

- `UNIQUE (list_version_id, ministry_key)`
- `INDEX statements (topic_id, verification_status)`
- `INDEX statements USING gin (text gin_trgm_ops)` — deduplica
- FK con `ON DELETE RESTRICT` su statements verificati
- Check: `correct_answer` NOT NULL per stati ≥ `IMPORTED`

### 5.5 Gestione duplicati, versioni, obsolescenza

| Caso | Regola |
|---|---|
| Stesso testo, stessa risposta | Merge; conservare un record |
| Stesso testo, risposta opposta tra versioni | Mantenere entrambe con versioni diverse; flag `CONFLICT` |
| Listato 2024 vs 2021 | Coesistenza; `list_version_id` obbligatorio nelle query |
| Domanda obsoleta | Stato `OBSOLETE` + `obsolete_reason` (es. “esclusa post riforma CdS 2024”) |
| Aggiornamento MIT | Nuova `list_version`, job import, diff report |

### 5.6 Import / export

- **Import**: CLI `pnpm db:import --version MIT-2024-19281 --file ...`
- **Export**: JSON bundle per backup (senza dati utente) + CSV admin
- **Tracciabilità**: tabella `import_runs` (file hash, errori, durata)

---

## 6. Regole per la generazione dei quiz

### 6.1 Quiz per argomento

| Parametro | Default | Configurabile |
|---|---|---|
| Numero affermazioni | 30 | 5–100 |
| Ordine | Casuale | Fisso per ripasso |
| Feedback | A fine quiz / immediato (opz.) | Sì |
| Mostra risposta corretta | Sì | Sì |
| Spiegazione | Se presente (editoriale) | — |
| Ripetizione | Consentita | Storico tentativi salvato |

### 6.2 Simulazione esame ufficiale

**Parametri fissi (non configurabili in modalità “Ufficiale”)**:

| Parametro | Valore |
|---|---|
| Affermazioni | 30 |
| Tempo | 20:00 |
| Soglia superamento | ≤ 3 errori |
| Tipo risposta | Vero/Falso |
| Modifica risposte | Sì, fino a consegna |
| Risposte vuote | Contano come errore (allineare copy a MIT) |
| Navigazione | Libera tra domande + riepilogo |
| Consegna | Esplicita; dopo conferma nessuna modifica |

**Selezione affermazioni**:

1. **Pool**: solo `verification_status = APPROVED` e `list_version` selezionata (default: versione `in_exam_use`).
2. **Modalità Random** (default MVP): 30 estrazioni uniformi senza ripetizione nello stesso esame.
3. **Modalità Pesi Scheda 2024**: 2 estrazioni da T05, T12, T13, T17, T22 + 1 da ciascun altro capitolo; all’interno del capitolo, scelta casuale tra affermazioni eleggibili.
4. **Non replicare** l’algoritmo proprietario del software Motorizzazione se non reso pubblico.

**Calcolo risultato**:

```
errors = count(answers empty OR wrong)
passed = errors <= 3
```

---

## 7. Funzionalità della web app

### 7.1 MVP (Release 1.0)

| Area | Funzionalità |
|---|---|
| Pubblica | Homepage, registrazione, login, privacy policy |
| Utente | Dashboard, quiz per capitolo, simulazione ufficiale, esito + elenco errori, ripasso errori, statistiche base per capitolo |
| Admin | Import listato, monitoraggio copertura, cambio stato verifica, gestione versioni listato |

### 7.2 Post-MVP

| Priorità | Funzionalità |
|---|---|
| P2 | Spiegazioni editoriali, bookmark, obiettivi studio |
| P2 | Simulazione con pesi scheda 2024, export progressi |
| P3 | PWA offline, notifiche, leaderboard privata |
| P3 | API partner autoscuole |

### 7.3 Fuori scope v1

- Chat AI tutor
- Pagamenti / abbonamenti (opzionale business successivo)
- Multilingua FR/DE

---

## 8. Stack tecnologico e architettura

### 8.1 Stack proposto

| Layer | Scelta | Motivazione | Contro |
|---|---|---|---|
| Frontend | **Next.js 15** (App Router) + **React** + **TypeScript** | SSR/SEO, ecosystem, deploy semplice | Complessità framework |
| UI | **Tailwind CSS** + componenti headless (Radix) | Velocità, accessibilità | Design system da curare |
| Backend | Next.js Route Handlers / opz. modulo `packages/api` | Un repo, meno overhead MVP | Accoppiamento |
| DB | **PostgreSQL** | Relazioni, integrità, performance | Ops |
| ORM | **Prisma** | Migrazioni, DX | Query complesse occasionali |
| Auth | **Auth.js** (email magic link o credenziali) | Standard, sicuro | Config provider email |
| Storage immagini | **S3-compatible** (R2, AWS S3) | CDN, scalabilità | Costo minimo |
| Hosting | **Vercel** (FE) + **Neon/Supabase/Railway** (PG) | Time-to-market | Vendor lock-in parziale |
| Analytics | **Plausible** o self-hosted | Privacy-friendly GDPR | Meno feature di GA |

### 8.2 Diagramma architetturale (MVP)

```mermaid
flowchart TB
  subgraph client [Browser]
    UI[Next.js App]
  end
  subgraph vercel [Vercel]
  UI --> API[API Routes]
  end
  API --> PG[(PostgreSQL)]
  API --> OBJ[Object Storage immagini]
  API --> AUTH[Auth.js session]
  ADMIN[Admin Import CLI] --> PG
```

### 8.3 Principi

- Nessuna logica critica solo client-side (timer validato server-side su consegna)
- Separazione `packages/db`, `packages/listato-parser`
- Feature flag per `list_version` e modalità simulazione

---

## 9. UX/UI e design

### 9.1 Principi

- **Mobile-first**, touch-friendly (pulsanti V/F grandi come postazione MIT)
- Accessibilità **WCAG 2.1 AA** (contrasto, focus, screen reader)
- Modalità chiaro/scuro
- Minimo attrito: **1 tap** per rispondere V/F

### 9.2 Schermate principali

| Schermata | Contenuto |
|---|---|
| Home | Value prop, CTA registrazione, fonti MIT citate |
| Dashboard | Progresso per 25 capitoli, ultimo esame, CTA simulazione |
| Selezione argomento | Lista T01–T25 con % correttezza |
| Quiz live | Testo + figura, V/F, progress bar, timer se simulazione |
| Riepilogo | Griglia 30 risposte, modifica, consegna |
| Risultato | Superato/non, errori, link ripasso |
| Ripasso errori | Coda da `exam_answers` errate |
| Admin | Copertura DB, import, coda verifica |

### 9.3 Flusso simulazione

```mermaid
sequenceDiagram
  participant U as Utente
  participant A as App
  participant S as Server
  U->>A: Avvia simulazione ufficiale
  A->>S: POST /exams (create session)
  S-->>A: 30 statement IDs + started_at
  loop 20 minuti
    U->>A: Risponde V/F
    A->>A: Stato locale
  end
  U->>A: Consegna
  A->>S: POST /exams/:id/submit
  S-->>A: Risultato + correzioni
```

---

## 10. Roadmap completa del progetto

### 10.1 Panoramica fasi

| Fase | Nome | Settimane (stima) | Priorità | Bloccante |
|---|---|---:|---|---|
| 1 | Ricerca normativa | 1–2 | P0 | Sì |
| 2 | Mappatura argomenti | 1 | P0 | Sì |
| 3 | Acquisizione domande | 4–6 | P0 | Sì |
| 4 | Database | 2–3 | P0 | Sì |
| 5 | Backend | 3–4 | P0 | Sì |
| 6 | Frontend MVP | 4–6 | P1 | Dipende da 4–5 |
| 7 | Testing | 2–3 | P0 | Sì per launch |
| 8 | Lancio | 1 | P0 | — |

**Percorso critico**: F1 → F3 (parser + immagini) → F4 → F5 → F7 → F8.

### 10.2 Dettaglio per fase

#### Fase 1 — Ricerca normativa

| Campo | Contenuto |
|---|---|
| **Obiettivo** | Quadro regole esame e fonti verificabili |
| **Attività** | Monitoraggio MIT/Portale; scheda adempimenti legali; definizione versioni listato |
| **Deliverable** | Scheda normativa (questo capitolo), registro fonti |
| **Dipendenze** | Nessuna |
| **Criteri completamento** | Parametri 30/20/3 documentati con link; **listato ufficiale in scope identificato e scaricato**; bozza `LEGAL_SOURCES.md`; **G0** (§4.5). **Non** basta aver scoperto quiz parziali sul web |
| **Stima** | 1–2 settimane |
| **Rischi** | Nuovo provvedimento messa in esercizio listato 2024 |
| **Competenze** | Legal research, PM |

#### Fase 2 — Mappatura argomenti

| Campo | Contenuto |
|---|---|
| **Obiettivo** | Tassonomia T01–T25 in DB seed |
| **Attività** | Trascrizione scheda sintesi; mapping blocchi; competenze |
| **Deliverable** | `topics.seed.json`, documentazione albero |
| **Dipendenze** | F1 |
| **Criteri completamento** | 25 capitoli con metadati e pesi esame |
| **Stima** | 1 settimana |
| **Rischi** | PDF scheda solo immagine |
| **Competenze** | Data modeling |

#### Fase 3 — Ricerca e acquisizione domande

| Campo | Contenuto |
|---|---|
| **Obiettivo** | 7.185 affermazioni + immagini mappate |
| **Attività** | Parser TXT; estrazione PDF; QA; deduplica; report copertura |
| **Deliverable** | `SOURCES_MANIFEST.json`, `LEGAL_SOURCES.md`, `COVERAGE_REPORT.md` (+ JSON), dataset in DB, reconciliazione versioni se applicabile |
| **Dipendenze** | F2 |
| **Criteri completamento** | **G1–G3** (§4.5): copertura documentata ≥ 99,5% (target 100%) vs baseline MIT; ogni fonte con limiti d’uso registrati; 0 conflitti V/F irrisolti; report riproducibile da script |
| **Stima** | 4–6 settimane |
| **Rischi** | Figure mancanti nel TXT 2024 |
| **Competenze** | Python/TS, data engineering |

#### Fase 4 — Database

| Campo | Contenuto |
|---|---|
| **Obiettivo** | Schema PostgreSQL production-ready |
| **Attività** | Prisma schema, migrazioni, import pipeline, indici |
| **Deliverable** | DB popolato, documentazione schema |
| **Dipendenze** | F3 |
| **Criteri completamento** | Import ripetibile; test integrità |
| **Stima** | 2–3 settimane |
| **Competenze** | Backend, DBA |

#### Fase 5 — Backend

| Campo | Contenuto |
|---|---|
| **Obiettivo** | API quiz, esami, statistiche, admin |
| **Deliverable** | OpenAPI o doc rotte, test integrazione |
| **Dipendenze** | F4 |
| **Criteri completamento** | Simulazione end-to-end via API |
| **Stima** | 3–4 settimane |
| **Competenze** | TypeScript, security |

#### Fase 6 — Frontend MVP

| Campo | Contenuto |
|---|---|
| **Obiettivo** | UI utilizzabile su mobile |
| **Deliverable** | Deploy preview + produzione |
| **Dipendenze** | F5 |
| **Criteri completamento** | Flussi MVP §7.1 completi |
| **Stima** | 4–6 settimane |
| **Competenze** | React, UX |

#### Fase 7 — Testing

| Campo | Contenuto |
|---|---|
| **Obiettivo** | Qualità e conformità |
| **Attività** | Test funzionali, normativi, performance, sicurezza, responsive |
| **Deliverable** | Report test, checklist sign-off |
| **Stima** | 2–3 settimane |

#### Fase 8 — Lancio

| Obiettivo | Go-live, monitoraggio, hotfix |
| Stima | 1 settimana |

### 10.3 Milestone

| Data target (relativa) | Milestone |
|---|---|
| Settimana 2 | M1 — Ricerca normativa approvata |
| Settimana 3 | M2 — Tassonomia 25 capitoli in DB |
| Settimana 8 | M3 — **`COVERAGE_REPORT.md` approvato** (≥ 99,5% vs listato MIT; G1–G2) |
| Settimana 11 | M4 — API esami complete |
| Settimana 17 | M5 — **MVP beta privata** |
| Settimana 20 | M6 — **Launch pubblico** |

### 10.4 Roadmap settimanale (prime 12 settimane)

| Sett. | Focus | Output |
|---:|---|---|
| 1 | Normativa + setup repo + download sorgenti MIT | Hash file, scheda fonti |
| 2 | Trascrizione scheda sintesi + seed topics | `topics.seed.json` |
| 3 | Parser TXT v1 + test su 100 blocchi | Package `listato-parser` |
| 4 | Parser completo + import DB | 7.185 righe raw |
| 5 | Estrazione immagini PDF Portale | Storage + mapping |
| 6 | QA deduplica + conflitti versioni | Report qualità |
| 7 | Prisma schema finale + migrazioni | DB production schema |
| 8 | Pipeline import idempotente + admin copertura | CLI import |
| 9 | API auth + quiz argomento | Endpoint funzionanti |
| 10 | API simulazione + submit | Timer + scoring |
| 11 | UI quiz + simulazione (wire funzionale) | Prototype interno |
| 12 | Statistiche + ripasso errori | Dashboard v1 |

### 10.5 Dipendenze (diagramma)

```mermaid
flowchart TD
  F1[Fase 1 Normativa] --> F2[Fase 2 Argomenti]
  F2 --> F3[Fase 3 Acquisizione]
  F3 --> F4[Fase 4 Database]
  F4 --> F5[Fase 5 Backend]
  F5 --> F6[Fase 6 Frontend]
  F5 --> F7[Fase 7 Testing]
  F6 --> F7
  F7 --> F8[Fase 8 Lancio]
```

---

## 11. Controllo qualità del database

### 11.1 Stati affermazione (`verification_status`)

| Stato | Significato |
|---|---|
| `TO_ACQUIRE` | Mancante nel DB |
| `IMPORTED` | Importata, non revisionata |
| `TO_VERIFY` | In coda revisione |
| `VERIFIED` | Confronto OK con sorgente |
| `APPROVED` | Eleggibile per esami utente |
| `OBSOLETE` | Non più in uso |
| `NEEDS_UPDATE` | Normativa cambiata; attende nuova versione |
| `CONFLICT` | Testo/risposta inconsistente tra fonti |

### 11.2 Controlli automatici

- Hash file sorgente prima di ogni import
- Confronto carattere-per-carattere testo sorgente vs DB (campione 100% su import iniziale)
- Validazione pattern `Vnn`/`Fnn` per blocco
- Verifica `topic_id` coerente con prefisso blocco
- Immagine: esistenza file se `figure_ref` presente

### 11.3 Controlli manuali

- Revisione capitoli ad alta figurabilità (T02–T10, T14)
- Spot-check risposte contro Codice della Strada post-riforma 2024
- Segnalazioni utenti → ticket admin

### 11.4 Aggiornamento normativo

1. Monitor RSS/pagina [normativa MIT](https://www.mit.gov.it/normativa) (keyword: listato, patente, 19281).
2. Nuovo file → nuova `list_version`, import differenziale.
3. Comunicazione in app (“Listato aggiornato al …”).

---

## 12. Sicurezza, privacy e conformità

### 12.1 GDPR

| Tema | Implementazione |
|---|---|
| Base giuridica | Contratto (art. 6.1.b) + legittimo interesse statistiche aggregate |
| Dati trattati | Email, password hash, progressi quiz, IP log limitato |
| Minimizzazione | Niente dati patente/salute |
| Diritti interessato | Export, cancellazione account self-service |
| DPA | Con hosting provider (Vercel, Neon, …) |
| Cookie | Solo tecnici + analytics consensuale |

### 12.2 Sicurezza applicativa

- HTTPS ovunque; HSTS
- Rate limiting su auth e API esami
- RBAC: `USER`, `ADMIN`
- Prepared statements (Prisma)
- Backup PG giornalieri; retention 30 gg
- Logging strutturato senza PII in chiaro
- Protezione CSRF (session cookie SameSite)
- Dipendenze: Dependabot / audit npm

### 12.3 Pubblicazione servizio

- Privacy policy e Termini di utilizzo
- Disclaimer: “Non affiliato al MIT”; citazione fonti quiz
- Registro trattamenti (se titolare UE)

---

## 13. Costi e risorse

### 13.1 Scenari (indicativi, EUR)

| Voce | Scenario A — Solo + AI | Scenario B — Team piccolo (3) | Scenario C — Professionale |
|---|---:|---:|---:|
| Ricerca/acquisizione dati | 0–500 | 3.000–6.000 | 8.000–15.000 |
| Sviluppo backend | 0 (tempo proprio) | 12.000–20.000 | 35.000–55.000 |
| Sviluppo frontend | 0 | 10.000–18.000 | 30.000–50.000 |
| Infrastruttura annua | 120–400 | 400–1.200 | 2.000–6.000 |
| Dominio + email transazionale | 50–150 | 150–300 | 500–1.000 |
| Legale (privacy) | 0–800 | 1.500–3.000 | 5.000–10.000 |
| **Totale iniziale (ordine di grandezza)** | **< 2.000** | **25.000–45.000** | **80.000–140.000** |
| **Ricorrente annuo** | **150–600** | **1.500–4.000** | **5.000–15.000** |

*Scenari A assume lavoro proprio non monetizzato; costi principalmente hosting e eventuale consulenza legale.*

---

## 14. Rischi e criticità

| Rischio | Prob. | Impatto | Criticità | Mitigazione | Piano B |
|---|---|---|---|---|---|
| Listato 2024 non in esercizio | Media | Media | Media | Supporto multi-versione + flag | Usare PDF Portale in produzione |
| Figure mancanti TXT 2024 | Alta | Alta | **Alta** | Mapping da PDF 2021 + segnaposto | Release con testo-only su gap |
| Restrizioni copyright | Bassa | Alta | Media | Solo fonti MIT + parere legale | Solo link a Portale |
| DB incompleto | Media | **Alta** | **Alta** | Metriche copertura; no launch < 99% | Beta chiusa |
| Domande obsolete post CdS 2024 | Media | Media | Media | Monitoraggio normativo | Stato `NEEDS_UPDATE` |
| Algoritmo esame non replicabile | Alta | Bassa | Bassa | Etichettare “simulazione condizioni” | Random uniforme |
| Errori classificazione | Media | Media | Media | Test automatici prefisso blocco | Revisione admin |
| Performance con immagini | Bassa | Media | Bassa | CDN, lazy load | — |
| Costi cloud imprevisti | Bassa | Media | Bassa | Limiti quota, caching | Static export figure |

---

## 15. Deliverable finali (checklist documento)

| # | Deliverable | Sezione |
|---:|---|---|
| 1 | Executive Summary | Inizio |
| 2 | Visione e obiettivi | §1 |
| 3 | Analisi normativa | §2 |
| 4 | Elenco argomenti ufficiali | §3 |
| 5 | Alberatura gerarchica | §3.3 |
| 6 | Analisi fonti online | §4.1 |
| 7 | Strategia acquisizione | §4.3 |
| 8 | Stima domande reperibili | §4.2 |
| 9 | Piano copertura 100% | §4.4 |
| 10 | Progettazione database | §5 |
| 11 | Schema ER | §5.2 |
| 12 | Modello dati | §5.3 |
| 13 | Specifiche quiz argomento | §6.1 |
| 14 | Specifiche simulazione | §6.2 |
| 15 | Architettura tecnica | §8 |
| 16 | Specifiche funzionali | §7 |
| 17 | Specifiche UX/UI | §9 |
| 18 | Roadmap dettagliata | §10 |
| 19 | Timeline settimanale | §10.4 |
| 20 | Milestone e dipendenze | §10.3, §10.5 |
| 21 | Piano testing | §16 (sotto) |
| 22 | Quality assurance | §11 |
| 23 | Sicurezza e GDPR | §12 |
| 24 | Stima costi | §13 |
| 25 | Analisi rischi | §14 |
| 26 | MVP | §17 (sotto) |
| 27 | Definition of Done | §18 (sotto) |
| 28 | Checklist operativa avvio sviluppo | §19 (sotto) |

---

## 16. Piano di testing

| Tipo | Ambito | Criterio |
|---|---|---|
| Unit | Parser listato, scoring esame | 100% match golden files |
| Integrazione | API esami, import DB | Tutti i flussi critici verdi |
| Dati | 7.185 affermazioni vs TXT MIT | checksum + spot 500 random |
| Normativo | Parametri 30/20/3 | Review checklist |
| Performance | 100 utenti concorrenti simulazione | p95 < 500 ms API |
| Responsive | iOS Safari, Chrome Android | Nessun blocco su quiz |
| Sicurezza | OWASP top 10 baseline | Nessun issue alto |
| Accessibilità | axe-core | 0 violationi critiche |

---

## 17. Definizione MVP

**MVP** = piattaforma web con:

1. Registrazione/login.
2. Database **≥ 99,5%** affermazioni listato MIT versione selezionata, stato `APPROVED`.
3. Quiz per **25 capitoli**.
4. **Simulazione ufficiale**: 30 domande, 20 min, max 3 errori, consegna e risultato.
5. Ripasso errori dall’ultimo esame.
6. Statistiche per capitolo (% correttezza, tentativi).
7. Admin: import, copertura, stati verifica.
8. Privacy policy e attribuzione MIT.

**Escluso MVP**: spiegazioni AI, pagamenti, app native, FR/DE.

---

## 18. Definition of Done (progetto)

- [ ] `SOURCES_MANIFEST.json` + `LEGAL_SOURCES.md` aggiornati e allineati alle fonti effettivamente usate
- [ ] `COVERAGE_REPORT.md` riproducibile; nessun “completamento” basato su sottoinsiemi web non confrontati col MIT
- [ ] Copertura affermazioni ≥ 99,5% su versione `in_exam_use` (documentata in report, non stimata)
- [ ] ≥ 95% figure referenziate servite (o placeholder documentato)
- [ ] Tutti i test §16 passano in CI
- [ ] Documentazione deploy e runbook import
- [ ] Monitoraggio uptime e backup verificato
- [ ] Legal: privacy + terms pubblicati
- [ ] Nessun segreto in repository; `.env` escluso

---

## 19. Checklist operativa per iniziare lo sviluppo

- [ ] Leggere e applicare **§4.5** (nessuna fase dati “fatta” senza report copertura)
- [ ] Creare `research/LEGAL_SOURCES.md` (anche vuoto con MIT come prima riga)
- [ ] Clonare repository; creare `packages/listato-parser`
- [ ] Salvare in `research/` sorgenti MIT con SHA-256 in `SOURCES_MANIFEST.json` (file già in workspace: `LISTATO_definitivo_2024.txt`, `scheda_sintesi_19281.pdf`)
- [ ] Trascrivere manualmente tabella 25 capitoli dalla scheda PDF
- [ ] Implementare parser TXT → JSON normalizzato
- [ ] Definire Prisma schema e migrazione iniziale
- [ ] Script import idempotente + report copertura
- [ ] Scaricare PDF Conseguimento A-B da Portale; pipeline figure
- [ ] Setup PostgreSQL locale (Docker) e CI
- [ ] Decidere versione listato `in_exam_use` per simulazioni (documentare)

---

## PRIME 10 ATTIVITÀ DA ESEGUIRE

1. **Redigere `research/LEGAL_SOURCES.md`**: MIT (listato + circolari), Portale, eventuali terze parti solo come “confronto — no import”, con limitazioni esplicite.
2. **Generare `research/SOURCES_MANIFEST.json`**: SHA-256, URL, data, per `LISTATO_definitivo_2024.txt`, scheda sintesi, PDF Portale quando scaricato.
3. **Script `research:baseline`**: conteggi ufficiali per T01–T25 da file MIT (target atteso: **7.185** affermazioni, **701** blocchi) → output JSON baseline.
4. **Implementare parser** listato TXT 2024 + test golden; **vietato** usare campioni web come sorgente primaria.
5. **Import completo in DB** + generazione automatica **`research/COVERAGE_REPORT.md`** (`missing` per capitolo deve tendere a **0**).
6. **Trascrivere scheda sintesi 2024** in `research/scheda_sintesi_transcribed.md` (pesi esame 1/2 per capitolo).
7. **PDF Conseguimento A-B** (Portale): estrazione figure; aggiornare report copertura sezione immagini (G3).
8. **Policy versioni** in `docs/list-version-policy.md` (`in_exam_use` 2021 vs 2024, motivata).
9. **Pipeline QA** verifica `VERIFIED` su 100% affermazioni vs file MIT del manifest.
10. **Backend/API e UI** solo dopo **G1–G2** soddisfatti (§4.5) — non dopo un campione di centinaia di domande trovate online.

---

## Appendice A — Riferimenti rapidi esame (scheda da tenere in prodotto)

```
Patente B — Esame teoria (dal 20/12/2021)
• 30 affermazioni Vero/Falso
• 20 minuti
• Massimo 3 errori per superare
• Estrazione casuale dal database ministeriale
• Fonti: DM 27/10/2021; MIT Portale dell'Automobilista
```

---

## Appendice B — File di ricerca locale (workspace)

| File | Descrizione |
|---|---|
| `research/LISTATO_definitivo_2024.txt` | Copia locale listato MIT (Circ. 19281) |
| `research/scheda_sintesi_19281.pdf` | Scheda sintesi 25 capitoli (da trascrivere) |

---

*Documento redatto con priorità a fonti istituzionali. Ogni stima non verificata direttamente sul testo MIT è marcata nel corpo del documento. Aggiornare questo piano a ogni nuova circolare su listato o modalità d’esame.*