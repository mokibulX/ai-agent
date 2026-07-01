import { NextResponse } from "next/server";
import { LeadSource } from "@/generated/prisma/enums";
import { scoreLead } from "@/lib/ai";
import { getDb } from "@/lib/db";
import { leadCreateSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const payload = await request.json();
  const rows = Array.isArray(payload.rows) ? payload.rows : [];
  const db = getDb();
  let rejected = 0;
  const imported = [];

  for (const row of rows) {
    const parsed = leadCreateSchema.safeParse({
      ...row,
      source: row.source || "CSV_UPLOAD",
      productInterest: row.productInterest || payload.productInterest,
      consentStatus: row.consentStatus || "manual_upload_review_required",
    });

    if (!parsed.success) {
      rejected += 1;
      continue;
    }

    const scoring = await scoreLead(parsed.data);
    const lead = await db.lead.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
        score: scoring.score,
        scoreReasons: scoring.reasons,
        qualificationSummary: scoring.summary,
      },
    });
    imported.push(lead);
  }

  await db.sourceImport.create({
    data: {
      source: (payload.source || "CSV_UPLOAD") as LeadSource,
      fileName: payload.fileName,
      rowCount: rows.length,
      imported: imported.length,
      rejected,
      notes: "Manual/CSV import. Review data rights and opt-outs before outreach.",
    },
  });

  return NextResponse.json({ imported: imported.length, rejected, leads: imported });
}
