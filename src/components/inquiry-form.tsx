"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import type { ProductInterest } from "@/generated/prisma/enums";

export function InquiryForm({ productInterest }: { productInterest: ProductInterest }) {
  const [status, setStatus] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("Sending...");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        location: form.get("location"),
        productInterest,
        projectType: form.get("projectType"),
        message: form.get("message"),
        consent: form.get("consent") === "on",
      }),
    });
    setStatus(response.ok ? "Inquiry received. Our team will review and respond." : "Inquiry form needs database setup before it can save leads.");
  }

  return (
    <form onSubmit={submit} className="card grid gap-3 p-5 text-[#182018]">
      <h2 className="text-2xl font-black text-[#182018]">Get quotation</h2>
      <input className="field" name="name" placeholder="Name" required />
      <input className="field" name="phone" placeholder="Phone / WhatsApp" required />
      <input className="field" name="email" placeholder="Email" />
      <input className="field" name="location" placeholder="Project location" required />
      <select className="field" name="projectType" defaultValue="BOTH">
        <option value="RESIDENTIAL">Residential</option>
        <option value="COMMERCIAL">Commercial</option>
        <option value="BOTH">Residential + commercial</option>
      </select>
      <textarea className="field min-h-28" name="message" placeholder="Tell us area size, product, timeline, or site details" required />
      <label className="flex items-start gap-2 text-sm text-[#666f62]">
        <input className="mt-1" name="consent" type="checkbox" />
        I agree to be contacted about this inquiry. I can opt out anytime.
      </label>
      <button className="btn btn-primary"><Send size={17} /> Send inquiry</button>
      {status ? <p className="text-sm font-semibold text-[#2f6f4e]">{status}</p> : null}
    </form>
  );
}
