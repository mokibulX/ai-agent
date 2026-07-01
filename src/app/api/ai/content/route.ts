import { NextResponse } from "next/server";
import { z } from "zod";
import { ProductInterest } from "@/generated/prisma/enums";
import { generateContent } from "@/lib/ai";
import { getDb, hasDatabase } from "@/lib/db";

const schema = z.object({
  channel: z.string().min(1),
  productInterest: z.enum(ProductInterest),
  city: z.string().min(1),
  tone: z.string().default("professional"),
});

export async function POST(request: Request) {
  const body = schema.parse(await request.json());
  const content = await generateContent(body);

  if (hasDatabase()) {
    const db = getDb();
    await db.contentDraft.create({
      data: {
        channel: body.channel,
        productInterest: body.productInterest,
        prompt: `${body.tone} content for ${body.city}`,
        content,
      },
    });
  }

  return NextResponse.json({ content });
}
