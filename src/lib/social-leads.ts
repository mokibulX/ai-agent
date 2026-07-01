import { LeadSource, ProductInterest } from "@/generated/prisma/enums";
import { scoreLead } from "@/lib/ai";
import { getDb } from "@/lib/db";

type SocialLeadInput = {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  source: LeadSource;
  sourceUrl?: string | null;
  productInterest?: ProductInterest;
  notes?: string | null;
  rawPayload?: unknown;
};

export function getDefaultProductInterest() {
  const configured = process.env.SOCIAL_DEFAULT_PRODUCT_INTEREST;
  const allowed = Object.values(ProductInterest);
  return allowed.includes(configured as ProductInterest)
    ? (configured as ProductInterest)
    : "PAVING_STONE";
}

export async function createSocialLead(input: SocialLeadInput) {
  const productInterest = input.productInterest || getDefaultProductInterest();
  const name = input.name?.trim() || input.phone || input.email || "Social media inquiry";
  const location = input.city?.trim() || "Social media";

  const scoring = await scoreLead({
    name,
    location,
    source: input.source,
    productInterest,
    customerType: "OTHER",
    phone: input.phone,
    email: input.email,
    notes: input.notes,
  });

  const db = getDb();
  return db.lead.create({
    data: {
      name,
      phone: input.phone || null,
      email: input.email || null,
      location,
      city: input.city || null,
      source: input.source,
      sourceUrl: input.sourceUrl || null,
      productInterest,
      customerType: "OTHER",
      projectType: "BOTH",
      score: scoring.score,
      scoreReasons: scoring.reasons,
      qualificationSummary: scoring.summary,
      notes: input.notes || "Imported from official social media webhook.",
      consentStatus: "inbound_social_or_lead_form",
      rawPayload: input.rawPayload as object,
    },
  });
}

export function getFieldValue(fields: Array<{ name?: string; values?: string[] }>, names: string[]) {
  const wanted = names.map((name) => normalizeFieldName(name));
  const field = fields.find((item) => wanted.includes(normalizeFieldName(item.name || "")));
  return field?.values?.[0]?.trim() || "";
}

function normalizeFieldName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}
