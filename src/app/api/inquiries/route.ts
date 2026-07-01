import { NextResponse } from "next/server";
import { scoreLead } from "@/lib/ai";
import { getDb } from "@/lib/db";
import { inquirySchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = inquirySchema.parse(await request.json());
  const db = getDb();
  const inquiry = await db.websiteInquiry.create({ data: { ...body, email: body.email || null } });
  const scoring = await scoreLead({
    name: body.name,
    location: body.location,
    source: "WEBSITE",
    productInterest: body.productInterest,
    phone: body.phone,
    email: body.email,
    notes: body.message,
  });
  const lead = await db.lead.create({
    data: {
      name: body.name,
      phone: body.phone,
      email: body.email || null,
      location: body.location,
      source: "WEBSITE",
      productInterest: body.productInterest,
      customerType: "HOME_OWNER",
      projectType: body.projectType,
      consentStatus: body.consent ? "inbound_form_consent" : "inbound_form_no_marketing_consent",
      score: scoring.score,
      scoreReasons: scoring.reasons,
      qualificationSummary: scoring.summary,
      notes: body.message,
    },
  });

  return NextResponse.json({ inquiry, lead }, { status: 201 });
}
