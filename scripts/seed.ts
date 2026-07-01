import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL missing. Create .env from .env.example and add your PostgreSQL connection string.");
  process.exit(1);
}

async function main() {
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "change-me";

  await db.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Admin",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
    },
  });

  const templates = [
    {
      channel: "WhatsApp",
      productInterest: "PAVING_STONE" as const,
      title: "Paving stone opener",
      body: "Hello {name}, we supply premium paving stones, cobblestones and outdoor floor stones for homes, gardens, villas and commercial projects. Are you currently looking for stone work for any project?",
    },
    {
      channel: "Email",
      productInterest: "COMMERCIAL_PROJECT" as const,
      title: "Commercial quotation follow-up",
      body: "Hello {name}, sharing details for outdoor stone supply for your upcoming project. We can support paving, cobblestone, parking floor and landscape stone requirements after reviewing site size and timeline.",
    },
  ];

  for (const template of templates) {
    const exists = await db.outreachTemplate.findFirst({
      where: { channel: template.channel, title: template.title },
    });
    if (!exists) {
      await db.outreachTemplate.create({ data: template });
    }
  }

  await db.$disconnect();
  console.log(`Seeded admin user: ${email}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
