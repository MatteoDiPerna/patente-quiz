import { ExamKind, Prisma } from "@prisma/client";
import { prisma } from "./prisma";

const WEIGHTED_TOPICS_2 = ["T05", "T12", "T13", "T17", "T22"];
const OFFICIAL_COUNT = 30;
const OFFICIAL_SECONDS = 20 * 60;
const OFFICIAL_MAX_ERRORS = 3;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function getActiveListVersionId() {
  const lv = await prisma.listVersion.findFirst({
    where: { inExamUse: true },
    orderBy: { importedAt: "desc" },
  });
  if (!lv) throw new Error("Nessun listato attivo");
  return lv.id;
}

async function pickRandomStatements(
  listVersionId: string,
  count: number,
  topicId?: string,
  excludeIds: string[] = []
) {
  const where: Prisma.StatementWhereInput = {
    listVersionId,
    verificationStatus: "APPROVED",
    id: excludeIds.length ? { notIn: excludeIds } : undefined,
    topicId: topicId ?? undefined,
  };
  const pool = await prisma.statement.findMany({
    where,
    select: { id: true },
  });
  const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
  return picked.map((p) => p.id);
}

async function pickWeightedOfficialSheet(listVersionId: string) {
  const ids: string[] = [];
  for (let t = 1; t <= 25; t++) {
    const topicId = `T${String(t).padStart(2, "0")}`;
    const n = WEIGHTED_TOPICS_2.includes(topicId) ? 2 : 1;
    const picked = await pickRandomStatements(listVersionId, n, topicId, ids);
    ids.push(...picked);
  }
  return shuffle(ids).slice(0, OFFICIAL_COUNT);
}

export async function createExam(
  userId: string,
  kind: ExamKind,
  opts?: { topicId?: string; questionCount?: number }
) {
  const listVersionId = await getActiveListVersionId();
  let statementIds: string[] = [];
  let questionCount = opts?.questionCount ?? 30;
  let durationLimitSec = OFFICIAL_SECONDS;
  let maxErrors = OFFICIAL_MAX_ERRORS;

  if (kind === "TOPIC_PRACTICE") {
    if (!opts?.topicId) throw new Error("topicId richiesto");
    questionCount = Math.min(Math.max(opts.questionCount ?? 30, 5), 100);
    durationLimitSec = 0;
    maxErrors = questionCount;
    statementIds = await pickRandomStatements(listVersionId, questionCount, opts.topicId);
  } else if (kind === "OFFICIAL_WEIGHTED_2024") {
    statementIds = await pickWeightedOfficialSheet(listVersionId);
    questionCount = statementIds.length;
  } else if (kind === "OFFICIAL_SIMULATION") {
    statementIds = await pickRandomStatements(listVersionId, OFFICIAL_COUNT);
    questionCount = statementIds.length;
  } else if (kind === "WRONG_REVIEW") {
    const wrong = await prisma.examAnswer.findMany({
      where: {
        isCorrect: false,
        exam: { userId, status: "SUBMITTED" },
      },
      orderBy: { exam: { submittedAt: "desc" } },
      take: 200,
      select: { statementId: true },
    });
    const unique = [...new Set(wrong.map((w) => w.statementId))];
    questionCount = Math.min(opts?.questionCount ?? 30, unique.length) || 30;
    durationLimitSec = 0;
    maxErrors = questionCount;
    statementIds = shuffle(unique).slice(0, questionCount);
    if (!statementIds.length) {
      statementIds = await pickRandomStatements(listVersionId, 30);
    }
  }

  const exam = await prisma.examSession.create({
    data: {
      userId,
      kind,
      listVersionId,
      topicId: opts?.topicId,
      questionCount,
      durationLimitSec,
      maxErrors,
      answers: {
        create: statementIds.map((statementId, position) => ({
          statementId,
          position,
        })),
      },
    },
    include: {
      answers: {
        orderBy: { position: "asc" },
        include: {
          statement: {
            select: {
              id: true,
              text: true,
              figureRef: true,
              imagePath: true,
              topicId: true,
            },
          },
        },
      },
    },
  });

  return exam;
}

export async function submitExam(examId: string, userId: string, answers: Record<number, boolean | null>) {
  const exam = await prisma.examSession.findFirst({
    where: { id: examId, userId },
    include: { answers: { include: { statement: true } } },
  });
  if (!exam || exam.status !== "IN_PROGRESS") throw new Error("Esame non valido");

  if (exam.durationLimitSec > 0) {
    const elapsed = (Date.now() - exam.startedAt.getTime()) / 1000;
    if (elapsed > exam.durationLimitSec + 30) {
      await prisma.examSession.update({
        where: { id: examId },
        data: { status: "EXPIRED", submittedAt: new Date() },
      });
      throw new Error("Tempo scaduto");
    }
  }

  let errors = 0;
  for (const a of exam.answers) {
    const ua = answers[a.position] ?? null;
    const isCorrect = ua === null ? false : ua === a.statement.correctAnswer;
    if (!isCorrect) errors++;
    await prisma.examAnswer.update({
      where: { id: a.id },
      data: { userAnswer: ua, isCorrect },
    });

    const topicId = a.statement.topicId;
    await prisma.userTopicStat.upsert({
      where: { userId_topicId: { userId, topicId } },
      create: {
        userId,
        topicId,
        totalAnswers: 1,
        correctAnswers: isCorrect ? 1 : 0,
      },
      update: {
        totalAnswers: { increment: 1 },
        correctAnswers: { increment: isCorrect ? 1 : 0 },
      },
    });
  }

  const passed =
    exam.kind === "TOPIC_PRACTICE" || exam.kind === "WRONG_REVIEW"
      ? errors < exam.questionCount
      : errors <= exam.maxErrors;

  await prisma.examSession.update({
    where: { id: examId },
    data: { status: "SUBMITTED", submittedAt: new Date(), errorCount: errors, passed },
  });

  return prisma.examSession.findUnique({
    where: { id: examId },
    include: {
      answers: {
        orderBy: { position: "asc" },
        include: {
          statement: {
            select: {
              id: true,
              text: true,
              correctAnswer: true,
              figureRef: true,
              imagePath: true,
              topicId: true,
            },
          },
        },
      },
    },
  });
}