# PDF Conseguimento A-B (figure)

**Obiettivo:** `research/210926_Conseguimento_A-B_italiano.pdf` (o nome equivalente dal Portale).

## Procedura manuale (link dinamici)

1. Apri [QUIZ AM/A/B sul Portale](https://www.ilportaledellautomobilista.it/web/portale-automobilista/-/quiz-per-le-patenti-am-a-b-superiori-e-cqc).
2. Sezione **Patenti AB** → **(italiano)** — **non** «Revisione AB».
3. Salva il PDF in `research/`.
4. Aggiorna manifest:
   ```powershell
   python tools/research/refresh_manifest.py
   ```

## Automazione (dopo avere URL diretto)

Quando l’URL `downloadallegato` è noto, aggiungerlo a `SOURCES_MANIFEST.json` e:

```powershell
Invoke-WebRequest -Uri "<URL>" -OutFile "research/210926_Conseguimento_A-B_italiano.pdf"
python tools/research/extract_figures_pdf.py
```

**Stato:** scaricato in `research/210926_Conseguimento_A-B_italiano.pdf` (URL Liferay da HTML pagina quiz). Estrazione: `npm run figures:extract`.