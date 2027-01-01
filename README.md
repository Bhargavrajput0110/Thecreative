# THE CREATIVE SOCIAL HOUSE — AI-Powered Agency Platform, Lead CRM & Headless CMS

A production-deployed full-stack web platform, **AI/ML Lead Intelligence CRM**, **Autonomous Geospatial Lead Finder**, and **Live Headless CMS** built for **The Creative Social House** (Vadodara, India).

## Core Architecture

- **Frontend:** React 19, TypeScript, Tailwind CSS, Framer Motion, HTML5 Canvas (`VenomTransition`), lazy-loaded `/admin` workspace.
- **Serverless Backend (Vercel Node.js Functions):**
  - `api/leads.js` — Lead capture (`POST`), CRM pipeline updates (`PATCH`), deletion (`DELETE`), and activity timeline logging.
  - `api/_lib/leadIntelligence.js` — 6-feature Logistic/Sigmoid Lead Scoring Classifier ($\sigma(z) = \frac{1}{1+e^{-z}}$), Explainable AI (XAI) factor breakdown, NLP lexical intent & urgency detection, and Generative AI pitch synthesis.
  - `api/ai-pitch.js` — Personalized WhatsApp pitch, cold email, and 3-point campaign strategy generator (Gemini 2.5 Flash + deterministic NLP fallback).
  - `api/lead-finder.js` — Autonomous local business prospecting via OpenStreetMap Nominatim + Overpass API (with optional Google Places API upgrade), ML ranking, and CRM deduplication.
  - `api/cms.js` & `api/upload-media.js` — Live Headless CMS config & direct Cloudflare R2 media uploader (server proxy + S3 presigned URLs).
  - `api/admin-auth.js` — Timing-safe password check with HMAC-SHA256 stateless Bearer tokens.
- **Cloud Storage & Media CDN:** Cloudflare R2 (`@aws-sdk/client-s3`) with `ffmpeg` perceptual compression (`~270 MB → ~20 MB`, `+faststart` streaming).

## Running Locally

```bash
npm install
npm run dev
```

### Run ML Model Evaluation Suite

```bash
node scripts/evaluate-lead-model.mjs
```

## Required Production Environment Variables

Configure these in Vercel → Project Settings → Environment Variables:

- `VITE_R2_PUBLIC_URL`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET_NAME`
- `ADMIN_PASSWORD`
- *(Optional)* `GEMINI_API_KEY` — enables Gemini 2.5 Flash for `/api/ai-pitch`
- *(Optional)* `GOOGLE_PLACES_API_KEY` — upgrades `/api/lead-finder` to Google Places

## Contributors (3rd Year CSE — AI/ML Track)

- **Bhargav Rajput (`@Bhargavrajput0110`)** — Full-Stack Architecture, Autonomous Geospatial Lead Finder, Headless CMS, Cloud R2 Pipeline & Deployment
- **Riddhi Pandya (`@riddhipandyawork-create`)** — AI/ML Lead Scoring Classifier (Sigmoid + XAI), NLP Intent Extraction, Generative AI Pitch Engine, Model Evaluation & CRM Analytics
