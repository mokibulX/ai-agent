import { NextResponse } from "next/server";
import { z } from "zod";
import { CustomerType, ProductInterest } from "@/generated/prisma/enums";
import { generateOutreachMessage } from "@/lib/ai";

const schema = z.object({
  leadName: z.string().min(1),
  companyName: z.string().optional().nullable(),
  productInterest: z.enum(ProductInterest),
  customerType: z.enum(CustomerType).optional().nullable(),
  location: z.string().min(1),
  channel: z.string().min(1),
  notes: z.string().optional().nullable(),
});

export async function POST(request: Request) {
  const body = schema.parse(await request.json());
  const message = await generateOutreachMessage(body);
  return NextResponse.json({ message });
}
