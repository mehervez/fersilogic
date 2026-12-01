import { Link } from "react-router-dom";
import { Mail, CalendarDays } from "lucide-react";
import { Logo } from "./Logo";
import { SERVICES, CALENDLY_URL, CONTACT_EMAIL } from "@/data/site";

const Col = ({ title, links }) => (
  <div>
    <p className="eyebrow text-[#D5AE68] mb-5">{title}</p>
    <ul className="space-y-3">
      {links.map(([label, to]) => (
        <li key={to}><Link to={to} data-testid={`footer-link-${to.replace(/\//g, "") || "home"}`} className="link-underline text-slate-300 hover:text-white text-sm">{label}</Link></li>
      ))}
    </ul>
  </div>
);

export const Footer = () => (
  <footer data-testid="site-footer" className="relative bg-[#0B1B2E] text-white overflow-hidden">
    <div className="absolute inset-0 hex-grid opacity-60 pointer-events-none" />
    <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-10">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo dark testid="footer-logo" />
          <p className="mt-6 text-slate-300 text-sm leading-relaxed max-w-sm">Security Leadership. Business Confidence. Digital Trust. Virtual CISO and cybersecurity advisory led by Parvez Chhapgar.</p>
          <div className="mt-8 space-y-3 text-sm">
            <a href={`mailto:${CONTACT_EMAIL}`} data-testid="footer-email-link" className="flex items-center gap-3 text-slate-200 hover:text-[#D5AE68]"><Mail size={16} />{CONTACT_EMAIL}</a>
            <a href={CALENDLY_URL} target="_blank" rel="noreferrer" data-testid="footer-calendly-link" className="flex items-center gap-3 text-slate-200 hover:text-[#D5AE68]"><CalendarDays size={16} />Schedule a 30-minute call</a>
          </div>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-10">
          <Col title="Services" links={SERVICES.map((s) => [s.title, `/${s.slug}`])} />
          <Col title="Company" links={[["About Parvez", "/about"], ["ISO 27001 Checklist", "/iso-compliance#iso-checklist"], ["Readiness Quiz", "/iso-27001-readiness"], ["Industries", "/industries"], ["Insights", "/insights"], ["The AI Shield", "/the-ai-shield"], ["Contact", "/contact"]]} />
          <Col title="Legal" links={[["Privacy Notice", "/privacy-notice"], ["Terms", "/terms"], ["Admin", "/admin"]]} />
        </div>
      </div>
      <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-4 text-xs text-slate-400">
        <p>© {new Date().getFullYear()} FersiLogic – Cybersecurity Advisory. All rights reserved.</p>
        <p className="font-mono-label tracking-[0.18em] uppercase">Protect · Govern · Comply · Build Trust</p>
      </div>
    </div>
  </footer>
);
