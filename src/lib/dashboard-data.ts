import { demoLeads, demoTarget } from "@/lib/demo-data";
import { hasDatabase, getDb } from "@/lib/db";

export async function getDashboardData() {
  const envStatus = getEnvStatus();

  if (!hasDatabase()) {
    return {
      leads: demoLeads,
      target: demoTarget,
      totals: summarize(demoLeads),
      envStatus,
      isDemo: true,
      setupWarning: "Database is not configured. Demo data is visible until you add Supabase DATABASE_URL.",
    };
  }

  try {
    const db = getDb();
    const [leads, target] = await Promise.all([
      db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      db.dailyTarget.findFirst({ orderBy: { createdAt: "desc" } }),
    ]);

    return {
      leads,
      target: target || demoTarget,
      totals: summarize(leads),
      envStatus,
      isDemo: false,
      setupWarning: "",
    };
  } catch {
    return {
      leads: demoLeads,
      target: demoTarget,
      totals: summarize(demoLeads),
      envStatus: { ...envStatus, database: false },
      isDemo: true,
      setupWarning: "Database connection failed. Add a working Supabase DATABASE_URL or start local PostgreSQL.",
    };
  }
}

function getEnvStatus() {
  return {
    database: Boolean(process.env.DATABASE_URL),
    ai: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
    googleMaps: Boolean(process.env.GOOGLE_MAPS_API_KEY),
    whatsapp: Boolean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
    phone: Boolean(process.env.NEXT_PUBLIC_CALL_NUMBER),
  };
}

function summarize(leads: Array<{ status: string; score: number; quotationAmount?: unknown; source: string; productInterest: string }>) {
  const converted = leads.filter((lead) => lead.status === "CONVERTED").length;
  const hot = leads.filter((lead) => lead.score >= 75).length;
  const revenue = leads.reduce((sum, lead) => sum + Number(lead.quotationAmount || 0), 0);
  const bySource = Object.entries(
    leads.reduce<Record<string, number>>((acc, lead) => {
      acc[lead.source] = (acc[lead.source] || 0) + 1;
      return acc;
    }, {}),
  );
  const byProduct = Object.entries(
    leads.reduce<Record<string, number>>((acc, lead) => {
      acc[lead.productInterest] = (acc[lead.productInterest] || 0) + 1;
      return acc;
    }, {}),
  );

  return {
    total: leads.length,
    hot,
    pendingFollowUps: leads.filter((lead) => !["CONVERTED", "REJECTED", "OPTED_OUT"].includes(lead.status)).length,
    converted,
    revenue,
    bySource,
    byProduct,
  };
}
