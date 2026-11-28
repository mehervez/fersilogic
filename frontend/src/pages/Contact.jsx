import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarDays, Mail, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHero } from "@/components/site/PageHero";
import { SectionHead } from "@/components/site/Reveal";
import { api, apiError } from "@/lib/api";
import { SERVICES, PACKAGES, TIME_SLOTS, CALENDLY_URL, CONTACT_EMAIL } from "@/data/site";

const CALENDLY_EMBED = `${CALENDLY_URL}?embed_domain=${window.location.hostname}&embed_type=Inline&hide_gdpr_banner=1&primary_color=1f4265`;
const SERVICE_OPTIONS = [...SERVICES.map((s) => s.title), "Awareness Workshop", "The AI Shield Book", "Not sure yet"];
const Label = ({ children, htmlFor }) => <label htmlFor={htmlFor} className="block text-sm font-medium text-[#10243D] mb-2">{children}</label>;

function ContactForm() {
  const [params] = useSearchParams();
  const initService = params.get("service") || "";
  const [f, setF] = useState({ name: "", email: "", company: "", role: "", service: SERVICE_OPTIONS.includes(initService) ? initService : "", package: params.get("package") || "", preferred_date: "", preferred_time: "", message: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e?.target ? e.target.value : e }));
  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e) => {
    e.preventDefault();
    if (!f.consent) { toast.error("Please accept the privacy notice to continue."); return; }
    setBusy(true);
    try {
      await api.post("/enquiries", f);
      setDone(true);
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  if (done) return (
    <motion.div data-testid="contact-success-state" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-[#F3F6F9] p-10 text-center">
      <CheckCircle2 className="mx-auto text-[#D5AE68]" size={48} />
      <h2 className="mt-6 font-display text-3xl font-bold">Thank you, {f.name.split(" ")[0]}.</h2>
      <p className="mt-4 text-[#4A5D75]">Your consultation request has been received. We will respond within one business day. If you prefer, you can pick a time directly on Calendly.</p>
      <a href={CALENDLY_URL} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 bg-[#10243D] text-white px-6 py-3 rounded-full" data-testid="success-calendly-link"><CalendarDays size={16} /> Open Calendly</a>
    </motion.div>
  );

  return (
    <form data-testid="contact-consultation-form" onSubmit={submit} className="grid sm:grid-cols-2 gap-5">
      <div><Label htmlFor="name">Full name *</Label><Input id="name" required minLength={2} value={f.name} onChange={set("name")} data-testid="contact-name-input" className="h-12" /></div>
      <div><Label htmlFor="email">Work email *</Label><Input id="email" type="email" required value={f.email} onChange={set("email")} data-testid="contact-email-input" className="h-12" /></div>
      <div><Label htmlFor="company">Company</Label><Input id="company" value={f.company} onChange={set("company")} data-testid="contact-company-input" className="h-12" /></div>
      <div><Label htmlFor="role">Role</Label><Input id="role" value={f.role} onChange={set("role")} data-testid="contact-role-input" className="h-12" /></div>
      <div>
        <Label>Service of interest</Label>
        <Select value={f.service} onValueChange={set("service")}>
          <SelectTrigger data-testid="contact-service-select" className="h-12"><SelectValue placeholder="Select a service" /></SelectTrigger>
          <SelectContent>{SERVICE_OPTIONS.map((s) => <SelectItem key={s} value={s} data-testid={`service-option-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div>
        <Label>Package</Label>
        <Select value={f.package} onValueChange={set("package")}>
          <SelectTrigger data-testid="contact-package-select" className="h-12"><SelectValue placeholder="Optional" /></SelectTrigger>
          <SelectContent>{PACKAGES.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div><Label htmlFor="date">Preferred date</Label><Input id="date" type="date" min={today} value={f.preferred_date} onChange={set("preferred_date")} data-testid="contact-date-input" className="h-12" /></div>
      <div>
        <Label>Preferred time (IST)</Label>
        <Select value={f.preferred_time} onValueChange={set("preferred_time")}>
          <SelectTrigger data-testid="contact-time-select" className="h-12"><SelectValue placeholder="Select a time slot" /></SelectTrigger>
          <SelectContent>{TIME_SLOTS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="sm:col-span-2"><Label htmlFor="message">How can we help?</Label><Textarea id="message" rows={5} value={f.message} onChange={set("message")} data-testid="contact-message-input" placeholder="Tell us about your goals, deadlines or audit requirements." /></div>
      <label className="sm:col-span-2 flex items-start gap-3 text-sm text-[#4A5D75]">
        <Checkbox checked={f.consent} onCheckedChange={(v) => setF((s) => ({ ...s, consent: !!v }))} data-testid="contact-consent-checkbox" className="mt-0.5" />
        <span>I agree that FersiLogic may use these details to respond to my enquiry, as described in the <a href="/privacy-notice" className="underline text-[#10243D]">Privacy Notice</a>.</span>
      </label>
      <button type="submit" disabled={busy} data-testid="contact-submit-btn" className="sm:col-span-2 inline-flex items-center justify-center gap-2 bg-[#10243D] text-white font-semibold tracking-[0.12em] uppercase text-sm py-5 rounded-full hover:bg-[#1F4265] transition-colors disabled:opacity-60">
        {busy && <Loader2 className="animate-spin" size={16} />} Request consultation
      </button>
    </form>
  );
}

export default function ContactPage() {
  return (
    <div data-testid="contact-page">
      <PageHero eyebrow="Contact" title="Book a security consultation." text="Share a few details and your preferred time. Every first conversation is confidential and focused on your priorities." />
      <section className="py-20 lg:py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8"><ContactForm /></div>
          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-[#10243D] text-white p-8 relative overflow-hidden">
              <div className="absolute inset-0 hex-grid" />
              <div className="relative">
                <CalendarDays className="text-[#D5AE68]" size={28} />
                <h3 className="mt-6 font-display text-2xl font-bold">Prefer to pick a slot now?</h3>
                <p className="mt-3 text-slate-300 text-[15px]">Book a 30-minute introductory call directly in the calendar.</p>
                <a href="#book-a-slot" data-testid="contact-calendly-btn" className="mt-6 inline-flex items-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-6 py-3 rounded-full hover:bg-[#e2c084] transition-colors">See available times</a>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 p-8">
              <Mail className="text-[#1F4265]" size={24} />
              <h3 className="mt-5 font-display text-xl font-bold">Email</h3>
              <a href={`mailto:${CONTACT_EMAIL}`} data-testid="contact-email-link" className="mt-2 block text-[#1F4265] link-underline w-fit">{CONTACT_EMAIL}</a>
              <p className="mt-4 text-sm text-[#4A5D75]">We typically respond within one business day.</p>
            </div>
          </aside>
        </div>
      </section>
      <section id="book-a-slot" data-testid="calendly-embed-section" className="px-5 sm:px-8 pb-24 scroll-mt-24">
        <div className="max-w-7xl mx-auto">
          <SectionHead eyebrow="Book instantly" title="Pick a time that suits you." text="Choose a slot for a 30-minute introductory call. You'll receive a calendar invitation straight away." />
          <div className="mt-10 rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <iframe title="Book a 30-minute call with FersiLogic" data-testid="calendly-inline-embed" src={CALENDLY_EMBED} loading="lazy" className="w-full h-[1000px] md:h-[720px] border-0" />
          </div>
          <p className="mt-4 text-sm text-[#4A5D75]">Calendar not loading? <a href={CALENDLY_URL} target="_blank" rel="noreferrer" data-testid="calendly-fallback-link" className="underline text-[#10243D]">Open it in a new tab</a>.</p>
        </div>
      </section>
    </div>
  );
}
