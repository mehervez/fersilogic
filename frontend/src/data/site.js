export const LOGO_URL = "https://customer-assets-rejwkqb3.emergentagent.net/job_df50a95e-e7a9-4e87-a752-c7c69bc96c9b/artifacts/62c6ffec8a47a02b_The%20Integrated%20Governance%20Prism.png";
export const PORTRAIT_URL = "https://customer-assets-0z36b82j.emergentagent.net/job_fersi-ciso--5fic8e4v/artifacts/ee3b183ab150f1a6_PKC.jfif";
export const BOOK_COVER_URL = "https://customer-assets-0z36b82j.emergentagent.net/job_fersi-ciso--5fic8e4v/artifacts/0021ecc41f0ad431_My%20Book.jfif";
export const LAUNCH_POSTER_URL = "https://customer-assets-0z36b82j.emergentagent.net/job_fersi-ciso--5fic8e4v/artifacts/2a962121c513433d_My%20Book%202.jfif";
export const BOOK_INFOGRAPHIC_URL = "https://customer-assets-0z36b82j.emergentagent.net/job_fersi-ciso--5fic8e4v/artifacts/cbcf40ead70b3019_My%20Book%201.jfif";
export const BOOK_AMAZON_URL = "https://amzn.in/d/08z4aCok";
export const BOOK_NOTION_URL = "https://notionpress.com/in/read/the-ai-shield";
export const CALENDLY_URL = "https://calendly.com/fersilogic/30min";
export const CONTACT_EMAIL = "FersiLogic@gmail.com";

export const NAV = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Industries", to: "/industries" },
  { label: "About", to: "/about" },
  { label: "Insights", to: "/insights" },
  { label: "The AI Shield", to: "/the-ai-shield" },
  { label: "Contact", to: "/contact" },
];

export { SERVICES } from "./services";

export const PILLARS = [
  { title: "Protect", text: "Reduce exposure with practical, risk-based security controls that match how your business actually works." },
  { title: "Govern", text: "Establish ownership, policies and a leadership cadence so security decisions are deliberate, not reactive." },
  { title: "Comply", text: "Meet ISO 27001, ISO 27701, ISO 42001, SOC 2 and privacy expectations with evidence that stands up to audit." },
  { title: "Build Trust", text: "Turn security into a commercial advantage that shortens due diligence and strengthens customer relationships." },
];

export const CHALLENGES = [
  { title: "Customer audits and questionnaires", text: "Large clients ask detailed security questions and nobody internally owns the answers." },
  { title: "No dedicated security leader", text: "Security sits with IT or operations, without strategy, budget clarity or board reporting." },
  { title: "Certification demands", text: "Tenders and contracts now require ISO 27001 or SOC 2, often on tight timelines." },
  { title: "Privacy and regulatory pressure", text: "Data protection obligations and client privacy clauses keep growing in scope." },
  { title: "AI adoption without guardrails", text: "Teams use AI tools faster than policies, risk assessments and accountability can keep up." },
  { title: "Third-party and vendor risk", text: "Critical suppliers and cloud providers extend your risk beyond your own walls." },
];

export const INDUSTRIES = [
  { title: "IT Services & Consulting", text: "ISO 27001 and SOC 2 readiness, customer security audits, third-party risk, endpoint security and security monitoring for delivery operations." },
  { title: "ITES & BPO", text: "Data protection, privileged access, endpoint controls, monitoring, incident preparedness and customer compliance across large operations teams." },
  { title: "Software & SaaS", text: "Cloud security governance, vulnerability management, customer assurance, secure development and SOC 2 readiness that unlocks enterprise sales." },
  { title: "SMEs & Growing Businesses", text: "Affordable security leadership, foundational controls, endpoint protection, vulnerability management and incident preparedness that scale with you." },
  { title: "Cloud & Technology Providers", text: "Shared-responsibility clarity, log management, security monitoring, vendor risk and the assurance reporting your customers expect." },
  { title: "AI-enabled Organisations", text: "AI governance, privacy, AI vendor risk, security monitoring and ISO 42001 readiness for products and internal use." },
];

