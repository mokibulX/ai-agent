"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Bell,
  Bot,
  CheckCircle2,
  CircleAlert,
  Database,
  FileUp,
  Mail,
  MapPinned,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
} from "lucide-react";
import { CustomerType, ProductInterest, ProjectType } from "@/generated/prisma/enums";
import { customerTypeLabels, productLabels, projectTypeLabels, sourceLabels, statusLabels } from "@/lib/constants";
import { citiesByState, indiaStates } from "@/lib/india-locations";
import { InquiryForm } from "@/components/inquiry-form";

type LeadRow = {
  id: string;
  name: string;
  companyName?: string | null;
  phone?: string | null;
  email?: string | null;
  location: string;
  source: keyof typeof sourceLabels;
  productInterest: ProductInterest;
  customerType: CustomerType;
  projectType: ProjectType;
  status: keyof typeof statusLabels;
  score: number;
  notes?: string | null;
  quotationAmount?: unknown;
  nextFollowUpAt?: Date | string | null;
  qualificationSummary?: string | null;
};

type DashboardData = {
  leads: LeadRow[];
  target: {
    productInterest: ProductInterest;
    locations: string[];
    quantity: number;
    customerTypes: CustomerType[];
    projectType: ProjectType;
    budgetMin?: number | null;
    budgetMax?: number | null;
    notes?: string | null;
  };
  totals: {
    total: number;
    hot: number;
    pendingFollowUps: number;
    converted: number;
    revenue: number;
    bySource: [string, number][];
    byProduct: [string, number][];
  };
  envStatus: {
    database: boolean;
    ai: boolean;
    googleMaps: boolean;
    whatsapp: boolean;
    phone: boolean;
  };
  isDemo: boolean;
  setupWarning?: string;
};

type AgentRunResult = {
  importedCount: number;
  hotCount: number;
  skippedDuplicates: number;
  ownerMessage: string;
  whatsapp?: {
    attempted: boolean;
    sent: boolean;
    reason?: string;
    waUrl?: string;
  };
  imported?: LeadRow[];
};

const sourcePlaybook = [
  "Google Maps: builders, contractors, architects, landscape designers, resorts, hotels, stone dealers.",
  "Website: landing page inquiry form converts visitors into CRM leads.",
  "Social: Facebook/Instagram leads can be imported from official ad forms or manual DM exports.",
  "WhatsApp: button sends real inquiries to your business number; replies can be manually imported.",
  "Local lists: contractor, builder, architect and dealer CSV files can be reviewed and scored.",
];

