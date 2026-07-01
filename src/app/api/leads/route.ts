import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { scoreLead } from "@/lib/ai";
import { leadCreateSchema } from "@/lib/schemas";

export async function GET() {
  const db = getDb();
  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json(leads);
}

export async function POST(request: Request) {
  const body = leadCreateSchema.parse(await request.json());
  const scoring = await scoreLead(body);
  const db = getDb();
  const lead = await db.lead.create({
    data: {
      ...body,
      score: scoring.score,
      scoreReasons: scoring.reasons,
      qualificationSummary: scoring.summary,
      email: body.email || null,
      nextFollowUpAt: body.nextFollowUpAt ? new Date(body.nextFollowUpAt) : null,
    },
  });
  return NextResponse.json(lead, { status: 201 });
}
