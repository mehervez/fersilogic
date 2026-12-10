// Sudhakar Mani profile for About.jsx. Nothing here may be invented.

// Each section carries a `status`:
//   "confirmed"   -> render as normal.
//   "draft"       -> render with a visible "Draft" badge (proposed positioning, not yet approved).
//   "unconfirmed" -> render ONLY the placeholder text, never the underlying value.
//                    Platform and credential names below are held for reference but must not appear
//                    on public pages until Sudhakar confirms the nature of his experience.

// Before go-live, either fill every "unconfirmed" field or hide the Sudhakar card behind a flag so
// "[TO BE CONFIRMED BY SUDHAKAR]" text is not visible to the public.

export const TBC = "[TO BE CONFIRMED BY SUDHAKAR]";

const PUBLIC_BASE =
  typeof window !== "undefined" && window.location.hostname.endsWith(".github.io")
    ? "/fersilogic"
    : "";

export const TEAM_SECTION = {
  pageHeadline: "Experienced Leadership. Complementary Technical Expertise.",
  pageIntro: "FersiLogic brings together cybersecurity leadership, governance, compliance and technical security advisory to help organizations address evolving cyber risks through practical, business-aligned solutions.",
  combinedHeading: "From Boardroom Strategy to Operational Security.",
  combinedParvez: "Parvez focuses on security leadership, governance, risk, privacy and compliance.",
  combinedSudhakar: "Sudhakar complements this with security operations, monitoring, vulnerability management and endpoint security advisory.",
  combinedTogether: "Together, the FersiLogic team can support clients through security assessment, governance, operational improvement, audit readiness and continuous security programme development.",
  // About.jsx anchors: <section id="parvez"> around the existing founder block, <section id="sudhakar"> around the new card.
};

export const SUDHAKAR = {
  id: "sudhakar",
  name: "Sudhakar Mani",
  role: "Security Operations & Technical Security Advisor",

  photo: { status: "confirmed", url: `${PUBLIC_BASE}/sudhakar-mani.jpg?v=20261210`, alt: "Portrait of Sudhakar Mani" },
  linkedin: { status: "unconfirmed", url: null },

  summary: {
    status: "confirmed",
    label: "Role At FersiLogic",
    text: "Sudhakar Mani contributes a technical security and security operations perspective to the FersiLogic advisory practice. His focus is on helping organisations improve security visibility and operational readiness through advisory work in security monitoring, log management, vulnerability management and endpoint security.",
  },

  yearsOfExperience: { status: "unconfirmed", value: null, placeholder: TBC },

  employment: {
    status: "confirmed",
    current: { title: null, organisation: null, placeholder: TBC },
    previous: [],
    placeholder: TBC,
  },

  advisoryAreas: {
    status: "confirmed",
    label: "Areas of expertise",
    items: [
      "SIEM and log management advisory",
      "Security monitoring maturity",
      "Security event analysis and investigation workflows",
      "Vulnerability management",
      "Endpoint security posture assessment",
      "Security operations processes",
      "Incident triage and escalation workflows",
      "Security reporting and remediation tracking",
    ],
  },

  technicalSkills: { status: "unconfirmed", items: [], placeholder: TBC },

  toolsAndPlatforms: {
    status: "unconfirmed",
    items: [
      { name: "Sumo Logic", experience: null },
      { name: "Symantec Endpoint Protection", experience: null },
    ],
    placeholder: TBC,
  },

  certifications: {
    status: "unconfirmed",
    items: [
      { name: "Sumo Logic Fundamentals Certified", issuer: "Sumo Logic", validity: "RECONFIRM CURRENT VALIDITY", verified: false },
      { name: "Broadcom Technical Specialist, Symantec Endpoint Protection 14", issuer: "Broadcom", validity: null, verified: false },
    ],
    placeholder: TBC,
  },

  training: {
    status: "unconfirmed",
    items: [
      { name: "Vulnerability Management (learning credential)", provider: "LetsDefend", type: "training", verified: false },
      { name: "CISM preparation modules (governance, risk management, security programmes)", provider: null, type: "preparation-only", note: "Preparation modules only. NOT a completed CISM certification.", verified: false },
      { name: "CISSP preparation modules (security architecture, IAM, assessment and testing)", provider: null, type: "preparation-only", note: "Preparation modules only. NOT a completed CISSP certification.", verified: false },
    ],
    placeholder: TBC,
  },

  projectExperience: { status: "unconfirmed", items: [], placeholder: TBC },
  achievements: { status: "unconfirmed", items: [], placeholder: TBC },
  professionalAssociation: { status: "unconfirmed", value: "Sumo Logic (association to be confirmed)", placeholder: TBC },
};