export function AdminDashboard({ data }: { data: DashboardData }) {
  const [leads, setLeads] = useState(data.leads);
  const [message, setMessage] = useState("");
  const [content, setContent] = useState("");
  const [notice, setNotice] = useState(data.setupWarning || (data.isDemo ? "Demo data is visible. Add Supabase DATABASE_URL to save real leads." : ""));
  const [agentResult, setAgentResult] = useState<AgentRunResult | null>(null);
  const [leadFinderAnimation, setLeadFinderAnimation] = useState("");
  const [selectedAgentState, setSelectedAgentState] = useState("Tamil Nadu");
  const [selectedAgentCity, setSelectedAgentCity] = useState("Chennai");
  const [selectedSearchState, setSelectedSearchState] = useState("Tamil Nadu");
  const [selectedSearchCity, setSelectedSearchCity] = useState("Chennai");

  const hotLeads = useMemo(() => leads.filter((lead) => lead.score >= 75), [leads]);
  const visibleTotals = useMemo(() => summarizeVisibleLeads(leads), [leads]);
  const readyCount = Object.values(data.envStatus).filter(Boolean).length;

  async function submitJson(path: string, form: HTMLFormElement) {
    setNotice("Working...");
    if (path.includes("/lead-finder/")) {
      setLeadFinderAnimation(path.includes("google-maps") ? "Google Maps theke real public leads khuja hocche..." : "Uploaded leads AI diye score kora hocche...");
    }
    const formData = new FormData(form);
    const raw = Object.fromEntries(formData.entries());
    const body: Record<string, unknown> = { ...raw };
    if (typeof raw.locations === "string") body.locations = raw.locations.split(",").map((item) => item.trim()).filter(Boolean);
    if (typeof raw.customerTypes === "string") body.customerTypes = raw.customerTypes.split(",").map((item) => item.trim()).filter(Boolean);

    const [response] = await Promise.all([
      fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      path.includes("/lead-finder/") ? wait(4000) : Promise.resolve(),
    ]);
    const json = await response.json().catch(() => ({}));
    if (path.includes("/lead-finder/")) {
      setLeadFinderAnimation("");
    }
    if (!response.ok) {
      setNotice(json.error || json.message || "Live database/API setup is required for this action.");
      return null;
    }
    setNotice("Done. Refresh the page to see the latest database records.");
    return json;
  }

  async function deleteLead(lead: LeadRow) {
    const label = lead.companyName || lead.name;
    const confirmed = window.confirm(`Delete this lead?\n\n${label}\n\nThis action cannot be undone.`);
    if (!confirmed) return;

    if (lead.id.startsWith("demo-")) {
      setLeads((current) => current.filter((item) => item.id !== lead.id));
      setNotice("Demo lead removed from this screen.");
      return;
    }

    setNotice("Deleting lead...");
    const response = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      setNotice(json.error || "Lead delete failed. Check database setup.");
      return;
    }
    setLeads((current) => current.filter((item) => item.id !== lead.id));
    setNotice("Lead deleted.");
  }

  return (
    <main className="luxury-shell min-h-screen" id="stonelead-ai-page">
      {leadFinderAnimation ? <LeadFindingOverlay message={leadFinderAnimation} /> : null}
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[#fffdf7]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <div>
            <p className="gold-text text-xs font-black uppercase tracking-[0.22em]">StoneLead AI</p>
            <h1 className="text-xl font-black tracking-tight text-[#182018] sm:text-2xl">Lead Command Center</h1>
          </div>
          <div className="hidden rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-black uppercase tracking-[0.16em] text-[#5f665b] sm:block">
            Single page mode
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 sm:px-5 sm:py-7">
        <section className="card overflow-hidden">
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="gold-text mb-3 inline-flex rounded-full border border-[var(--border)] px-3 py-1 text-xs font-black uppercase tracking-[0.18em]">
                Real leads only
              </p>
              <h2 className="max-w-3xl text-3xl font-black leading-tight text-[#182018] sm:text-5xl">
                Find, qualify, and follow up with real stone project buyers.
              </h2>
              <p className="muted-text mt-4 max-w-2xl leading-7">
                This platform does not create fake leads. It collects public or inbound leads, scores them, and keeps every outreach reviewed with opt-out protection.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <StatusPill ok={data.envStatus.database} label="Supabase database" />
                <StatusPill ok={data.envStatus.ai} label="Gemini/OpenAI AI" />
                <StatusPill ok={data.envStatus.googleMaps} label="Google Maps" />
                <StatusPill ok={data.envStatus.whatsapp} label="WhatsApp button" />
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-black/18 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-black text-[#182018]">Launch readiness</p>
                <span className="gold-text font-black">{readyCount}/5</span>
              </div>
              <div className="grid gap-2">
                <Readiness ok={data.envStatus.database} title="Add Supabase DATABASE_URL" />
                <Readiness ok={data.envStatus.ai} title="Add Gemini or OpenAI API key" />
                <Readiness ok={data.envStatus.googleMaps} title="Add Google Maps API key" />
                <Readiness ok={data.envStatus.whatsapp} title="Add business WhatsApp number" />
                <Readiness ok={data.envStatus.phone} title="Add business call number" />
              </div>
            </div>
          </div>
        </section>

        {notice ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
            {notice}
          </div>
        ) : null}

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Metric title="Total leads" value={visibleTotals.total} icon={<Database size={18} />} />
          <Metric title="Hot leads" value={visibleTotals.hot} icon={<Sparkles size={18} />} />
          <Metric title="Follow-ups" value={visibleTotals.pendingFollowUps} icon={<Bell size={18} />} />
          <Metric title="Converted" value={visibleTotals.converted} icon={<BadgeCheck size={18} />} />
          <Metric title="Revenue estimate" value={`Rs ${visibleTotals.revenue.toLocaleString("en-IN")}`} icon={<Target size={18} />} />
        </section>

        <section className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <form
            className="card grid gap-4 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submitJson("/api/daily-target", event.currentTarget);
            }}
          >
            <SectionTitle icon={<Target size={20} />} title="Morning Selection" subtitle="Choose what type of client you need today." />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Product type">
                <select className="field" name="productInterest" defaultValue={data.target.productInterest}>
                  {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </Field>
              <Field label="Lead target">
                <select className="field" name="quantity" defaultValue={data.target.quantity}>
                  {[5, 10, 15, 20, 30].map((value) => <option key={value} value={value}>{value} leads</option>)}
                </select>
              </Field>
              <Field label="Cities" wide>
                <input className="field" name="locations" defaultValue={data.target.locations.join(", ")} />
              </Field>
              <Field label="Customer types">
                <input className="field" name="customerTypes" defaultValue={data.target.customerTypes.join(",")} />
              </Field>
              <Field label="Project type">
                <select className="field" name="projectType" defaultValue={data.target.projectType}>
                  {Object.entries(projectTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              </Field>
              <Field label="Budget min">
                <input className="field" name="budgetMin" type="number" defaultValue={data.target.budgetMin || 100000} />
              </Field>
              <Field label="Budget max">
                <input className="field" name="budgetMax" type="number" defaultValue={data.target.budgetMax || 1000000} />
              </Field>
            </div>
            <textarea className="field min-h-24" name="notes" defaultValue={data.target.notes || ""} />
            <button className="btn btn-primary w-full sm:w-fit"><Plus size={17} /> Save target</button>
          </form>

          <div className="card p-5">
            <SectionTitle icon={<ShieldCheck size={20} />} title="Real Client Engine" subtitle="What must be connected to get real details." />
            <div className="mt-4 grid gap-3">
              {sourcePlaybook.map((item, index) => (
                <div key={item} className="flex gap-3 rounded-lg border border-[var(--border)] bg-white/[0.035] p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-sm font-black text-amber-900">
                    {index + 1}
                  </span>
                  <p className="muted-text text-sm leading-6">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card overflow-hidden" id="ai-agent-mode">
          <div className="grid gap-5 p-5 lg:grid-cols-[0.9fr_1.1fr]">
            <form
              className="grid gap-3"
              onSubmit={async (event) => {
                event.preventDefault();
                setNotice("AI Agent running...");
                setAgentResult(null);
                setLeadFinderAnimation("AI Agent target bujhe real leads khujche, score korche, CRM-e save korche...");
                const form = new FormData(event.currentTarget);
                const body = {
                  goal: form.get("goal"),
                  city: form.get("city"),
                  productInterest: form.get("productInterest"),
                  customerType: form.get("customerType"),
                  quantity: form.get("quantity"),
                  minScore: form.get("minScore"),
                  notifyWhatsApp: form.get("notifyWhatsApp") === "on",
                };
                try {
                  const [response] = await Promise.all([
                    fetch("/api/agent/run", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(body),
                    }),
                    wait(4000),
                  ]);
                  const json = await response.json().catch(() => ({}));
                  setLeadFinderAnimation("");
                  if (!response.ok) {
                    setNotice(json.error || "AI Agent failed. Check database/API setup.");
                    return;
                  }
                  setAgentResult(json);
                  if (Array.isArray(json.imported)) {
                    setLeads((current) => [...json.imported, ...current]);
                  }
                  setNotice(`AI Agent done: ${json.importedCount} leads imported, ${json.hotCount} high-fit leads found.`);
                } catch {
                  setLeadFinderAnimation("");
                  setNotice("AI Agent failed. Check database/API setup.");
                }
              }}
            >
              <SectionTitle icon={<Bot size={20} />} title="AI Agent Mode" subtitle="Find, score, save and notify you on WhatsApp." />
              <textarea
                className="field min-h-24"
                name="goal"
                defaultValue="Find real paving stone project buyers from builders and construction companies"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="field"
                  value={selectedAgentState}
                  onChange={(event) => {
                    const state = event.target.value;
                    setSelectedAgentState(state);
                    setSelectedAgentCity(citiesByState[state]?.[0] || "");
                  }}
                >
                  {indiaStates.map((state) => <option key={state} value={state}>{state}</option>)}
                </select>
                <select
                  className="field"
                  name="city"
                  value={selectedAgentCity}
                  onChange={(event) => setSelectedAgentCity(event.target.value)}
                >
                  {(citiesByState[selectedAgentState] || []).map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
                <select className="field" name="productInterest" defaultValue="PAVING_STONE">
                  {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <select className="field" name="customerType" defaultValue="CONTRACTOR">
                  {Object.entries(customerTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <input className="field" name="quantity" type="number" min="1" max="20" defaultValue="5" />
                <input className="field" name="minScore" type="number" min="1" max="100" defaultValue="75" />
              </div>
              <label className="flex items-start gap-2 text-sm font-semibold text-[#5f665b]">
                <input className="mt-1" name="notifyWhatsApp" type="checkbox" defaultChecked />
                Send owner alert to my WhatsApp when high-fit leads are found.
              </label>
              <button className="btn btn-primary w-full sm:w-fit" type="submit">
                <Sparkles size={17} /> Run AI Agent
              </button>
              <p className="muted-text text-xs">
                Agent imports public/inbound leads only. It does not message customers automatically or send spam.
              </p>
            </form>

            <div className="rounded-lg border border-[var(--border)] bg-white p-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#9a6a1f]">Agent output</p>
              {agentResult ? (
                <div className="mt-4 grid gap-3">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <MiniStat label="Imported" value={agentResult.importedCount} />
                    <MiniStat label="High-fit" value={agentResult.hotCount} />
                    <MiniStat label="Duplicates skipped" value={agentResult.skippedDuplicates} />
                  </div>
                  <textarea className="field min-h-48" value={agentResult.ownerMessage} readOnly />
                  {agentResult.whatsapp?.sent ? (
                    <p className="rounded-md bg-green-50 p-3 text-sm font-bold text-green-800">WhatsApp alert sent to owner.</p>
                  ) : agentResult.whatsapp?.waUrl ? (
                    <a className="btn btn-secondary w-full justify-center sm:w-fit" href={agentResult.whatsapp.waUrl} target="_blank" rel="noreferrer">
                      Open WhatsApp alert
                    </a>
                  ) : (
                    <p className="rounded-md bg-amber-50 p-3 text-sm font-bold text-amber-900">
                      {agentResult.whatsapp?.reason || "Run the agent to generate a WhatsApp alert."}
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-[#5f665b]">
                  Agent report will appear here after it searches, scores, saves and prepares the WhatsApp summary.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <form
            className="card grid gap-3 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submitJson("/api/lead-finder/google-maps", event.currentTarget);
            }}
          >
            <SectionTitle icon={<MapPinned size={20} />} title="Google Maps Finder" subtitle="Imports real public business listings." />
            <input className="field" name="query" placeholder="builders, architects, landscape designers" defaultValue="builders and contractors" />
            <select
              className="field"
              value={selectedSearchState}
              onChange={(event) => {
                const state = event.target.value;
                setSelectedSearchState(state);
                setSelectedSearchCity(citiesByState[state]?.[0] || "");
              }}
            >
              {indiaStates.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>
            <select
              className="field"
              name="city"
              value={selectedSearchCity}
              onChange={(event) => setSelectedSearchCity(event.target.value)}
            >
              {(citiesByState[selectedSearchState] || []).map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
            <select className="field" name="productInterest" defaultValue="PAVING_STONE">
              {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select className="field" name="customerType" defaultValue="CONTRACTOR">
              {Object.entries(customerTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <input className="field" name="limit" type="number" min="1" max="20" defaultValue="10" />
            <button className="btn btn-primary"><Search size={17} /> Search real listings</button>
            <p className="muted-text text-xs">Requires GOOGLE_MAPS_API_KEY. Review all listings before outreach.</p>
          </form>

          <form
            className="card grid gap-3 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              const rows = [
                {
                  name: (event.currentTarget.elements.namedItem("name") as HTMLInputElement).value,
                  phone: (event.currentTarget.elements.namedItem("phone") as HTMLInputElement).value,
                  email: (event.currentTarget.elements.namedItem("email") as HTMLInputElement).value,
                  location: (event.currentTarget.elements.namedItem("location") as HTMLInputElement).value,
                  productInterest: (event.currentTarget.elements.namedItem("productInterest") as HTMLSelectElement).value,
                  source: (event.currentTarget.elements.namedItem("source") as HTMLSelectElement).value,
                  customerType: (event.currentTarget.elements.namedItem("customerType") as HTMLSelectElement).value,
                },
              ];
              setNotice("Working...");
              setLeadFinderAnimation("Manual/social leads ke AI qualify kore CRM-e antechi...");
              Promise.all([
                fetch("/api/lead-finder/import", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ source: rows[0].source, rows }),
                }),
                wait(4000),
              ]).then(async ([response]) => {
                const json = await response.json().catch(() => ({}));
                setLeadFinderAnimation("");
                setNotice(response.ok ? "Lead imported for review. Refresh to see it." : json.error || json.message || "Import needs database setup.");
              }).catch(() => {
                setLeadFinderAnimation("");
                setNotice("Import failed. Check database/API setup.");
              });
            }}
          >
            <SectionTitle icon={<FileUp size={20} />} title="Manual / Social Import" subtitle="Facebook, Instagram, WhatsApp, CSV and local lists." />
            <input className="field" name="name" placeholder="Lead or company name" />
            <input className="field" name="phone" placeholder="Phone" />
            <input className="field" name="email" placeholder="Email" />
            <input className="field" name="location" placeholder="Location" />
            <select className="field" name="source" defaultValue="MANUAL">
              {Object.entries(sourceLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select className="field" name="customerType" defaultValue="OTHER">
              {Object.entries(customerTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <select className="field" name="productInterest" defaultValue="FLOOR_STONE">
              {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <button className="btn btn-primary"><Upload size={17} /> Import and score</button>
          </form>

          <form
            className="card grid gap-3 p-5"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const response = await fetch("/api/ai/content", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(form.entries())),
              });
              const json = await response.json();
              setContent(json.content || json.error || "No content generated.");
            }}
          >
            <SectionTitle icon={<Bot size={20} />} title="AI Content Generator" subtitle="Gemini/OpenAI marketing drafts." />
            <select className="field" name="channel" defaultValue="Instagram caption">
              {["Facebook post", "Instagram caption", "Google Business post", "WhatsApp marketing message", "Product description", "Ad copy"].map((item) => <option key={item}>{item}</option>)}
            </select>
            <select className="field" name="productInterest" defaultValue="COBBLESTONE">
              {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <input className="field" name="city" defaultValue="Bangalore" />
            <input className="field" name="tone" defaultValue="premium and practical" />
            <button className="btn btn-primary"><Send size={17} /> Generate</button>
            {content ? <textarea className="field min-h-32" value={content} readOnly /> : null}
          </form>
        </section>

        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
            <SectionTitle icon={<Search size={20} />} title="CRM Leads" subtitle="Score, status, source, contact and follow-up." />
            <div className="flex flex-wrap gap-2 text-xs">
              {["NEW", "CONTACTED", "INTERESTED", "QUOTATION_SENT", "CONVERTED"].map((status) => (
                <span key={status} className="rounded-full border border-[var(--border)] bg-white/[0.05] px-3 py-1">
                  {statusLabels[status as keyof typeof statusLabels]}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-3 p-4 md:hidden">
            {leads.map((lead) => <LeadMobileCard key={lead.id} lead={lead} onDelete={deleteLead} />)}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-amber-50 text-xs uppercase text-amber-900">
                <tr>
                  <th className="p-3">Lead</th>
                  <th className="p-3">Contact</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Interest</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Quotation</th>
                  <th className="p-3">Follow-up</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-t border-[var(--border)]">
                    <td className="p-3">
                      <p className="font-bold text-[#182018]">{lead.companyName || lead.name}</p>
                      <p className="muted-text">{lead.location}</p>
                    </td>
                    <td className="p-3">
                      <ContactActions lead={lead} compact />
                    </td>
                    <td className="p-3">{sourceLabels[lead.source]}</td>
                    <td className="p-3">{productLabels[lead.productInterest]}</td>
                    <td className="p-3"><Score score={lead.score} /></td>
                    <td className="p-3">{statusLabels[lead.status]}</td>
                    <td className="p-3">Rs {Number(lead.quotationAmount || 0).toLocaleString("en-IN")}</td>
                    <td className="p-3">{formatDate(lead.nextFollowUpAt)}</td>
                    <td className="p-3">
                      <button
                        className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                        type="button"
                        onClick={() => void deleteLead(lead)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="card p-5">
            <SectionTitle icon={<Bell size={20} />} title="High-Value Attention" subtitle="Prioritize these leads first." />
            <div className="mt-4 grid gap-3">
              {hotLeads.slice(0, 4).map((lead) => (
                <div key={lead.id} className="rounded-lg border border-[var(--border)] bg-white/[0.035] p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-black text-[#182018]">{lead.companyName || lead.name}</p>
                      <p className="muted-text text-sm">{productLabels[lead.productInterest]} / {lead.location}</p>
                    </div>
                    <Score score={lead.score} />
                  </div>
                  <p className="muted-text mt-2 text-sm">{lead.notes || lead.qualificationSummary || "Review and schedule the next action."}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            className="card grid gap-3 p-5"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const response = await fetch("/api/outreach/message", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(form.entries())),
              });
              const json = await response.json();
              setMessage(json.message || json.error || "No message generated.");
            }}
          >
            <SectionTitle icon={<MessageCircle size={20} />} title="Outreach Draft" subtitle="Personalized message with opt-out line." />
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field" name="leadName" defaultValue={leads[0]?.name || "Customer"} />
              <input className="field" name="location" defaultValue={leads[0]?.location || "Chennai"} />
              <select className="field" name="channel" defaultValue="WhatsApp">
                {["WhatsApp", "Email", "Instagram DM", "Facebook message", "Phone call"].map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="field" name="productInterest" defaultValue={leads[0]?.productInterest || "PAVING_STONE"}>
                {Object.entries(productLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
              <select className="field" name="customerType" defaultValue={leads[0]?.customerType || "OTHER"}>
                {Object.entries(customerTypeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
              <input className="field" name="companyName" defaultValue={leads[0]?.companyName || ""} />
            </div>
            <textarea className="field min-h-24" name="notes" placeholder="Project notes" />
            <button className="btn btn-primary w-full sm:w-fit"><Send size={17} /> Draft message</button>
            {message ? <textarea className="field min-h-36" value={message} readOnly /> : null}
          </form>
        </section>

        <section className="grid gap-5 lg:grid-cols-3">
          <div className="card p-5 lg:col-span-1">
            <SectionTitle icon={<Phone size={20} />} title="Ready Templates" subtitle="Review before sending." />
            <div className="mt-4 grid gap-3 text-sm">
              <Template icon={<MessageCircle size={18} />} title="WhatsApp" body="Hello {name}, we supply premium paving stones, cobblestones and outdoor floor stones for homes, gardens, villas and commercial projects. Are you currently looking for stone work for any project? Reply STOP if you do not want further messages." />
              <Template icon={<Mail size={18} />} title="Email" body="Subject: Outdoor stone supply for your upcoming projects. Include product fit, service city, catalog/quotation CTA and unsubscribe line." />
            </div>
          </div>
          <Performance title="Lead source performance" rows={visibleTotals.bySource} />
          <Performance title="Product-wise demand" rows={visibleTotals.byProduct} product />
        </section>

        <section className="grid gap-5 lg:grid-cols-[1fr_0.95fr]" id="website-inquiry">
          <div className="card p-5">
            <SectionTitle icon={<Sparkles size={20} />} title="Single-Page Website Sections" subtitle="Use these blocks inside another webapp page." />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Paving stones", "Driveways, walkways, parking areas and premium exterior flooring."],
                ["Cobblestones", "Villas, resorts, heritage lanes, courtyards and commercial landscapes."],
                ["Floor stones", "Indoor and outdoor floor stone supply for residential and commercial sites."],
                ["Garden stones", "Garden paths, farmhouse landscapes, edging and outdoor feature areas."],
                ["Outdoor tiles/stones", "Weather-ready stone finishes for terraces, patios and pool decks."],
              ].map(([title, body]) => (
                <div key={title} className="rounded-lg border border-[var(--border)] bg-white p-4">
                  <p className="font-black text-[#182018]">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-[#5f665b]">{body}</p>
                </div>
              ))}
            </div>
          </div>
          <InquiryForm productInterest="PAVING_STONE" />
        </section>
      </div>
    </main>
  );
}

function Metric({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="metric">
      <div className="mb-3 flex items-center justify-between">
        <p className="muted-text text-sm font-semibold">{title}</p>
        <span className="gold-text">{icon}</span>
      </div>
      <p className="text-2xl font-black text-[#182018] sm:text-3xl">{value}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[#fffaf0] p-3">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5f665b]">{label}</p>
      <p className="mt-1 text-2xl font-black text-[#182018]">{value}</p>
    </div>
  );
}

function Field({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`grid gap-1 text-sm font-semibold text-[var(--foreground)] ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {children}
    </label>
  );
}

function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="gold-text">{icon}</span>
        <h2 className="text-xl font-black text-[#182018]">{title}</h2>
      </div>
      {subtitle ? <p className="muted-text mt-1 text-sm">{subtitle}</p> : null}
    </div>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${ok ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
      {ok ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />}
      {label}
    </span>
  );
}

function Readiness({ ok, title }: { ok: boolean; title: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {ok ? <CheckCircle2 className="text-green-700" size={17} /> : <CircleAlert className="text-amber-700" size={17} />}
      <span className={ok ? "text-green-800" : "text-[var(--muted)]"}>{title}</span>
    </div>
  );
}

function Score({ score }: { score: number }) {
  return <span className="inline-flex rounded-full bg-[#c9a85d] px-3 py-1 text-sm font-black text-[#171109]">{score}</span>;
}

function LeadMobileCard({ lead, onDelete }: { lead: LeadRow; onDelete: (lead: LeadRow) => void }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/[0.035] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-black text-[#182018]">{lead.companyName || lead.name}</p>
          <p className="muted-text text-sm">{lead.location}</p>
        </div>
        <Score score={lead.score} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Info label="Source" value={sourceLabels[lead.source]} />
        <Info label="Interest" value={productLabels[lead.productInterest]} />
        <Info label="Status" value={statusLabels[lead.status]} />
        <Info label="Follow-up" value={formatDate(lead.nextFollowUpAt)} />
      </div>
      <div className="mt-3 rounded-md bg-black/18 p-3 text-sm">
        <ContactActions lead={lead} />
      </div>
      <button
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-100"
        type="button"
        onClick={() => onDelete(lead)}
      >
        <Trash2 size={16} /> Delete Lead
      </button>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="muted-text text-xs">{label}</p>
      <p className="font-semibold text-[#182018]">{value}</p>
    </div>
  );
}

function Template({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-white/[0.035] p-4">
      <div className="gold-text mb-2 flex items-center gap-2 font-black">{icon}{title}</div>
      <p className="muted-text leading-6">{body}</p>
    </div>
  );
}

function Performance({ title, rows, product = false }: { title: string; rows: [string, number][]; product?: boolean }) {
  return (
    <div className="card p-5">
      <h2 className="text-xl font-black text-[#182018]">{title}</h2>
      <div className="mt-4 grid gap-3">
        {rows.length ? rows.map(([name, value]) => (
          <div key={name}>
            <div className="mb-1 flex justify-between gap-4 text-sm font-semibold">
              <span>{product ? productLabels[name as ProductInterest] : sourceLabels[name as keyof typeof sourceLabels] || name}</span>
              <span className="gold-text">{value}</span>
            </div>
            <div className="h-2 rounded-full bg-white/10">
              <div className="h-2 rounded-full bg-[#c9a85d]" style={{ width: `${Math.min(100, value * 20)}%` }} />
            </div>
          </div>
        )) : <p className="muted-text text-sm">No live data yet.</p>}
      </div>
    </div>
  );
}

function formatDate(value?: Date | string | null) {
  return value ? new Date(value).toLocaleDateString("en-IN") : "Not set";
}

function LeadFindingOverlay({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#182018]/38 px-4 backdrop-blur-sm">
      <div className="lead-finder-panel w-full max-w-xl overflow-hidden rounded-lg border border-amber-200 bg-[#fffdf7] shadow-2xl">
        <div className="border-b border-amber-100 px-5 py-4">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-800">Lead Finder Running</p>
          <h2 className="mt-1 text-2xl font-black text-[#182018]">Real customer leads antechi...</h2>
          <p className="mt-1 text-sm font-semibold text-[#5f665b]">{message}</p>
        </div>

        <div className="relative min-h-72 overflow-hidden bg-[linear-gradient(180deg,#fffaf0,#f2ead7)] p-5">
          <div className="workflow-screen">
            <FlowNode label="Target Selected" sub="product + state + city" />
            <FlowNode label="Source Search" sub="public listing / import" />
            <FlowNode label="AI Qualification" sub="score + notes" />
            <FlowNode label="CRM Ready" sub="review + contact" />
          </div>
          <div className="workflow-progress" />
          <div className="workflow-log">
            <p>Reading target...</p>
            <p>Checking legal source...</p>
            <p>Scoring lead quality...</p>
            <p>Saving to CRM...</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4 text-sm">
          <span className="font-semibold text-[#5f665b]">Please wait, fake data create kora hocche na.</span>
          <span className="lead-dots font-black text-amber-800">Finding</span>
        </div>
      </div>
    </div>
  );
}

function FlowNode({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="flow-node">
      <p>{label}</p>
      <span>{sub}</span>
    </div>
  );
}

function ContactActions({ lead, compact = false }: { lead: LeadRow; compact?: boolean }) {
  const phone = cleanPhone(lead.phone);
  const email = lead.email?.trim();
  return (
    <div className={`flex ${compact ? "flex-col" : "flex-wrap"} gap-2`}>
      {phone ? (
        <>
          <a className="contact-btn" href={`tel:${phone}`}>Call</a>
          <a className="contact-btn contact-btn-whatsapp" href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </>
      ) : <span className="text-sm text-[var(--muted)]">No phone</span>}
      {email ? <a className="contact-btn" href={`mailto:${email}`}>Mail</a> : <span className="text-sm text-[var(--muted)]">No email</span>}
    </div>
  );
}

function cleanPhone(phone?: string | null) {
  if (!phone) return "";
  const trimmed = phone.trim();
  if (trimmed.startsWith("+")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length === 10 ? `+91${digits}` : trimmed;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function summarizeVisibleLeads(leads: LeadRow[]) {
  return {
    total: leads.length,
    hot: leads.filter((lead) => lead.score >= 75).length,
    pendingFollowUps: leads.filter((lead) => !["CONVERTED", "REJECTED", "OPTED_OUT"].includes(lead.status)).length,
    converted: leads.filter((lead) => lead.status === "CONVERTED").length,
    revenue: leads.reduce((sum, lead) => sum + Number(lead.quotationAmount || 0), 0),
    bySource: Object.entries(
      leads.reduce<Record<string, number>>((acc, lead) => {
        acc[lead.source] = (acc[lead.source] || 0) + 1;
        return acc;
      }, {}),
    ),
    byProduct: Object.entries(
      leads.reduce<Record<string, number>>((acc, lead) => {
        acc[lead.productInterest] = (acc[lead.productInterest] || 0) + 1;
        return acc;
      }, {}),
    ),
  };
}
