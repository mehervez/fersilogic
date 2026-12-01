import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Download, FileCheck2, Loader2, Check, ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Reveal } from "./Reveal";
import { api, apiError } from "@/lib/api";

const POINTS = ["60+ checkpoints across Clauses 4 to 10 and Annex A", "Yes / Partial / No scoring to build your gap list", "Certification audit readiness section"];
const fullUrl = (path) => `${process.env.REACT_APP_BACKEND_URL}${path}`;

function ChecklistForm() {
  const [f, setF] = useState({ name: "", email: "", company: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!f.consent) { setError("Please accept the privacy notice to continue."); return; }
    setBusy(true);
    try {
      const { data } = await api.post("/checklist/request", f);
      const link = fullUrl(data.download_url);
      setUrl(link);
      window.location.assign(link);
      toast.success("Your checklist is downloading.");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  if (url) return (
    <div data-testid="checklist-success-state" className="rounded-2xl bg-white p-8 text-[#10243D]">
      <FileCheck2 className="text-[#D5AE68]" size={36} />
      <h3 className="mt-5 font-display text-2xl font-bold">Your checklist is on its way.</h3>
      <p className="mt-3 text-[15px] text-[#4A5D75]">The download should start automatically, and we've also emailed you a link. If it doesn't start, use the button below.</p>
      <a href={url} data-testid="checklist-download-link" className="mt-6 inline-flex items-center gap-2 bg-[#10243D] text-white font-semibold px-6 py-3 rounded-full hover:bg-[#1F4265] transition-colors"><Download size={16} /> Download PDF</a>
    </div>
  );

  return (
    <form onSubmit={submit} data-testid="checklist-form" className="rounded-2xl bg-white p-8 space-y-4 text-[#10243D]">
      <Input required minLength={2} placeholder="Full name *" aria-label="Full name" value={f.name} onChange={set("name")} data-testid="checklist-name-input" className="h-12" />
      <Input required type="email" placeholder="Work email *" aria-label="Work email" value={f.email} onChange={set("email")} data-testid="checklist-email-input" className="h-12" />
      <Input placeholder="Company" aria-label="Company" value={f.company} onChange={set("company")} data-testid="checklist-company-input" className="h-12" />
      <label className="flex items-start gap-3 text-sm text-[#4A5D75]">
        <Checkbox checked={f.consent} onCheckedChange={(v) => setF((s) => ({ ...s, consent: !!v }))} data-testid="checklist-consent-checkbox" className="mt-0.5" />
        <span>I agree that FersiLogic may contact me about this resource, as described in the <Link to="/privacy-notice" className="underline text-[#10243D]">Privacy Notice</Link>.</span>
      </label>
      {error && <p role="alert" data-testid="checklist-error" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} data-testid="checklist-submit-btn" className="w-full inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold py-4 rounded-full hover:bg-[#e2c084] transition-colors disabled:opacity-60">
        {busy ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />} Get the free checklist
      </button>
      <p className="text-xs text-[#4A5D75]">Company email addresses only.</p>
    </form>
  );
}

export const ChecklistOffer = () => (
  <section id="iso-checklist" data-testid="checklist-offer-section" className="px-5 sm:px-8 py-24 bg-white">
    <div className="relative max-w-7xl mx-auto overflow-hidden rounded-[28px] bg-[#1F4265] grain">
      <div className="absolute inset-0 hex-grid" />
      <div className="relative px-8 sm:px-14 py-16 grid lg:grid-cols-12 gap-12 items-center">
        <Reveal className="lg:col-span-7 text-white">
          <p className="eyebrow text-[#D5AE68] mb-6">Free resource</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08]">ISO 27001 Readiness Checklist</h2>
          <p className="mt-6 text-base md:text-lg text-slate-200 max-w-xl">Find out how close you are to certification. A practical, printable self-assessment aligned to ISO/IEC 27001:2022.</p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => <li key={p} className="flex gap-3 text-slate-100"><Check className="text-[#D5AE68] shrink-0 mt-1" size={18} />{p}</li>)}
          </ul>
          <Link to="/iso-27001-readiness" data-testid="checklist-quiz-link" className="mt-8 inline-flex items-center gap-2 font-semibold text-[#D5AE68] link-underline pb-1">Prefer an instant score? Take the 5-minute readiness quiz <ArrowUpRight size={16} /></Link>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5"><ChecklistForm /></Reveal>
      </div>
    </div>
  </section>
);
