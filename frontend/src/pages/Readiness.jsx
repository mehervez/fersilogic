import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { PageHero } from "@/components/site/PageHero";
import { api, apiError } from "@/lib/api";

const OPTIONS = [["Yes", 2], ["Partial", 1], ["No", 0]];
const scrollTop = () => document.getElementById("quiz-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });

const Progress = ({ step, total }) => (
  <div data-testid="quiz-progress" className="mb-10">
    <p className="font-mono-label text-xs tracking-[0.16em] uppercase text-[#1F4265]">Step {Math.min(step + 1, total)} of {total}</p>
    <div className="mt-3 h-1.5 rounded-full bg-[#F3F6F9] overflow-hidden"><motion.div className="h-full bg-[#D5AE68]" animate={{ width: `${((step + 1) / total) * 100}%` }} /></div>
  </div>
);

const Question = ({ index, text, value, onChange }) => (
  <div className="border-b border-slate-200 py-6" data-testid={`quiz-question-${index}`}>
    <p className="text-[#10243D] text-base md:text-lg">{text}</p>
    <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label={text}>
      {OPTIONS.map(([label, v]) => (
        <button key={label} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} data-testid={`quiz-q${index}-${label.toLowerCase()}`}
          className={`px-6 py-2.5 rounded-full border text-sm font-semibold transition-colors ${value === v ? "bg-[#10243D] border-[#10243D] text-white" : "border-slate-300 text-[#10243D] hover:border-[#10243D]"}`}>{label}</button>
      ))}
    </div>
  </div>
);

function GateForm({ answers, onResult }) {
  const [f, setF] = useState({ name: "", email: "", company: "", consent: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!f.consent) { setError("Please accept the privacy notice to continue."); return; }
    setBusy(true);
    try { onResult((await api.post("/quiz/submit", { ...f, answers })).data); } catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} data-testid="quiz-gate-form" className="max-w-xl space-y-4">
      <h2 className="font-display text-3xl font-bold text-[#10243D]">Your score is ready.</h2>
      <p className="text-[#4A5D75] pb-2">Tell us where to send your results. You'll see your score instantly and receive a copy by email with the full 66-point checklist.</p>
      <Input required minLength={2} placeholder="Full name *" aria-label="Full name" value={f.name} onChange={set("name")} data-testid="quiz-name-input" className="h-12" />
      <Input required type="email" placeholder="Work email *" aria-label="Work email" value={f.email} onChange={set("email")} data-testid="quiz-email-input" className="h-12" />
      <Input placeholder="Company" aria-label="Company" value={f.company} onChange={set("company")} data-testid="quiz-company-input" className="h-12" />
      <label className="flex items-start gap-3 text-sm text-[#4A5D75]">
        <Checkbox checked={f.consent} onCheckedChange={(v) => setF((s) => ({ ...s, consent: !!v }))} data-testid="quiz-consent-checkbox" className="mt-0.5" />
        <span>I agree that FersiLogic may contact me about my results, as described in the <Link to="/privacy-notice" className="underline text-[#10243D]">Privacy Notice</Link>.</span>
      </label>
      {error && <p role="alert" data-testid="quiz-error" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} data-testid="quiz-submit-btn" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-8 py-4 rounded-full hover:bg-[#e2c084] transition-colors disabled:opacity-60">
        {busy && <Loader2 className="animate-spin" size={16} />} Show my readiness score
      </button>
      <p className="text-xs text-[#4A5D75]">Company email addresses only.</p>
    </form>
  );
}

