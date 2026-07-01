import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import { z } from "zod";
import { complianceOptOutLine, customerTypeLabels, productLabels } from "@/lib/constants";
import type { CustomerType, ProductInterest } from "@/generated/prisma/enums";

let openai: OpenAI | null = null;
let gemini: GoogleGenAI | null = null;

function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return openai;
}

function getGemini() {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  if (!gemini) {
    gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  return gemini;
}

function extractJson(text: string) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return cleaned;
  return cleaned.slice(start, end + 1);
}

export const scoreInputSchema = z.object({
  name: z.string().min(1),
  companyName: z.string().optional().nullable(),
  location: z.string().min(1),
  source: z.string().min(1),
  productInterest: z.string().min(1),
  customerType: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function scoreLead(input: z.infer<typeof scoreInputSchema>) {
  const parsed = scoreInputSchema.parse(input);
  const base = [
    parsed.phone ? 14 : 0,
    parsed.email ? 10 : 0,
    parsed.website ? 8 : 0,
    parsed.location ? 10 : 0,
    parsed.customerType && parsed.customerType !== "OTHER" ? 18 : 8,
    parsed.notes?.match(/urgent|site|quotation|villa|project|builder|contractor|architect|hotel|resort/i) ? 20 : 8,
    parsed.productInterest ? 12 : 0,
    parsed.source === "GOOGLE_MAPS" || parsed.source === "WEBSITE" || parsed.source === "WHATSAPP" ? 8 : 5,
  ].reduce((sum, value) => sum + value, 0);

  const fallback = {
    score: Math.max(1, Math.min(100, base)),
    reasons: [
      parsed.phone || parsed.email ? "Contact details are available." : "Contact details need manual enrichment.",
      parsed.customerType && parsed.customerType !== "OTHER" ? "Customer type matches a stone project buyer." : "Customer type needs review.",
      parsed.notes ? "Notes provide buying context." : "No inquiry/project notes yet.",
    ],
    summary: "Rule-based qualification used because no AI provider is configured.",
  };

  const geminiClient = getGemini();
  if (geminiClient) {
    try {
      const response = await geminiClient.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        contents: `You qualify real, lawful leads for a paving stone, cobblestone, floor stone, garden stone, and commercial outdoor stone supplier. Never invent facts. Return JSON only with score number, reasons string array, and summary string. Score this lead from 1-100 using business type, location, fit, contact availability, project size, urgency, and budget possibility. Lead: ${JSON.stringify(parsed)}`,
      });
      const result = JSON.parse(extractJson(response.text || "")) as typeof fallback;
      return {
        score: Math.max(1, Math.min(100, Math.round(result.score))),
        reasons: result.reasons.slice(0, 6),
        summary: result.summary,
      };
    } catch {
      return fallback;
    }
  }

  const client = getOpenAI();
  if (!client) return fallback;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You qualify real, lawful leads for a paving stone, cobblestone, floor stone, garden stone, and commercial outdoor stone supplier. Never invent facts. Return compact JSON only.",
        },
        {
          role: "user",
          content: `Score this lead from 1-100 using business type, location, fit, contact availability, project size, urgency, and budget possibility. Lead: ${JSON.stringify(parsed)}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "lead_score",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              score: { type: "number" },
              reasons: { type: "array", items: { type: "string" } },
              summary: { type: "string" },
            },
            required: ["score", "reasons", "summary"],
          },
        },
      },
    });

    const text = response.output_text;
    const result = JSON.parse(text) as typeof fallback;
    return {
      score: Math.max(1, Math.min(100, Math.round(result.score))),
      reasons: result.reasons.slice(0, 6),
      summary: result.summary,
    };
  } catch {
    return fallback;
  }
}

export async function generateOutreachMessage(input: {
  leadName: string;
  companyName?: string | null;
  productInterest: ProductInterest;
  customerType?: CustomerType | null;
  location: string;
  channel: string;
  notes?: string | null;
}) {
  const product = productLabels[input.productInterest];
  const customer = input.customerType ? customerTypeLabels[input.customerType] : "customer";
  const base = `Hello ${input.leadName}, we supply premium ${product.toLowerCase()}, cobblestones and outdoor floor stones for homes, gardens, villas and commercial projects in ${input.location}. Are you currently looking for stone work for any project?\n\n${complianceOptOutLine}`;

  const geminiClient = getGemini();
  if (geminiClient) {
    try {
      const response = await geminiClient.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        contents: `Write one short, polite ${input.channel} outreach message for a ${customer}. Do not spam, do not overpromise, ask permission to continue, include this opt-out line exactly: "${complianceOptOutLine}". Lead context: ${JSON.stringify(input)}`,
      });
      return (response.text || base).trim();
    } catch {
      return base;
    }
  }

  const client = getOpenAI();
  if (!client) return base;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: `Write one short, polite ${input.channel} outreach message for a ${customer}. Do not spam, do not overpromise, ask permission to continue, include this opt-out line exactly: "${complianceOptOutLine}". Lead context: ${JSON.stringify(input)}`,
    });
    return response.output_text.trim();
  } catch {
    return base;
  }
}

export async function generateContent(input: {
  channel: string;
  productInterest: ProductInterest;
  city: string;
  tone: string;
}) {
  const product = productLabels[input.productInterest];
  const fallback = `${product} for ${input.city}: durable outdoor stone work for villas, gardens, parking areas and commercial spaces. Message us for sizes, colors and quotation. ${complianceOptOutLine}`;

  const geminiClient = getGemini();
  if (geminiClient) {
    try {
      const response = await geminiClient.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
        contents: `Create a ${input.channel} marketing draft for ${product} in ${input.city}. Tone: ${input.tone}. Be truthful, no guaranteed customer claims, include a soft inquiry CTA and opt-out where relevant.`,
      });
      return (response.text || fallback).trim();
    } catch {
      return fallback;
    }
  }

  const client = getOpenAI();
  if (!client) return fallback;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: `Create a ${input.channel} marketing draft for ${product} in ${input.city}. Tone: ${input.tone}. Be truthful, no guaranteed customer claims, include a soft inquiry CTA and opt-out where relevant.`,
    });
    return response.output_text.trim();
  } catch {
    return fallback;
  }
}
