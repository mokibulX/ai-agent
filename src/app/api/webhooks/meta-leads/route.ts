import { NextResponse } from "next/server";
import { createSocialLead, getFieldValue } from "@/lib/social-leads";

type MetaLeadField = {
  name?: string;
  values?: string[];
};

type MetaChange = {
  field?: string;
  value?: {
    leadgen_id?: string;
    page_id?: string;
    form_id?: string;
    ad_id?: string;
    created_time?: number;
  };
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    return new Response(challenge || "", { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const changes: MetaChange[] = payload.entry?.flatMap((entry: { changes?: MetaChange[] }) => entry.changes || []) || [];
    const leads = [];

    for (const change of changes) {
      if (change.field !== "leadgen" || !change.value?.leadgen_id) continue;
      const detail = await fetchMetaLead(change.value.leadgen_id);
      const fields = Array.isArray(detail.field_data) ? detail.field_data as MetaLeadField[] : [];
      const phone = getFieldValue(fields, ["phone_number", "phone", "mobile_number", "whatsapp_number"]);
      const email = getFieldValue(fields, ["email", "email_address"]);
      const name = getFieldValue(fields, ["full_name", "name", "first_name"]);
      const city = getFieldValue(fields, ["city", "location", "project_city"]);
      const project = getFieldValue(fields, ["product", "product_interest", "message", "project_requirement"]);

      const lead = await createSocialLead({
        name,
        phone,
        email,
        city,
        source: "FACEBOOK",
        sourceUrl: change.value.form_id ? `Meta form ${change.value.form_id}` : null,
        notes: project || "Facebook/Instagram lead form submission.",
        rawPayload: { webhook: change.value, detail },
      });
      leads.push(lead);
    }

    return NextResponse.json({ received: true, imported: leads.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Meta lead webhook failed." },
      { status: 400 },
    );
  }
}

async function fetchMetaLead(leadgenId: string) {
  if (!process.env.META_PAGE_ACCESS_TOKEN) {
    return { id: leadgenId, field_data: [] };
  }

  const version = process.env.META_GRAPH_VERSION || "v23.0";
  const url = new URL(`https://graph.facebook.com/${version}/${leadgenId}`);
  url.searchParams.set("access_token", process.env.META_PAGE_ACCESS_TOKEN);
  url.searchParams.set("fields", "field_data,created_time,ad_id,form_id");
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not retrieve Meta lead details. Check access token and leads_retrieval permission.");
  }
  return response.json();
}
