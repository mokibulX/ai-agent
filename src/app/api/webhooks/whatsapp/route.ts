import { NextResponse } from "next/server";
import { createSocialLead } from "@/lib/social-leads";

type WhatsAppMessage = {
  from?: string;
  id?: string;
  timestamp?: string;
  text?: { body?: string };
  type?: string;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge || "", { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const messages: WhatsAppMessage[] =
      payload.entry?.flatMap((entry: { changes?: Array<{ value?: { messages?: WhatsAppMessage[] } }> }) =>
        entry.changes?.flatMap((change) => change.value?.messages || []) || [],
      ) || [];

    const leads = [];
    for (const message of messages) {
      if (!message.from) continue;
      const lead = await createSocialLead({
        name: `WhatsApp ${message.from}`,
        phone: message.from.startsWith("+") ? message.from : `+${message.from}`,
        source: "WHATSAPP",
        notes: message.text?.body || `WhatsApp ${message.type || "message"} inquiry.`,
        rawPayload: message,
      });
      leads.push(lead);
    }

    return NextResponse.json({ received: true, imported: leads.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "WhatsApp webhook failed." },
      { status: 400 },
    );
  }
}
