import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { productLabels } from "@/lib/constants";

const productLinks = [
  ["paving-stones", "Paving stones"],
  ["cobblestones", "Cobblestones"],
  ["floor-stones", "Floor stones"],
  ["garden-stones", "Garden stones"],
  ["outdoor-tiles", "Outdoor tiles"],
];

export default function Home() {
  return (
    <main>
      <section className="stone-texture min-h-[88vh] px-5 py-6">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-xl font-black tracking-tight">
            StoneLead AI
          </Link>
          <div className="flex items-center gap-2">
            <Link className="btn btn-primary" href="/admin">
              Admin
            </Link>
          </div>
        </nav>

        <div className="mx-auto grid max-w-7xl gap-10 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-[#c9a85d]/35 bg-black/35 px-3 py-1 text-sm font-semibold text-[#f5d891] backdrop-blur">
              Lawful lead discovery and qualification
            </p>
            <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-tight text-white md:text-7xl">
              AI Lead Generation Platform for Stone Businesses
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#d8ceb8]">
              Select your morning target, collect real leads from approved sources, score them, follow up on time, and run landing pages for paving stones, cobblestones, floor stones, garden stones, and outdoor projects.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admin" className="btn btn-primary">
                Open dashboard <ArrowRight size={18} />
              </Link>
              <Link href="/products/paving-stones" className="btn btn-secondary">
                View landing pages
              </Link>
            </div>
          </div>

          <div className="card p-5 shadow-xl">
            <div className="grid gap-3">
              {Object.entries(productLabels).slice(0, 5).map(([key, label], index) => (
                <div key={key} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-white/[0.04] p-4">
                  <div>
                    <p className="font-bold text-white">{label}</p>
                    <p className="muted-text text-sm">Daily target focus #{index + 1}</p>
                  </div>
                  <BadgeCheck className="text-[#c9a85d]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-12">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          <div className="metric">
            <MapPin className="mb-3 text-[#9a6a1f]" />
            <h2 className="text-xl font-bold text-[#182018]">Real source modules</h2>
            <p className="muted-text mt-2">Google Maps API, website forms, CSV imports, local listings, WhatsApp-ready tracking, and social/manual imports.</p>
          </div>
          <div className="metric">
            <ShieldCheck className="mb-3 text-[#2f6f4e]" />
            <h2 className="text-xl font-bold text-[#182018]">Compliance-first outreach</h2>
            <p className="muted-text mt-2">Review before sending, opt-out lines, consent status, and no fake or guaranteed leads.</p>
          </div>
          <div className="metric">
            <BadgeCheck className="mb-3 text-[#9a6a1f]" />
            <h2 className="text-xl font-bold text-[#182018]">CRM and follow-up</h2>
            <p className="muted-text mt-2">Lead scores, notes, statuses, quotation values, and follow-up reminders in one dashboard.</p>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-4 text-2xl font-black text-[#182018]">SEO Landing Pages</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {productLinks.map(([slug, label]) => (
              <Link key={slug} href={`/products/${slug}`} className="card p-4 font-bold text-[#182018] hover:border-[#9a6a1f]">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