const Result = ({ r }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} data-testid="quiz-result" className="grid lg:grid-cols-12 gap-12">
    <div className="lg:col-span-5 rounded-2xl bg-[#10243D] text-white p-10 relative overflow-hidden">
      <div className="absolute inset-0 hex-grid" />
      <div className="relative">
        <p className="eyebrow text-[#D5AE68]">Your ISO 27001 readiness</p>
        <p className="mt-6 font-display text-7xl font-extrabold" data-testid="quiz-score">{r.score}%</p>
        <p className="mt-3 font-display text-2xl font-bold text-[#D5AE68]" data-testid="quiz-band">{r.band}</p>
        <p className="mt-5 text-slate-300 leading-relaxed">{r.advice}</p>
      </div>
    </div>
    <div className="lg:col-span-7">
      <h2 className="font-display text-2xl font-bold text-[#10243D]">Score by area</h2>
      <div className="mt-6 space-y-5">
        {r.areas.map((a, i) => (
          <div key={a.name} data-testid={`quiz-area-${i}`}>
            <div className="flex justify-between text-sm text-[#10243D] font-medium"><span>{a.name}</span><span>{a.score}%</span></div>
            <div className="mt-2 h-2 rounded-full bg-[#F3F6F9] overflow-hidden"><motion.div className="h-full bg-[#1F4265]" initial={{ width: 0 }} animate={{ width: `${a.score}%` }} transition={{ duration: 0.9, delay: i * 0.1 }} /></div>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-col sm:flex-row gap-3">
        <Link to="/contact?service=ISO%20%26%20Compliance" data-testid="quiz-book-btn" className="inline-flex items-center justify-center gap-2 bg-[#10243D] text-white font-semibold px-7 py-4 rounded-full hover:bg-[#1F4265] transition-colors">Discuss my results <ArrowUpRight size={18} /></Link>
        <a href={`${process.env.REACT_APP_BACKEND_URL}${r.download_url}`} data-testid="quiz-download-link" className="inline-flex items-center justify-center gap-2 border border-[#10243D]/25 text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#F3F6F9] transition-colors"><Download size={16} /> Download full checklist</a>
      </div>
      <p className="mt-4 text-sm text-[#4A5D75]">A copy of your results is on its way to your inbox.</p>
    </div>
  </motion.div>
);

export default function ReadinessPage() {
  const [areas, setAreas] = useState(null);
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => { api.get("/quiz").then((r) => setAreas(r.data.areas)).catch(() => setAreas([])); }, []);

  const offsets = (areas || []).map((_, i) => areas.slice(0, i).reduce((n, a) => n + a.questions.length, 0));
  const total = (areas || []).reduce((n, a) => n + a.questions.length, 0);
  const area = areas?.[step];
  const complete = area?.questions.every((_, i) => answers[offsets[step] + i] !== undefined);
  const go = (n) => { setStep(n); scrollTop(); };

  return (
    <div data-testid="readiness-page">
      <PageHero eyebrow="Free self-assessment" title="How ready are you for ISO 27001?" text="Answer 20 quick questions across five areas and get an instant readiness score, with a breakdown of where to focus first. Takes about five minutes." />
      <section id="quiz-panel" className="py-20 px-5 sm:px-8 scroll-mt-24">
        <div className="max-w-5xl mx-auto">
          {areas === null && <div className="h-64 rounded-2xl bg-[#F3F6F9] animate-pulse" />}
          {areas?.length === 0 && <p data-testid="quiz-load-error" className="text-[#4A5D75]">The assessment could not be loaded. Please refresh the page.</p>}
          {result && <Result r={result} />}
          {!result && areas?.length > 0 && (
            <>
              <Progress step={step} total={areas.length + 1} />
              {area ? (
                <div data-testid={`quiz-step-${step}`}>
                  <h2 className="font-display text-3xl font-bold text-[#10243D]">{area.name}</h2>
                  {area.questions.map((q, i) => <Question key={q} index={offsets[step] + i} text={q} value={answers[offsets[step] + i]} onChange={(v) => setAnswers((a) => ({ ...a, [offsets[step] + i]: v }))} />)}
                </div>
              ) : <GateForm answers={Array.from({ length: total }, (_, i) => answers[i])} onResult={(r) => { setResult(r); scrollTop(); }} />}
              <div className="mt-10 flex items-center justify-between">
                {step > 0 ? <button type="button" onClick={() => go(step - 1)} data-testid="quiz-back-btn" className="inline-flex items-center gap-2 text-[#10243D] font-semibold"><ArrowLeft size={16} /> Back</button> : <span />}
                {area && <button type="button" disabled={!complete} onClick={() => go(step + 1)} data-testid="quiz-next-btn" className="inline-flex items-center gap-2 bg-[#10243D] text-white font-semibold px-7 py-4 rounded-full hover:bg-[#1F4265] transition-colors disabled:opacity-40">{step === areas.length - 1 ? "See my score" : "Next"} <ArrowRight size={16} /></button>}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
