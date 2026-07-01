import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Phone, MessageCircle } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { productLabels, productSlugs } from "@/lib/constants";

const productDetails = {
  PAVING_STONE: {
    title: "Paving Stones",
    subtitle: "Durable paving stones for driveways, walkways, villas, parking areas and commercial landscapes.",
    service: "Chennai, Bangalore, Hyderabad and nearby project locations",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80",
    uses: ["Driveways", "Parking floors", "Villa entrances", "Commercial pathways"],
  },
  COBBLESTONE: {
    title: "Cobblestones",
    subtitle: "Premium cobblestone supply for heritage-style roads, resorts, outdoor courts and high-traffic spaces.",
    service: "South India supply and project coordination",
    image: "https://images.unsplash.com/photo-1558463634-0012d5cf1dd7?auto=format&fit=crop&w=1400&q=80",
    uses: ["Resorts", "Farmhouse roads", "Courtyards", "Landscape borders"],
  },
  FLOOR_STONE: {
    title: "Floor Stones",
    subtitle: "Natural floor stone options for indoor and outdoor surfaces that need strength and texture.",
    service: "Residential and commercial floor stone supply",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=80",
    uses: ["Outdoor floors", "Terraces", "Walkways", "Common areas"],
  },
  GARDEN_STONE: {
    title: "Garden Stones",
    subtitle: "Garden stone, stepping stone and outdoor landscape stone for villas, farmhouses and public spaces.",
    service: "Garden and landscape project support",
    image: "https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=1400&q=80",
    uses: ["Garden paths", "Stepping stones", "Landscape edging", "Outdoor seating areas"],
  },
  OUTDOOR_TILE: {
    title: "Outdoor Tiles and Stones",
    subtitle: "Outdoor tile and stone solutions for non-slip floors, terraces, parking areas and open spaces.",
    service: "Outdoor tile and stone supply for homes and businesses",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80",
    uses: ["Terraces", "Balconies", "Pool sides", "Commercial outdoor floors"],
  },
} as const;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const interest = productSlugs[slug];
  if (!interest) return {};
  const detail = productDetails[interest as keyof typeof productDetails];
  return {
    title: `${detail.title} Supplier | Inquiry and Quotation`,
    description: detail.subtitle,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const interest = productSlugs[slug];
  if (!interest) notFound();
  const detail = productDetails[interest as keyof typeof productDetails];
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+919999999999";
  const phone = process.env.NEXT_PUBLIC_CALL_NUMBER || "+919999999999";

  return (
    <main>
      <section className="px-5 py-5">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-black">StoneLead AI</Link>
          <Link href="/admin" className="btn btn-secondary">Admin</Link>
        </nav>
      </section>

      <section className="px-5 pb-12">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-bold text-[#2f6f4e]">{detail.service}</p>
            <h1 className="mt-3 text-5xl font-black tracking-tight md:text-7xl">{detail.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#666f62]">{detail.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a className="btn btn-primary" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}><MessageCircle size={18} /> WhatsApp</a>
              <a className="btn btn-secondary" href={`tel:${phone}`}><Phone size={18} /> Call now</a>
            </div>
          </div>
          <Image
            className="aspect-[4/3] w-full rounded-lg object-cover shadow-lg"
            src={detail.image}
            alt={`${productLabels[interest]} project example`}
            width={1400}
            height={1050}
            priority
          />
        </div>
      </section>

      <section className="bg-[#f7f1e3] px-5 py-12 text-[#151812]">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-black">Product gallery and applications</h2>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[detail.image, "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80", "https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=900&q=80"].map((src) => (
                <Image
                  key={src}
                  className="aspect-square rounded-lg object-cover"
                  src={src}
                  alt={`${detail.title} gallery`}
                  width={600}
                  height={600}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-5">
            <div className="rounded-lg border border-[#d7c797] bg-white p-5 shadow-sm">
              <h2 className="text-2xl font-black">Common use cases</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {detail.uses.map((use) => (
                  <div key={use} className="flex items-center gap-2 font-semibold"><CheckCircle2 className="text-[#2f6f4e]" size={18} /> {use}</div>
                ))}
              </div>
            </div>
            <div className="text-[#182018]">
              <InquiryForm productInterest={interest} />
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black">SEO service information</h2>
          <p className="muted-text mt-4 leading-8">
            We help homeowners, builders, contractors, architects, landscape designers, resorts, hotels, farmhouses and commercial developers source {productLabels[interest].toLowerCase()} for practical outdoor and floor stone projects. Share your city, expected area, preferred stone finish and timeline to receive a suitable quotation. All inquiries are reviewed by the team before follow-up.
          </p>
        </div>
      </section>
    </main>
  );
}

export function generateStaticParams() {
  return Object.keys(productSlugs).map((slug) => ({ slug }));
}
