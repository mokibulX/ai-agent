import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";

export async function seedDatabase() {
  const db = getDb();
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
    await db.outreachTemplate.create({ data: template });
  }
}
