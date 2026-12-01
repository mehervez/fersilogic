import { PageHero } from "@/components/site/PageHero";
import { CONTACT_EMAIL } from "@/data/site";

const PRIVACY = [
  ["Who we are", `FersiLogic – Cybersecurity Advisory ("FersiLogic", "we", "us"), based in Pune, India, provides cybersecurity, compliance, privacy and AI governance advisory services. FersiLogic decides how and why the personal information described in this notice is used. You can reach us at ${CONTACT_EMAIL}.`],
  ["Information we collect", "Consultation enquiries: your name, work email, company, role, service or package of interest, preferred date and time, and your message. Checklist downloads and the ISO 27001 readiness quiz: your name, company email, company and, for the quiz, your answers and resulting score. Bookings: if you book a call through the embedded calendar, the details you enter are collected by Calendly and shared with us. Book reviews: if you submit a review of The AI Shield, your name, optional role or city, rating and review text, which are published only after our approval. Technical data: your IP address is recorded with form submissions to protect the website from abuse. We do not ask for sensitive personal information and request that you do not include it in messages."],
  ["How we use it", "We use your information to respond to enquiries, arrange and hold consultations, send the resource or results you requested, follow up about that request, deliver services you engage us for, and keep the website secure. We do not sell your personal information and we do not use it for automated decisions that affect you."],
  ["Why we are allowed to use it", "We rely on your consent, which you give when you tick the consent box and submit a form, and on our legitimate interest in running and protecting our business and responding to people who contact us. You may withdraw consent at any time by emailing us; this does not affect use that took place before withdrawal."],
  ["Sharing", "We share information only with service providers that help us operate this website and communicate with you: website hosting and database services, an email delivery service, and Calendly for scheduling. They may process information only on our instructions or under their own published privacy terms. Some of these providers operate outside India. We may also disclose information where the law requires it."],
  ["Cookies", "This website does not use advertising or analytics cookies. A sign-in cookie is used only for the site administrator. The embedded Calendly booking calendar is provided by a third party and may set its own cookies when it loads."],
  ["Retention", "Enquiries, checklist requests and quiz results held on this website are deleted automatically 24 months after they were submitted or last updated. If you become a client, records of the engagement are kept separately for the period required by the engagement and by law. Reader reviews you submit are kept until you ask us to remove them. IP addresses recorded for abuse prevention are kept with the associated record."],
  ["Security", "We apply technical and organisational measures appropriate to the information we hold, including encrypted connections, access restricted to authorised persons and regular review of our controls. No method of transmission or storage is completely secure, and we will notify affected individuals and authorities of a personal data breach where the law requires."],
  ["Your rights", `Subject to applicable law, including India's Digital Personal Data Protection Act, 2023 and, where it applies, the GDPR, you may ask us for access to your personal information, correction or erasure of it, withdrawal of consent, and to nominate another person to exercise your rights. Email ${CONTACT_EMAIL} and we will respond within 30 days.`],
  ["Complaints", `If you have a concern about how we handle your information, please contact us first at ${CONTACT_EMAIL} so we can resolve it. If you are not satisfied with our response, you may complain to the data protection authority that has jurisdiction over you.`],
  ["Children", "This website and our services are intended for businesses and professionals. We do not knowingly collect personal information from anyone under 18."],
  ["Updates", "We may update this notice from time to time. The latest version, with its date, will always be available on this page."],
];

const TERMS = [
  ["Use of this website", "This website is operated by FersiLogic – Cybersecurity Advisory, Pune, India. It provides general information about FersiLogic and its services. By using the website you agree to these terms. If you do not agree, please do not use it."],
  ["No professional advice", "Content on this website, including insights, articles, the ISO 27001 readiness checklist and the readiness quiz and its score, is for general information only. It does not constitute professional, legal, audit or compliance advice for your specific circumstances, and it is not a substitute for a formal assessment. A readiness score is an indication based on your own answers and does not guarantee certification or any audit outcome."],
  ["Engagements", "Advisory services are provided only under a separate written agreement or statement of work, which takes precedence over these terms. Submitting an enquiry or booking a consultation does not create a client relationship."],
  ["Acceptable use", "You agree not to misuse the website, including by attempting to gain unauthorised access, interfering with its operation, submitting false or another person's details, or using automated means to submit forms or copy content."],
  ["Intellectual property", "All content, branding and materials on this website, including downloadable resources and materials relating to The AI Shield, belong to FersiLogic or its licensors. You may download resources for your own organisation's internal use. You may not resell, republish or redistribute them without written permission."],
  ["Third-party links and services", "The website links to or embeds services operated by others, such as Calendly, Amazon and Notion Press. Book purchases are made with those retailers under their own terms. We are not responsible for third-party websites or services."],
  ["Availability", "We aim to keep the website available and accurate but provide it on an \"as is\" basis, without warranties of any kind, and may change or withdraw content at any time."],
  ["Limitation of liability", "To the extent permitted by law, FersiLogic is not liable for any indirect or consequential loss, or for any loss arising from reliance on information or resources published on this website. Nothing in these terms limits liability that cannot be limited by law."],
  ["Privacy", "Our use of personal information is described in the Privacy Notice on this website."],
  ["Governing law", "These terms are governed by the laws of India. The courts of Pune, Maharashtra have exclusive jurisdiction over any dispute arising from these terms or your use of this website."],
  ["Changes to these terms", "We may update these terms from time to time. Continued use of the website after an update means you accept the revised terms."],
  ["Contact", `Questions about these terms can be sent to ${CONTACT_EMAIL}.`],
];

const Legal = ({ title, items, testid }) => (
  <div data-testid={testid}>
    <PageHero eyebrow="Legal" title={title} text="Last updated: 1 December 2026" />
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
