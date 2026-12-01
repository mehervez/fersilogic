# FersiLogic – PRD

## Original problem statement
Build a premium, modern, responsive, conversion-focused cybersecurity consulting website for FersiLogic, a Virtual CISO and Cybersecurity Advisory practice led by Parvez Chhapgar. Objectives: generate vCISO, ISO 27001/27701/42001, SOC 2, privacy, AI governance, audit/risk/third-party risk engagements; promote the book The AI Shield and awareness workshops. Tagline: Security Leadership. Business Confidence. Digital Trust. 27+ yrs experience. Palette #10243D, #1F4265, #D5AE68, #FFFFFF, #F3F6F9; Inter-like typography; premium, restrained, accessible; no hacker clichés. Routes: / /services /virtual-ciso /iso-compliance /soc2 /privacy /ai-governance /audit-risk /industries /about /insights /the-ai-shield /contact /privacy-notice /terms. Sticky header with BOOK A CONSULTATION CTA. Homepage: hero, trust strip, challenges, 4 pillars, 6 services, industries, 3 packages, founder, book, insights, final CTA, footer. Use attached logo.

User choices: enquiries saved to DB + email to FersiLogic@gmail.com; DB-backed insights with admin editor; packages without prices ("Request a proposal"); contact form with preferred date/time + Calendly https://calendly.com/fersilogic/30min; founder photo & book cover to be uploaded later.

## Architecture
- React (CRA) + framer-motion + lenis; FastAPI + MongoDB; JWT httpOnly cookie admin auth (seeded admin); Emergent managed email (Resend) for enquiry notifications.
- Collections: users, login_attempts, articles, enquiries.

## Implemented (2026-11-28)
- All 15 routes + /insights/:slug, /admin/login, /admin (enquiries list w/ status, articles CRUD editor).
- Kinetic masked hero, 3D parallax hex shield visual, editorial marquee, bento services, scroll reveals, smooth scrolling, favicon SVG.
- Enquiry form with date/time, package/service prefill, consent, per-IP rate limit, owner email notification (background).
- Security audit (2026-11-28): invalid ObjectId 500s → 404; spoofable X-Forwarded-For rate-limit bypass fixed; brute-force lockout keyed on real client IP; security headers + no-store on auth/admin; FastAPI docs disabled.

## Implemented (2026-11-28, iteration 2)
- Founder portrait and The AI Shield cover (user uploads, public asset URLs in src/data/site.js) replace placeholders.
- Calendly inline iframe embed on /contact (#book-a-slot) with new-tab fallback link.
- ISO 27001:2022 readiness checklist lead magnet: backend/checklist_pdf.py (reportlab, 66 checkpoints, draft content), POST /api/checklist/request (company email only, consent, 10/h per IP, lead upsert in `leads`), GET /api/checklist/download?token= (1h signed token), admin "Checklist leads" tab (GET/DELETE /api/admin/leads). Offer shown on home and /iso-compliance, footer link.
- Independent test pass: /app/test_reports/iteration_1.json (33/33 backend, frontend 100%, security audit fixes verified). Tests: /app/backend/tests/backend_test.py.
- Redeploy to https://fersi-ciso.emergent.host queued after tests.

## Implemented (2026-12-01, iteration 3) - PREVIEW ONLY, not yet redeployed
- Checklist emails: visitor gets 7-day download link, owner gets lead alert (background, 1 visitor email per address per 24h per kind, one retry on 429). Lead stores email_status / owner_alert.
- Readiness quiz /iso-27001-readiness: GET /api/quiz, POST /api/quiz/submit (20 answers 0-2, company email gate), score/band/areas saved on lead, shown in admin leads tab, emailed to visitor + owner.
- The AI Shield page: synopsis, 3 themes, launch block (The Prompt Pune 2026), Buy on Amazon / Notion Press; home Buy now button.
- About: career highlights + certifications (CISA, CC, ISO 27001/27701/42001 Lead Auditor - Lead Auditor assumed for all three ISO standards, confirm with user).
- Tests: /app/test_reports/iteration_2.json (47/47 backend, frontend 100%).

## Implemented (2026-12-01, iteration 4) - PREVIEW ONLY
- Detailed service cards (focus-area tags) and 6 service pages rebuilt: business problem, description, scope, deliverables, approach, benefits, FAQ accordion, consultation CTA. Content in frontend/src/data/services.js. Tested: /app/test_reports/iteration_3.json (frontend 100%).

## Implemented (2026-12-01, iteration 5) - PREVIEW ONLY
- Launch poster image (user upload, LAUNCH_POSTER_URL in data/site.js) added to the Official book launch block on /the-ai-shield; opens full size on click. Self-tested by screenshot.

## Implemented (2026-12-01, iteration 6) - redeploy queued
- Reader reviews (collection `reviews`, admin tab "Book reviews", GET /api/reviews, /api/admin/reviews CRUD, soft delete); 3 latest published shown in /the-ai-shield hero; hidden when empty.
- Launch gallery (collection `gallery`, Emergent object storage via backend/storage.py, admin tab "Launch gallery", POST/PATCH/DELETE /api/admin/gallery, public GET /api/gallery and /api/gallery/{id}/image; images re-encoded to JPEG max 1600px); hidden when empty.
- Legal pages final wording (draft by agent; India law, courts of Pune; entity named "FersiLogic - Cybersecurity Advisory, Pune, India" since no registered name/address supplied; states 24-month retention which is NOT enforced in code).
- Tests: /app/test_reports/iteration_4.json (76/76 backend, frontend 100%). Routes live in backend/book_routes.py.

## Implemented (2026-12-01, iteration 7)
- Retention cleanup: .emergent/crons.yml (daily 02:30 IST) -> POST /api/cron/retention-cleanup (Bearer WEBHOOK_CRON_SECRET, idempotent via cron_runs, background hard delete of enquiries by created_at and leads by updated_at older than 730 days). GET /api/admin/retention + note in admin dashboard.
- Reader review form: /the-ai-shield/review -> POST /api/reviews/submit (unpublished, source=reader, 3/24h per IP, owner email alert); admin Approve button in Book reviews tab.
- Tests: /app/test_reports/iteration_5.json (20/20 new tests; full suite has rate-limit flakes when run together, pass in isolation).

## Implemented (2026-12-01, iteration 8) - PREVIEW ONLY
- Book infographic image (BOOK_INFOGRAPHIC_URL in data/site.js) added at the top of "What you will learn" on /the-ai-shield, above the three theme cards; opens full size on click. Screenshot-checked only.
- URL rename request: emergent.host subdomain cannot be renamed (support); custom domain is the route. If linked, set PUBLIC_HOST in backend env so emailed links use it.

## Known issues
- Email provider accepted sends (202) in a single smoke test but returned 429 rate limits under test bursts; inbox delivery to the owner address not confirmed.
- Platform ingress rewrites auth cookies to SameSite=None; Partitioned. CORS is "*" (deployment requirement).
- API responses expose `_id` rather than `id` (frontend reads `_id`).
- GitHub: user must connect themselves.

## Backlog
- P0: redeploy to production; user review of checklist/quiz wording and certifications wording; legal page placeholders.
- P1: SEO meta/sitemap, workshop enquiry page, ISBN on book page.
- P2: case studies, newsletter, more gated resources (SOC 2, ISO 42001), split server.py into routers.
