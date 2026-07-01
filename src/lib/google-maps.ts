import { googleMapsSearchSchema } from "@/lib/schemas";
import type { z } from "zod";

export type GooglePlaceLead = {
  name: string;
  location: string;
  city: string;
  phone?: string;
  website?: string;
  sourceUrl?: string;
  rawPayload: unknown;
};

export async function findGoogleMapsLeads(input: z.infer<typeof googleMapsSearchSchema>) {
  const parsed = googleMapsSearchSchema.parse(input);
  const key = process.env.GOOGLE_MAPS_API_KEY;

  if (!key) {
    throw new Error("GOOGLE_MAPS_API_KEY is not configured. Add an API key to search real public Google Maps places.");
  }

  const searchResponse = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.nationalPhoneNumber",
        "places.internationalPhoneNumber",
        "places.websiteUri",
        "places.googleMapsUri",
      ].join(","),
    },
    body: JSON.stringify({
      textQuery: `${parsed.query} in ${parsed.city}`,
      pageSize: parsed.limit,
      regionCode: "IN",
    }),
  });

  if (!searchResponse.ok) {
    const errorText = await searchResponse.text();
    let message = "Google Maps search failed.";
    try {
      const parsedError = JSON.parse(errorText);
      message = parsedError.error?.message || message;
    } catch {
      if (errorText) message = errorText;
    }
    throw new Error(message);
  }

  const searchData = await searchResponse.json();
  if (searchData.error?.message) {
    throw new Error(searchData.error.message);
  }

  const places = Array.isArray(searchData.places) ? searchData.places.slice(0, parsed.limit) : [];

  return places.map((place: {
    displayName?: { text?: string };
    formattedAddress?: string;
    nationalPhoneNumber?: string;
    internationalPhoneNumber?: string;
    websiteUri?: string;
    googleMapsUri?: string;
  }) => ({
    name: place.displayName?.text || "Unknown place",
    location: place.formattedAddress || parsed.city,
    city: parsed.city,
    phone: place.internationalPhoneNumber || place.nationalPhoneNumber,
    website: place.websiteUri,
    sourceUrl: place.googleMapsUri,
    rawPayload: place,
  }) satisfies GooglePlaceLead);
}
