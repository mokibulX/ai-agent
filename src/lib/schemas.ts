import { z } from "zod";
import { CustomerType, LeadSource, ProductInterest, ProjectType, LeadStatus } from "@/generated/prisma/enums";

export const dailyTargetSchema = z.object({
  productInterest: z.enum(ProductInterest),
  locations: z.array(z.string().min(1)).min(1),
  quantity: z.coerce.number().int().min(1).max(50),
  customerTypes: z.array(z.enum(CustomerType)).min(1),
  budgetMin: z.coerce.number().int().optional().nullable(),
  budgetMax: z.coerce.number().int().optional().nullable(),
  projectType: z.enum(ProjectType),
  notes: z.string().optional().nullable(),
});

export const leadCreateSchema = z.object({
  name: z.string().min(1),
  companyName: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  website: z.string().optional().nullable(),
  location: z.string().min(1),
  city: z.string().optional().nullable(),
  source: z.enum(LeadSource),
  sourceUrl: z.string().optional().nullable(),
  productInterest: z.enum(ProductInterest),
  customerType: z.enum(CustomerType).default("OTHER"),
  projectType: z.enum(ProjectType).default("BOTH"),
  status: z.enum(LeadStatus).default("NEW"),
  notes: z.string().optional().nullable(),
  consentStatus: z.string().default("public_or_inbound"),
  nextFollowUpAt: z.string().optional().nullable(),
});

export const inquirySchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(7),
  email: z.string().email().optional().or(z.literal("")),
  location: z.string().min(2),
  productInterest: z.enum(ProductInterest),
  projectType: z.enum(ProjectType).default("BOTH"),
  message: z.string().min(5),
  consent: z.boolean().default(false),
});

export const googleMapsSearchSchema = z.object({
  query: z.string().min(2),
  city: z.string().min(2),
  productInterest: z.enum(ProductInterest),
  customerType: z.enum(CustomerType).default("OTHER"),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});
