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

## Known issues
- Enquiry emails not delivered: Emergent email returned insufficient_credits then rate_limited.
- Platform ingress rewrites auth cookies to SameSite=None; Partitioned (CSRF mitigated by JSON-only bodies + CORS allowlist).

## Backlog
- P0: Founder photo, AI Shield cover, book synopsis/purchase links, about career highlights, legal placeholders.
- P1: Calendly inline embed, SEO meta per page/sitemap, workshop enquiry page.
- P2: Case studies, newsletter, downloadable checklists.
