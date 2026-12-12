# EastQuest Africa

**Tagline:** Earn Your Adventure Across East Africa  
**Countries:** Kenya, Tanzania, Uganda, Rwanda, Burundi, and expert-led South Sudan.

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (no API keys required in `DEMO` mode):
   ```bash
   cp .env.example .env
   ```
3. Start full-stack server (Express + WebSockets + Vite on port 3000):
   ```bash
   npm run dev
   ```
4. Run unit & end-to-end verification tests:
   ```bash
   npm test
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Switching from `DEMO` to `LIVE` Mode

All external providers sit behind adapter boundaries in `server/services/`:
- **AI Safari Assistant & Wildlife Identifier (`server/services/ai.ts`)**: Set `AI_PROVIDER_MODE=LIVE` and provide `GEMINI_API_KEY` (server-only, never exposed to client).
- **Payments (`server/services/payments.ts`)**: Set `PAYMENT_PROVIDER_MODE=LIVE` and configure `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `FLUTTERWAVE_SECRET_KEY`, `STRIPE_SECRET_KEY`, `MTN_MOMO_API_KEY`, `AIRTEL_MONEY_CLIENT_ID`, and `PAYMENT_WEBHOOK_SECRET`.
- **PostgreSQL + PostGIS Migration**: Schema blueprint provided in `prisma/schema.prisma`. Set `DATABASE_URL` and run Prisma migrations to switch from the atomic JSON store (`data/eastquest.json`).

## Implemented Highlights

- **Adventure Passport**: 66 seeded stamps across 6 nations, 4 anti-cheat verification methods (`GEOFENCE`, `GUIDE_QR` HMAC tokens, `EXIF_PHOTO`, `BOOKING`), auditable XP ledger, 4 progression tiers (`Explorer`, `Pathfinder`, `Adventurer`, `Legend of East Africa`).
- **Live Migration & Sightings**: Confidence-scored community & guide reports over WebSockets, Mara–Serengeti seasonality, automatic 12km grid blurring & 48-hour public delay for rhino/pangolin poaching-risk species.
- **Explorer Matchmaking Quiz, AI Safari Assistant & Wildlife Identifier**: 12-question archetype quiz, Zod-validated itinerary planner with DB-computed pricing, and honest low-confidence vision identifier.
- **Local Hero Guides, Cultural Hosts & Extreme Adventures**: Direct M-Pesa/Card/MoMo/Airtel deposit bookings, transparent Community Benefit %, and e-signed extreme waivers.
- **Offline SunCalc & PWA**: Offline golden/blue hour solar compass, installable PWA manifest & service worker, Low-Bandwidth Lite Mode, EN/SW/FR i18n, and KES/TZS/UGX/RWF/USD currency switching.
