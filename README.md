# AI Lead Generation Platform for Stone Businesses

Full-stack Next.js platform for paving stone, cobblestone, floor stone, garden stone, outdoor tile, and commercial stone project leads.

## Included

- Admin dashboard with morning target selection.
- CRM with lead status, score, source, notes, quotation amount, and follow-up date.
- Google Maps Places API lead finder for public business listings.
- Website inquiry forms that convert inbound inquiries into CRM leads.
- Manual/CSV-ready import endpoint for Facebook, Instagram DM, WhatsApp, local listings, contractor/builder/architect lists.
- AI qualification score from 1 to 100 using OpenAI when configured, with rule-based fallback for local setup.
- AI outreach drafts for WhatsApp, email, Instagram DM, Facebook message, and phone scripts.
- AI content generator for social posts, Google Business posts, product descriptions, and ad copy.
- AI Agent mode that can search, score, save, prioritize, and prepare/send an owner WhatsApp alert for high-fit leads.
- Landing pages for paving stones, cobblestones, floor stones, garden stones, and outdoor tiles/stones.
- PostgreSQL Prisma schema, opt-out fields, and compliance-first message templates.

## Compliance Notes

This project must not create fake leads or spam people. Use only:

- Public data accessed through legal APIs such as Google Places API.
- Leads submitted through website forms, ads, WhatsApp, or social messages.
- Manual/CSV lists you have the right to use.

All outreach should be reviewed before sending and include an opt-out line such as: `Reply STOP if you do not want further messages.`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example` and fill values:

```bash
cp .env.example .env
```

3. Create a PostgreSQL database and set `DATABASE_URL`.
   Prisma 7 reads this value from `prisma.config.ts`, so `.env` must exist before `npm run db:push`.

4. Generate Prisma and push the schema:

```bash
npm run db:generate
npm run db:push
```

5. Seed starter templates:

```bash
npm run db:seed
```

6. Start development:

```bash
npm run dev
```

Open `http://localhost:3000/admin`.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string.
- `OPENAI_API_KEY`, `OPENAI_MODEL`: AI scoring/content/outreach with OpenAI.
- `GEMINI_API_KEY`, `GEMINI_MODEL`: optional Gemini test provider. If this is set, the app uses Gemini before OpenAI.
- `GOOGLE_MAPS_API_KEY`: Google Places text search and details.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CALL_NUMBER`: landing page buttons.
- `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`: ready for WhatsApp Cloud API sending.
- `FACEBOOK_PAGE_ACCESS_TOKEN`, `INSTAGRAM_ACCESS_TOKEN`: ready for official social integrations.
- `META_WEBHOOK_VERIFY_TOKEN`, `META_PAGE_ACCESS_TOKEN`, `META_GRAPH_VERSION`: Facebook/Instagram Lead Ads webhook retrieval.
- `WHATSAPP_VERIFY_TOKEN`: WhatsApp Cloud API webhook verification.
- `SOCIAL_DEFAULT_PRODUCT_INTEREST`: default product interest for social leads, such as `PAVING_STONE`.

## Main Routes

- `/`: single-page lead command center, CRM, lead finder, AI tools, inquiry form, and website sections.
- `/admin`: compatibility route that opens the same command center.
- `/products/paving-stones`
- `/products/cobblestones`
- `/products/floor-stones`
- `/products/garden-stones`
- `/products/outdoor-tiles`

## API Routes

- `POST /api/daily-target`
- `POST /api/agent/run`
- `GET, POST /api/leads`
- `POST /api/lead-finder/google-maps`
- `POST /api/lead-finder/import`
- `POST /api/ai/score`
- `POST /api/ai/content`
- `POST /api/outreach/message`
- `GET, POST /api/followups`
- `POST /api/inquiries`
- `GET, POST /api/webhooks/meta-leads`
- `GET, POST /api/webhooks/whatsapp`

## Deployment

Recommended deployment is Vercel plus managed PostgreSQL.

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add the environment variables in Vercel Project Settings.
4. Provision PostgreSQL, then run:

```bash
npm run db:push
npm run db:seed
```

5. Deploy. After deployment, connect website forms, ad forms, WhatsApp webhooks, and approved social lead exports to the API routes.

## Production Integration Notes

- Google Maps module uses Places API and stores only returned public listing data.
- Facebook/Instagram modules are structured for official lead exports or manual imports; do not scrape private messages.
- WhatsApp sending is intentionally ready-structure only; send messages through approved WhatsApp Cloud API templates after consent/review.
- AI Agent mode notifies the owner about high-fit leads; it does not automatically spam customers.
- Follow-up automation can be run by a cron job that checks open follow-ups due today and notifies the owner.
