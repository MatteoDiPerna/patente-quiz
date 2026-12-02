import { emDash, trueFalse } from "./common";

export const examResultStrings = {
  loading: "Caricamento risultato…",
  passed: "Superato",
  failed: "Non superato",
  errorsLine: (errors: number | null, total: number, maxErrors?: number, isOfficial?: boolean) => {
    const base = `Errori: ${errors}/${total}`;
    return isOfficial ? `${base} (soglia: ${maxErrors})` : base;
  },
  wrongAnswersTitle: "Risposte errate",
  yourAnswer: (userAnswer: boolean | null) =>
    userAnswer === null ? emDash : userAnswer ? trueFalse.vero : trueFalse.falso,
  yourAnswerLabel: "Tua:",
  correctLabel: "Corretta:",
  correctAnswer: (correct: boolean) => (correct ? trueFalse.vero : trueFalse.falso),
  backDashboard: "← Torna alla dashboard",
} as const;