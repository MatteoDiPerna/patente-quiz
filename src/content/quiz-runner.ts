export const quizRunnerStrings = {
  questionProgress: (current: number, total: number) => `Domanda ${current} / ${total}`,
  figureAlt: (ref: number) => `Figura ${ref}`,
  figureAltGeneric: "Figura quiz",
  figurePlaceholder: (ref: number) => `Figura ministeriale ${ref} — immagine in aggiornamento`,
  back: "Indietro",
  next: "Avanti",
  submitting: "Consegna…",
  submit: "Consegna esame",
} as const;