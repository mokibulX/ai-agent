import type { CustomerType, LeadSource, LeadStatus, ProductInterest, ProjectType } from "@/generated/prisma/enums";

export const productLabels: Record<ProductInterest, string> = {
  PAVING_STONE: "Paving stones",
  COBBLESTONE: "Cobblestones",
  FLOOR_STONE: "Floor stones",
  GARDEN_STONE: "Garden stones",
  OUTDOOR_TILE: "Outdoor tiles/stones",
  COMMERCIAL_PROJECT: "Commercial projects",
};

export const productSlugs: Record<string, ProductInterest> = {
  "paving-stones": "PAVING_STONE",
  cobblestones: "COBBLESTONE",
  "floor-stones": "FLOOR_STONE",
  "garden-stones": "GARDEN_STONE",
  "outdoor-tiles": "OUTDOOR_TILE",
};

export const statusLabels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  INTERESTED: "Interested",
  QUOTATION_SENT: "Quotation Sent",
  CONVERTED: "Converted",
  REJECTED: "Rejected",
  OPTED_OUT: "Opted Out",
};

export const sourceLabels: Record<LeadSource, string> = {
  GOOGLE_MAPS: "Google Maps",
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  WEBSITE: "Website",
  CSV_UPLOAD: "CSV upload",
  LOCAL_LISTING: "Local listing",
  CONTRACTOR_LIST: "Contractor list",
  MANUAL: "Manual",
};

export const customerTypeLabels: Record<CustomerType, string> = {
  BUILDER: "Builder",
  CONTRACTOR: "Contractor",
  ARCHITECT: "Architect",
  REAL_ESTATE_DEVELOPER: "Real estate developer",
  HOME_OWNER: "Home owner",
  LANDSCAPE_DESIGNER: "Landscape designer",
  CONSTRUCTION_COMPANY: "Construction company",
  RESORT_HOTEL: "Resort / hotel",
  FARMHOUSE: "Farmhouse",
  GARDEN_DESIGNER: "Garden designer",
  TILE_STONE_DEALER: "Tile / stone dealer",
  OTHER: "Other",
};

export const projectTypeLabels: Record<ProjectType, string> = {
  RESIDENTIAL: "Residential",
  COMMERCIAL: "Commercial",
  BOTH: "Residential + commercial",
};

export const outreachChannels = ["WhatsApp", "Email", "Instagram DM", "Facebook message", "Phone call"] as const;

export const complianceOptOutLine = "Reply STOP if you do not want further messages.";
