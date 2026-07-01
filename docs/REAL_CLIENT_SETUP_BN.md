# Real Client Lead Setup Guide

এই platform নিজে থেকে fake customer বানাবে না। Real client details পেতে legal/public source connect করতে হবে।

## Minimum Live Setup

`.env` file-এ এগুলো লাগবে:

```env
DATABASE_URL="your-supabase-postgres-url"
AUTH_SECRET="long-random-secret"
ADMIN_EMAIL="your-admin-email"
ADMIN_PASSWORD="your-admin-password"

GEMINI_API_KEY="your-gemini-key"
GEMINI_MODEL="gemini-2.5-flash"

GOOGLE_MAPS_API_KEY="your-google-maps-api-key"
NEXT_PUBLIC_WHATSAPP_NUMBER="+91yourwhatsapp"
NEXT_PUBLIC_CALL_NUMBER="+91yourcallnumber"
```

## Real Lead Sources

1. Google Maps
   - Use public Google Places API.
   - Search examples: `builders Chennai`, `architects Bangalore`, `landscape designers Hyderabad`, `resorts farmhouse construction`, `tile stone dealers`.
   - Review before outreach.

2. Website landing pages
   - Share product pages in WhatsApp, Facebook, Instagram, Google Business, and ads.
   - Inquiries save into CRM when Supabase is connected.

3. Facebook / Instagram
   - Use official lead ads export or manually import DMs with permission/context.
   - Do not scrape private data.

4. WhatsApp
   - Use business WhatsApp number on landing pages.
   - Import real inquiries manually or connect WhatsApp Cloud API later.

5. Local lists
   - Upload contractor, builder, architect, dealer lists that you have the right to use.

## What This Platform Can Do

- Store real lead details.
- Find public business listings through Google Maps API.
- Score lead quality from 1 to 100.
- Draft WhatsApp/email/social messages.
- Track follow-ups and quotation status.
- Show product demand and source performance.

## What It Cannot Guarantee

- It cannot guarantee customers.
- It should not spam.
- It should not invent phone numbers, emails, or fake leads.
