import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { PageHero } from "@/components/site/PageHero";
import { BookMockup } from "@/components/site/BookMockup";
import { api, apiError } from "@/lib/api";

const RatingInput = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Your rating" className="flex gap-1" data-testid="review-submit-rating">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => onChange(n)} data-testid={`review-submit-star-${n}`} className="p-1 transition-transform hover:scale-110">
        <Star size={30} className={n <= value ? "fill-[#D5AE68] text-[#D5AE68]" : "text-slate-300"} />
      </button>
    ))}
  </div>
);

function ReviewForm() {
  const [f, setF] = useState({ name: "", title: "", text: "", rating: 0, consent: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!f.rating) { setError("Please choose a star rating."); return; }
    if (!f.consent) { setError("Please confirm that we may publish your review."); return; }
    setBusy(true);
    try { await api.post("/reviews/submit", f); setDone(true); } catch (err) { setError(apiError(err)); } finally { setBusy(false); }
  };

  if (done) return (
    <div data-testid="review-submit-success" className="rounded-2xl bg-[#F3F6F9] p-10">
      <CheckCircle2 className="text-[#D5AE68]" size={44} />
      <h2 className="mt-5 font-display text-3xl font-bold text-[#10243D]">Thank you for your review.</h2>
      <p className="mt-3 text-[#4A5D75]">It has been sent to Parvez and will appear on the book page once approved.</p>
      <Link to="/the-ai-shield" className="mt-6 inline-block link-underline font-semibold text-[#10243D]">Back to The AI Shield</Link>
    </div>
  );

  return (
    <form onSubmit={submit} data-testid="review-submit-form" className="space-y-5">
      <div><p className="text-sm font-medium text-[#10243D] mb-2">Your rating *</p><RatingInput value={f.rating} onChange={(n) => setF((s) => ({ ...s, rating: n }))} /></div>
      <div>
        <Textarea required minLength={20} maxLength={600} rows={6} placeholder="What did you take away from the book? *" aria-label="Your review" value={f.text} onChange={set("text")} data-testid="review-submit-text" />
        <p className="mt-1 text-xs text-[#4A5D75]" data-testid="review-submit-count">{f.text.length} / 600</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Input required minLength={2} maxLength={80} placeholder="Your name *" aria-label="Your name" value={f.name} onChange={set("name")} data-testid="review-submit-name" className="h-12" />
        <Input maxLength={120} placeholder="Role or city (optional)" aria-label="Role or city" value={f.title} onChange={set("title")} data-testid="review-submit-title" className="h-12" />
      </div>
      <label className="flex items-start gap-3 text-sm text-[#4A5D75]">
        <Checkbox checked={f.consent} onCheckedChange={(v) => setF((s) => ({ ...s, consent: !!v }))} data-testid="review-submit-consent" className="mt-0.5" />
        <span>This is my own honest opinion, and FersiLogic may publish my review and name on this website, as described in the <Link to="/privacy-notice" className="underline text-[#10243D]">Privacy Notice</Link>.</span>
      </label>
      {error && <p role="alert" data-testid="review-submit-error" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} data-testid="review-submit-btn" className="inline-flex items-center justify-center gap-2 bg-[#10243D] text-white font-semibold px-8 py-4 rounded-full hover:bg-[#1F4265] transition-colors disabled:opacity-60">
        {busy && <Loader2 className="animate-spin" size={16} />} Send my review
      </button>
    </form>
  );
}

export default function ReviewSubmitPage() {
  return (
    <div data-testid="review-submit-page">
      <PageHero eyebrow="The AI Shield" title="Read the book? Share your review." text="Your honest feedback helps other readers decide, and helps Parvez make the next edition better. It takes about two minutes." />
      <section className="py-20 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-14">
          <div className="lg:col-span-7"><ReviewForm /></div>
          <div className="lg:col-span-5 hidden lg:block py-6"><BookMockup /></div>
        </div>
      </section>
    </div>
  );
}
