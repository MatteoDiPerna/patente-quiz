import { emDash } from "./common";

export const adminStrings = {
  loading: "Caricamento…",
  forbidden: "Accesso riservato agli admin.",
  title: "Admin",
  coverageTitle: "Copertura database",
  activeList: "Listato attivo:",
  statementsInDb: "Affermazioni in DB:",
  mappedFigures: "Con figura mappata:",
  researchReport: "Report ricerca:",
  versionsTitle: "Versioni listato",
  versionLine: (code: string, count: number, inExam: boolean) =>
    `${code} — ${count} affermazioni${inExam ? " (in esame)" : ""}`,
  setInExamUse: "Imposta in uso",
  reimportHint: "Re-import:",
  reimportCommand:
    "npm run research:all && npm run figures:map && npm run figures:baseline && npm run setup:db",
  missingValue: emDash,
} as const;