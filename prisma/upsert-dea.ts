/**
 * Crea/aggiorna solo l'utente Dea (senza re-import listato).
 * Uso: npx tsx prisma/upsert-dea.ts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("dea-quiz", 10);
  await prisma.user.upsert({
    where: { email: "dea@patente-quiz.local" },
    create: {
      email: "dea@patente-quiz.local",
      passwordHash,
      name: "Dea",
      role: "USER",
    },
    update: { name: "Dea", passwordHash },
  });
  console.log("Utente Dea pronto: dea@patente-quiz.local (ruolo USER)");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });