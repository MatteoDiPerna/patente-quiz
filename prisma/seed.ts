import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const TOPIC_NAMES: Record<string, string> = {
  "01": "Definizioni stradali e di traffico",
  "02": "Segnali di pericolo",
  "03": "Segnali di divieto",
  "04": "Segnali di obbligo",
  "05": "Segnali di precedenza",
  "06": "Segnaletica orizzontale e segni sugli ostacoli",
  "07": "Semafori e segnalazioni degli agenti del traffico",
  "08": "Segnali di indicazione",
  "09": "Segnali complementari, temporanei e di cantiere",
  "10": "Pannelli integrativi dei segnali",
  "11": "Limiti di velocità, pericolo e passaggi a livello",
  "12": "Distanza di sicurezza",
  "13": "Norme di circolazione e posizione sulla carreggiata",
  "14": "Esempi di precedenza agli incroci",
  "15": "Norme sul sorpasso",
  "16": "Fermata, sosta, arresto e partenza",
  "17": "Ingombro della carreggiata, veicolo fermo e autostrade",
  "18": "Uso delle luci, dispositivi acustici, spie e simboli",
  "19": "Cinture di sicurezza, seggiolini, casco e dispositivi",
  "20": "Patenti, documenti di circolazione e sanzioni",
  "21": "Prevenzione e comportamento in caso di incidente",
  "22": "Condizioni fisiche, alcool, droga e primo soccorso",
  "23": "Responsabilità civile, penale e assicurazione RCA",
  "24": "Consumi, ambiente e inquinamento",
  "25": "Elementi del veicolo, manutenzione e tenuta di strada",
};

const EXAM_WEIGHT_2 = new Set(["T05", "T12", "T13", "T17", "T22"]);

async function main() {
  const root = join(process.cwd());
  const exportPath = join(root, "research", "listato_parsed.json");
  const manifestPath = join(root, "research", "SOURCES_MANIFEST.json");
  const figureMapPath = join(root, "research", "figure_ref_map.json");

  if (!existsSync(exportPath)) {
    throw new Error("Run npm run research:export first");
  }

  const data = JSON.parse(readFileSync(exportPath, "utf-8")) as {
    list_version: string;
    statements: Array<{
      ministry_key: string;
      block_id: string;
      topic_id: string;
      text: string;
      correct: boolean;
      figure_ref: number | null;
    }>;
  };

  let sha: string | null = null;
  let url: string | null = null;
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
    for (const art of manifest.artifacts ?? []) {
      if (art.filename === "LISTATO_definitivo_2024.txt") {
        sha = art.sha256;
        url = art.url;
      }
    }
  }

  let figureMap: Record<string, string> = {};
  if (existsSync(figureMapPath)) {
    figureMap = JSON.parse(readFileSync(figureMapPath, "utf-8")).mapping ?? {};
  }

  const listVersion = await prisma.listVersion.upsert({
    where: { code: data.list_version || "MIT-2024-19281" },
    create: {
      code: data.list_version || "MIT-2024-19281",
      sourceUrl: url,
      sourceSha256: sha,
      statementCount: data.statements.length,
      inExamUse: true,
    },
    update: {
      sourceSha256: sha,
      statementCount: data.statements.length,
      inExamUse: true,
    },
  });

  for (const [tp, name] of Object.entries(TOPIC_NAMES).sort()) {
    const id = `T${tp}`;
    await prisma.topic.upsert({
      where: { id },
      create: {
        id,
        name,
        sortOrder: Number(tp),
        examQuestionsPerSheet: EXAM_WEIGHT_2.has(id) ? 2 : 1,
      },
      update: { name, examQuestionsPerSheet: EXAM_WEIGHT_2.has(id) ? 2 : 1 },
    });
  }

  await prisma.statement.deleteMany({ where: { listVersionId: listVersion.id } });

  const batch = 500;
  for (let i = 0; i < data.statements.length; i += batch) {
    const chunk = data.statements.slice(i, i + batch);
    await prisma.statement.createMany({
      data: chunk.map((s) => ({
        listVersionId: listVersion.id,
        topicId: s.topic_id,
        blockId: s.block_id,
        ministryKey: s.ministry_key,
        text: s.text,
        correctAnswer: s.correct,
        figureRef: s.figure_ref,
        imagePath: s.figure_ref ? figureMap[String(s.figure_ref)] ?? null : null,
        verificationStatus: "APPROVED",
      })),
    });
  }

  const adminHash = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@patente-quiz.local" },
    create: {
      email: "admin@patente-quiz.local",
      passwordHash: adminHash,
      name: "Admin",
      role: "ADMIN",
    },
    update: {},
  });

  const deaHash = await bcrypt.hash("dea-quiz", 10);
  await prisma.user.upsert({
    where: { email: "dea@patente-quiz.local" },
    create: {
      email: "dea@patente-quiz.local",
      passwordHash: deaHash,
      name: "Dea",
      role: "USER",
    },
    update: { name: "Dea", passwordHash: deaHash },
  });

  console.log(`Seeded ${data.statements.length} statements, list ${listVersion.code}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });