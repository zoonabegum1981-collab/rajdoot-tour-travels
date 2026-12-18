# PRD — Rajdoot Tour & Travels

## Original Problem Statement
Build a landing page: a 3D website with e-commerce facility and customer details for enquiry that connects to WhatsApp with customer name, details and phone number, under company name "Rajdoot Tour & Travels", contact number +917006838176.

## User Choices (from clarifying questions)
- E-commerce sells: both tour packages AND cab/taxi services
- WhatsApp flow: BOTH the enquiry form (name, details, phone → WhatsApp deep link) AND a floating WhatsApp button
- Visual style: designer's choice → cinematic dark Himalayan theme, Awwwards-level craft
- Language: English
- Content: sample packages, editable later
- Brand line: "Welcome to Rajdoot Tour & Travels — Your Travel Partner"

## Architecture
- React 19 (CRA + craco) frontend at /app/frontend — single-page landing (React Router, one route), Tailwind + shadcn tokens, framer-motion reveals, Lenis momentum scrolling, canvas dust particles, 3D tilt cards, mouse-parallax hero
- FastAPI backend at /app/backend/server.py — MongoDB via motor (MONGO_URL / DB_NAME env only)
- Collections: packages, fleet (seeded on startup when empty), enquiries (leads)
- Endpoints: GET /api/packages, GET /api/fleet, POST /api/enquiries (validated), GET /api/enquiries, GET /api/
- PyObjectId/BaseDocument pattern; string ids; no raw ObjectId serialization

## Core Requirements (static)
- Cinematic dark hero with masked line-by-line kinetic headline, layered parallax mountain image, dust particles, glass fast-track quote card → WhatsApp
- Slow editorial destination marquee (◆ separators)
- Tour packages e-commerce grid: 6 sample packages with INR prices, region filter tabs, 3D tilt cards, per-package WhatsApp enquiry pre-filled with package name/price
- Cab fleet bento: Sedan / SUV / Tempo Traveller with per-km + day rates, features; interactive fare estimator (vehicle × distance × days + driver allowance) → WhatsApp booking
- Why Rajdoot: features + 3 sample testimonials
- Enquiry form: full name, phone (validated 10-digit), service type, destination, travel date, passengers, notes → saves to backend → opens wa.me/917006838176 with pre-typed message; success panel with resend + call backup
- Floating WhatsApp concierge button (pulse), sticky navbar with call + WhatsApp CTAs, footer with contact block
- Original SVG "R" monogram logo (Himalayan peak + road ribbon) as header/footer/favicon
- Fonts: Cinzel (display), Playfair Display (editorial), Plus Jakarta Sans (body), JetBrains Mono (eyebrows/rates)
- Palette: #07090E midnight, amber/saffron #F59E0B accents, himalayan cyan detail, emerald "live" signals

## Implemented (2026-12-18)
- Full backend with seed data + enquiry capture (verified via curl, save→list flow)
- All landing sections above, Lenis smooth scroll, ErrorBoundary, grain overlay, data-testids throughout
- Verified: desktop 1440 + mobile 390 screenshots, no horizontal overflow, no console errors; end-to-end form submit saves lead and opens WhatsApp

## Prioritized Backlog
- P0: none open
- P1: Admin mini-panel to edit packages/prices and view enquiries (user asked "editable later")
- P1: WhatsApp click-tracking (count wa.me opens per package)
- P2: Gallery/user photo section, Hindi language toggle, online payments for package deposits

## Notes
- Sample packages/fleet/prices/testimonials are representative content, to be replaced with real inventory
- No auth; no admin UI yet
