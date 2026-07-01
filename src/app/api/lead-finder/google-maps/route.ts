import { NextResponse } from "next/server";
import { scoreLead } from "@/lib/ai";
import { getDb } from "@/lib/db";
import { findGoogleMapsLeads } from "@/lib/google-maps";
import { googleMapsSearchSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const input = googleMapsSearchSchema.parse(await request.json());
    const places = await findGoogleMapsLeads(input);
    const db = getDb();
    const created = [];

    for (const place of places) {
      const scoring = await scoreLead({
        name: place.name,
        companyName: place.name,
        location: place.location,
        source: "GOOGLE_MAPS",
        productInterest: input.productInterest,
        customerType: input.customerType,
        phone: place.phone,
        website: place.website,
        notes: `Google Maps public listing for ${input.query}. Review before outreach.`,
      });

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
          score: scoring.score,
          scoreReasons: scoring.reasons,
          qualificationSummary: scoring.summary,
          notes: "Imported from Google Maps Places API. Verify relevance and consent before outreach.",
          rawPayload: place.rawPayload as object,
        },
      });
      created.push(lead);
    }

    return NextResponse.json({ imported: created.length, leads: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Google Maps import failed.";
    const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
    const isConnectionError = code === "ECONNREFUSED" || message.includes("ECONNREFUSED");

    return NextResponse.json(
      {
        error: isConnectionError
          ? "Database connection failed. Check DATABASE_URL and make sure PostgreSQL/Supabase is running."
          : message,
      },
      { status: 400 },
    );
  }
}