export const PACKAGES = [
  {
    name: "Security Foundation", cadence: "Fixed-scope assessment",
    text: "For organisations seeking a clear view of their current cybersecurity posture.",
    items: ["Security maturity assessment", "Risk and control review", "Governance assessment", "Security operations review", "Vulnerability management process review", "Endpoint security posture review", "Executive summary", "Prioritised action roadmap"],
  },
  {
    name: "Compliance & Security Improvement", cadence: "Project or milestone fee",
    text: "For organisations preparing for certification, customer audits or operational security improvement.",
    items: ["ISO and SOC 2 gap assessment", "Risk and control mapping", "Policy and documentation guidance", "Evidence framework", "Security operations improvement recommendations", "Vulnerability remediation governance", "Endpoint security improvement roadmap", "Readiness report"],
  },
  {
    name: "Fractional CISO & Security Advisory Partnership", cadence: "Monthly retainer", featured: true,
    text: "For organisations requiring ongoing security leadership and operational improvement.",
    items: ["Virtual CISO leadership", "Security strategy and roadmap", "Governance and risk oversight", "Executive reporting", "Third-party risk management", "Incident preparedness", "Security operations oversight", "Vulnerability management governance", "Endpoint security posture reviews", "Continuous improvement reviews"],
  },
];

export const PACKAGES_SECTION_TEXT =
  "Every engagement is scoped to your size, risk profile and assurance goals. Packages are advisory; technical implementation, 24/7 monitoring and managed security services are not included unless explicitly agreed. Scope and resource availability are defined in each proposal. Request a tailored proposal.";

export const MARQUEE = ["Virtual CISO", "ISO 27001", "ISO 27701", "ISO 42001", "SOC 2", "Privacy", "AI Governance", "Security Operations", "SIEM & Log Management", "Vulnerability Management", "Endpoint Security", "Third-Party Risk", "Internal Audit"];

export const BENTO_SPAN_ADDITIONS = {
  "security-operations": "lg:col-span-2",
  "siem-log-management": "lg:col-span-2 bg-[#F3F6F9]",
  "vulnerability-management": "lg:col-span-2 bg-[#F3F6F9]",
  "endpoint-security": "lg:col-span-2",
};

export const BENTO_TITLE = "Ten practices. One accountable security partner.";

export const HOME = {
  hero: {
    headline: "Strategic Cybersecurity. Operational Resilience. Digital Trust.",
    sub: "Cybersecurity leadership, governance, compliance and security operations expertise to help businesses strengthen their defences, reduce risk and build customer confidence.",
    support: "From Virtual CISO leadership and compliance readiness to security monitoring, vulnerability management and endpoint security advisory, FersiLogic delivers practical cybersecurity solutions aligned with business objectives.",
    primaryCta: "Book a Security Consultation",
    secondaryCta: "Explore Our Services",
  },
  trustNote: "Keep the existing metrics only where accurate. Label the years figure \"27+ years, Parvez Chhapgar\". Show no combined team experience figure until verified.",
  team: {
    eyebrow: "The FersiLogic team",
    title: "One Cybersecurity Partner. Complementary Areas of Expertise.",
    cards: [
      { heading: "Strategic Cybersecurity Leadership", name: "Parvez Chhapgar", text: "Virtual CISO, governance, risk, compliance, privacy and AI governance.", cta: "Meet Parvez", to: "/about#parvez" },
      { heading: "Security Operations & Technical Advisory", name: "Sudhakar Mani", text: "SIEM, log management, vulnerability management, endpoint security and monitoring advisory.", cta: "Meet Sudhakar", to: "/about#sudhakar" },
    ],
  },
  teamIntro: {
    eyebrow: "Leadership and operations, together",
    title: "From security strategy to operational improvement.",
    text: "FersiLogic brings together cybersecurity leadership, governance, compliance and technical security advisory. Clients can start with a security assessment, build governance and audit readiness, and improve day-to-day security operations, all with one accountable advisory partner.",
  },
  services: {
    eyebrow: "Advisory services",
    title: "Ten practices. One accountable security partner.",
    note: "Group visually as: Leadership & Governance (Virtual CISO, ISO & Compliance, SOC 2, Privacy, AI Governance, Audit & Risk) and Security Operations & Technical Advisory (Security Operations, SIEM & Log Management, Vulnerability Management, Endpoint Security).",
  },
};

export const TIME_SLOTS = ["09:00 - 11:00", "11:00 - 13:00", "14:00 - 16:00", "16:00 - 18:00", "Flexible"];
