import { NextResponse } from "next/server";
import { z } from "zod";
import { CustomerType, ProductInterest } from "@/generated/prisma/enums";
import { runLeadAgent } from "@/lib/lead-agent";

const leadAgentSchema = z.object({
  goal: z.string().optional().nullable(),
  city: z.string().min(2),
  productInterest: z.enum(ProductInterest),
  customerType: z.enum(CustomerType).default("CONTRACTOR"),
  quantity: z.coerce.number().int().min(1).max(20).default(5),
  minScore: z.coerce.number().int().min(1).max(100).default(75),
  notifyWhatsApp: z.coerce.boolean().default(true),
});

export async function POST(request: Request) {
  try {
    const input = leadAgentSchema.parse(await request.json());
    const result = await runLeadAgent({
      goal: input.goal || undefined,
      city: input.city,
      productInterest: input.productInterest,
      customerType: input.customerType,
      quantity: input.quantity,
      minScore: input.minScore,
      notifyWhatsApp: input.notifyWhatsApp,
    });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI Agent failed.";
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    return NextResponse.json(
      {
        error:
          code === "ECONNREFUSED" || message.includes("ECONNREFUSED")
            ? "Database connection failed. Check DATABASE_URL and Supabase."
            : message,
      },
      { status: 400 },
    );
  }
}
