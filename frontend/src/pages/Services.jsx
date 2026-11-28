import { Link } from "react-router-dom";
import { Check, ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { FinalCTA } from "@/components/site/FinalCTA";
import { ChecklistOffer } from "@/components/site/ChecklistOffer";
import { ServicesBento, Packages, IndustriesGrid } from "@/components/home/Offer";
import { SERVICES } from "@/data/site";

export const IMG_BRIEFING = "https://images.unsplash.com/photo-1758691736424-4b4273948341?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200";
export const IMG_BOARDROOM = "https://images.unsplash.com/photo-1779700210487-a01758a3c55a?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200";

const STEPS = [["Discover", "Understand your business, obligations and current security posture."], ["Prioritise", "Agree a risk-based roadmap with clear owners and milestones."], ["Implement", "Design controls, policies and evidence with your teams."], ["Assure", "Prepare for audits, report progress and improve continuously."]];

export function ServicesPage() {
  return (
    <div data-testid="services-page">
      <PageHero eyebrow="Services" title="Cybersecurity advisory for businesses that need to be trusted." text="From fractional security leadership to certification programmes, privacy and AI governance, every service is designed to reduce risk and strengthen customer confidence." image={IMG_BRIEFING} />
      <ServicesBento showHead={false} />
      <Packages />
      <FinalCTA />
    </div>
  );
}

export function ServiceDetail({ slug }) {
  const s = SERVICES.find((x) => x.slug === slug);
  const others = SERVICES.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <div data-testid={`service-page-${slug}`}>
      <PageHero eyebrow={`${s.code} — ${s.title}`} title={s.headline} text={s.intro}>
        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link to={`/contact?service=${encodeURIComponent(s.title)}`} data-testid="service-hero-cta" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">Discuss {s.title} <ArrowUpRight size={18} /></Link>
          <Link to="/services" className="inline-flex items-center justify-center border border-white/25 px-7 py-4 rounded-full hover:bg-white/10 transition-colors" data-testid="service-back-link">All services</Link>
        </div>
      </PageHero>
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16">
          <div>
            <SectionHead eyebrow="Outcomes" title="What changes for your business." />
            <ul className="mt-10 space-y-5">
              {s.outcomes.map((o, i) => (
                <Reveal key={o} delay={i * 0.06} className="flex gap-4 border-b border-slate-200 pb-5">
                  <Check className="text-[#D5AE68] shrink-0 mt-1" size={20} /><span className="text-lg text-[#10243D]">{o}</span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <SectionHead eyebrow="Deliverables" title="What you receive." />
            <div className="mt-10 grid sm:grid-cols-2 gap-4">
              {s.deliverables.map((d, i) => (
                <Reveal key={d} delay={i * 0.05} className="rounded-xl bg-[#F3F6F9] p-6">
                  <p className="font-mono-label text-xs text-[#1F4265]">{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-3 font-display font-bold text-[#10243D]">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="py-24 px-5 sm:px-8 bg-[#10243D] text-white relative overflow-hidden">
        <div className="absolute inset-0 hex-grid" />
        <div className="relative max-w-7xl mx-auto">
          <SectionHead dark eyebrow="How we work" title="A clear, four-stage engagement." />
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="border-t border-[#D5AE68]/60 pt-6">
                <p className="font-mono-label text-xs text-[#D5AE68]">STEP 0{i + 1}</p>
                <h3 className="mt-3 font-display text-2xl font-bold">{t}</h3>
                <p className="mt-3 text-slate-300 text-[15px]">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      {slug === "iso-compliance" && <ChecklistOffer />}
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHead eyebrow="Related services" title="Often combined with." />
          <div className="mt-12 grid md:grid-cols-3 gap-4">
            {others.map((o) => (
              <Link key={o.slug} to={`/${o.slug}`} data-testid={`related-service-${o.slug}`} className="group border border-slate-200 rounded-2xl p-8 hover:border-[#10243D] transition-colors">
                <p className="font-mono-label text-xs text-[#1F4265]">{o.code}</p>
                <h3 className="mt-6 font-display text-2xl font-bold text-[#10243D] flex items-center justify-between">{o.title}<ArrowUpRight className="transition-transform group-hover:rotate-45" /></h3>
                <p className="mt-3 text-[15px] text-[#4A5D75]">{o.short}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA />
    </div>
  );
}

export function IndustriesPage() {
  return (
    <div data-testid="industries-page">
      <PageHero eyebrow="Industries" title="Security leadership for the businesses clients rely on." text="FersiLogic works with organisations where client trust, data protection and assurance are central to winning and keeping business." image={IMG_BOARDROOM} />
      <IndustriesGrid showHead={false} />
      <FinalCTA />
    </div>
  );
}
