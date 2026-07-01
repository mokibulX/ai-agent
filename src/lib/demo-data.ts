import type { CustomerType, LeadSource, LeadStatus, ProductInterest, ProjectType } from "@/generated/prisma/enums";

export type DemoLead = {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
  location: string;
  source: LeadSource;
  productInterest: ProductInterest;
  customerType: CustomerType;
  projectType: ProjectType;
  status: LeadStatus;
  score: number;
  notes: string;
  quotationAmount: number;
  createdAt: Date;
  nextFollowUpAt: Date;
};

export const demoLeads: DemoLead[] = [
  {
    id: "demo-1",
    name: "Aarav Projects",
    companyName: "Aarav Projects",
    phone: "+91 90000 00001",
    email: "purchase@example.com",
    location: "Chennai",
    source: "GOOGLE_MAPS",
    productInterest: "PAVING_STONE",
    customerType: "CONTRACTOR",
    projectType: "COMMERCIAL",
    status: "INTERESTED",
    score: 88,
    notes: "Commercial driveway and parking area requirement. Demo display only.",
    quotationAmount: 450000,
    createdAt: new Date(),
    nextFollowUpAt: new Date(),
  },
  {
    id: "demo-2",
    name: "Nandi Landscape Studio",
    companyName: "Nandi Landscape Studio",
    phone: "+91 90000 00002",
    email: "studio@example.com",
    location: "Bangalore",
    source: "CSV_UPLOAD",
    productInterest: "GARDEN_STONE",
    customerType: "LANDSCAPE_DESIGNER",
    projectType: "RESIDENTIAL",
    status: "CONTACTED",
    score: 76,
    notes: "Garden pathway materials for villa clients. Demo display only.",
    quotationAmount: 180000,
    createdAt: new Date(),
    nextFollowUpAt: new Date(Date.now() + 86400000),
  },
  {
    id: "demo-3",
    name: "Urban Nest Developers",
    companyName: "Urban Nest Developers",
    phone: "+91 90000 00003",
    email: "projects@example.com",
    location: "Hyderabad",
    source: "LOCAL_LISTING",
    productInterest: "COMMERCIAL_PROJECT",
    customerType: "REAL_ESTATE_DEVELOPER",
    projectType: "COMMERCIAL",
    status: "QUOTATION_SENT",
    score: 93,
    notes: "Apartment external paving and outdoor common area. Demo display only.",
    quotationAmount: 1250000,
    createdAt: new Date(),
    nextFollowUpAt: new Date(Date.now() + 172800000),
  },
];

export const demoTarget = {
  id: "demo-target",
  productInterest: "PAVING_STONE" as ProductInterest,
  locations: ["Chennai", "Bangalore", "Hyderabad"],
  quantity: 10,
  customerTypes: ["CONTRACTOR", "BUILDER", "ARCHITECT"] as CustomerType[],
  projectType: "BOTH" as ProjectType,
  budgetMin: 100000,
  budgetMax: 1200000,
  notes: "Find real paving stone customers today using public sources and inbound leads.",
};
