import { PageHero } from "@/components/site/PageHero";
import { CONTACT_EMAIL } from "@/data/site";

const PRIVACY = [
  ["Who we are", "FersiLogic – Cybersecurity Advisory (\"FersiLogic\", \"we\") provides cybersecurity, compliance, privacy and AI governance advisory services. [Placeholder: registered business name and address]."],
  ["Information we collect", "When you submit an enquiry we collect the details you provide, such as your name, work email, company, role, service of interest, preferred meeting time and message. Basic technical data (such as IP address) may be logged to protect the website from abuse."],
  ["How we use it", "We use your information to respond to your enquiry, arrange consultations, provide requested services and maintain records of our business communications. We do not sell your personal information."],
  ["Sharing", "We share information only with service providers that help us operate this website and communicate with you (for example hosting, email delivery and scheduling tools), under appropriate confidentiality obligations."],
  ["Retention", "We keep enquiry information only as long as needed for the purposes above or as required by law."],
  ["Your rights", `Depending on applicable law, you may request access to, correction of, or deletion of your personal information. Contact us at ${CONTACT_EMAIL}.`],
  ["Updates", "We may update this notice from time to time. The latest version will always be available on this page."],
];

const TERMS = [
  ["Use of this website", "This website provides general information about FersiLogic and its services. By using it, you agree to these terms."],
  ["No professional advice", "Content on this website, including insights and articles, is for general information only and does not constitute professional, legal or compliance advice for your specific circumstances."],
  ["Engagements", "Advisory services are provided under a separate written agreement or statement of work, which takes precedence over these terms."],
  ["Intellectual property", "All content, branding and materials on this website, including materials relating to The AI Shield, belong to FersiLogic or its licensors and may not be reproduced without permission."],
  ["Limitation of liability", "To the extent permitted by law, FersiLogic is not liable for any loss arising from reliance on information published on this website."],
  ["Governing law", "[Placeholder: governing law and jurisdiction]."],
  ["Contact", `Questions about these terms can be sent to ${CONTACT_EMAIL}.`],
];

const Legal = ({ title, items, testid }) => (
  <div data-testid={testid}>
    <PageHero eyebrow="Legal" title={title} text="Last updated: 28 November 2026" />
    <section className="max-w-3xl mx-auto px-5 sm:px-8 py-20 space-y-10">
      {items.map(([h, p]) => (
        <div key={h}>
          <h2 className="font-display text-2xl font-bold text-[#10243D]">{h}</h2>
          <p className="mt-3 text-[#4A5D75] leading-relaxed">{p}</p>
        </div>
      ))}
    </section>
  </div>
);

export const PrivacyNoticePage = () => <Legal title="Privacy Notice" items={PRIVACY} testid="privacy-notice-page" />;
export const TermsPage = () => <Legal title="Terms of Use" items={TERMS} testid="terms-page" />;
