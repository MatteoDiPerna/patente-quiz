import { emDash } from "./common";

export const dashboardStrings = {
  loading: "Caricamento…",
  title: "Dashboard",
  studyByTopic: "Studia per argomento",
  statementsLabel: "affermazioni",
  correctPctSuffix: "corrette",
  practiceLink: "Allenati",
  simulationCard: "Simulazione ufficiale (30 / 20 min)",
  reviewCard: "Ripasso errori",
  listatoLine(listVersion: string | undefined, total: number) {
    return `Listato: ${listVersion ?? emDash} · ${total} affermazioni`;
  },
  topicStats(statementCount: number, correctPct: number | null) {
    const base = `${statementCount} affermazioni`;
    return correctPct !== null ? `${base} · ${correctPct}% corrette` : base;
  },
} as const;