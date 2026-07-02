import { CustomerType, ProductInterest } from "@/generated/prisma/enums";
import { scoreLead } from "@/lib/ai";
import { productLabels, customerTypeLabels } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { findGoogleMapsLeads } from "@/lib/google-maps";
import { sendOwnerWhatsAppNotification } from "@/lib/whatsapp";

type LeadAgentInput = {
  goal?: string;
  city: string;
  productInterest: ProductInterest;
  customerType: CustomerType;
  quantity: number;
  minScore: number;
  notifyWhatsApp: boolean;
};

export async function runLeadAgent(input: LeadAgentInput) {
  const product = productLabels[input.productInterest];
  const customer = customerTypeLabels[input.customerType];
  const query = buildAgentQuery(input);
  const db = getDb();
  const places = await findGoogleMapsLeads({
    query,
    city: input.city,
    productInterest: input.productInterest,
    customerType: input.customerType,
    limit: input.quantity,
  });

  const imported = [];
  const skippedDuplicates = [];

  for (const place of places) {
    const duplicate = await db.lead.findFirst({
      where: {
        OR: [
          place.sourceUrl ? { sourceUrl: place.sourceUrl } : undefined,
          place.phone ? { phone: place.phone } : undefined,
          { name: place.name, city: place.city },
        ].filter(Boolean) as Array<{ sourceUrl?: string; phone?: string; name?: string; city?: string }>,
      },
      select: { id: true, name: true },
    });

    if (duplicate) {
      skippedDuplicates.push(duplicate);
      continue;
    }

    const scoring = await scoreLead({
      name: place.name,
      companyName: place.name,
      location: place.location,
      source: "GOOGLE_MAPS",
      productInterest: input.productInterest,
      customerType: input.customerType,
      phone: place.phone,
      website: place.website,
      notes: `AI Agent search: ${input.goal || query}. This is a public business listing; contact only after review.`,
    });

    const isHot = scoring.score >= input.minScore;
    const lead = await db.lead.create({
      data: {
        name: place.name,
        companyName: place.name,
        phone: place.phone,
        website: place.website,
        location: place.location,
        city: place.city,
        source: "GOOGLE_MAPS",
        sourceUrl: place.sourceUrl,
        productInterest: input.productInterest,
        customerType: input.customerType,
        projectType: "BOTH",
        status: isHot ? "INTERESTED" : "NEW",
        score: scoring.score,
        scoreReasons: scoring.reasons,
        qualificationSummary: scoring.summary,
        notes: isHot
          ? "AI Agent marked this as a high-fit potential lead. Interest is not confirmed until the customer replies."
          : "AI Agent imported this public listing for manual review.",
        nextFollowUpAt: isHot ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null,
        consentStatus: "public_listing_review_required",
        rawPayload: place.rawPayload as object,
      },
    });
    imported.push(lead);
  }

  const hotLeads = imported.filter((lead) => lead.score >= input.minScore);
  const message = buildOwnerMessage({
    city: input.city,
    product,
    customer,
    goal: input.goal || query,
    importedCount: imported.length,
    duplicateCount: skippedDuplicates.length,
    hotLeads,
  });

  const whatsapp = input.notifyWhatsApp
    ? await sendOwnerWhatsAppNotification(message)
    : { attempted: false, sent: false, reason: "WhatsApp notification was disabled." };

  return {
    goal: input.goal || query,
    query,
    imported,
    importedCount: imported.length,
    hotLeads,
    hotCount: hotLeads.length,
    skippedDuplicates: skippedDuplicates.length,
    ownerMessage: message,
    whatsapp,
  };
}

function buildAgentQuery(input: LeadAgentInput) {
  const product = productLabels[input.productInterest].toLowerCase();
  const customer = customerTypeLabels[input.customerType].toLowerCase();
  const goal = input.goal?.trim();
  if (goal) return `${goal} ${product} ${customer}`;
  return `${customer} construction building architecture landscape ${product}`;
}

function buildOwnerMessage(input: {
  city: string;
  product: string;
  customer: string;
  goal: string;
  importedCount: number;
  duplicateCount: number;
  hotLeads: Array<{ name: string; phone?: string | null; score: number; location: string }>;
}) {
  const lines = [
    "StoneLead AI Agent report",
    `Goal: ${input.goal}`,
    `City: ${input.city}`,
    `Product: ${input.product}`,
    `Customer type: ${input.customer}`,
    `Imported: ${input.importedCount}`,
    `Duplicates skipped: ${input.duplicateCount}`,
    `High-fit leads: ${input.hotLeads.length}`,
    "",
    ...input.hotLeads.slice(0, 5).map((lead, index) =>
      `${index + 1}. ${lead.name} | Score ${lead.score} | ${lead.phone || "No phone"} | ${lead.location}`,
    ),
    "",
    "Review before outreach. These are public/inbound leads, not guaranteed customers.",
  ];
  return lines.join("\n");
}
