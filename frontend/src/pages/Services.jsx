import { Link } from "react-router-dom";
import { Check, ArrowUpRight, AlertTriangle, FileText } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero } from "@/components/site/PageHero";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { FinalCTA } from "@/components/site/FinalCTA";
import { ChecklistOffer } from "@/components/site/ChecklistOffer";
import { ServicesBento, Packages, IndustriesGrid } from "@/components/home/Offer";
import { SERVICES } from "@/data/site";

export const IMG_BRIEFING = "https://images.unsplash.com/photo-1758691736424-4b4273948341?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200";
export const IMG_BOARDROOM = "https://images.unsplash.com/photo-1779700210487-a01758a3c55a?crop=entropy&cs=srgb&fm=jpg&q=80&w=1200";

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

const Block = ({ id, children, className = "" }) => <section data-testid={`service-${id}`} className={`py-24 px-5 sm:px-8 ${className}`}><div className="max-w-7xl mx-auto">{children}</div></section>;

const ProblemAndDescription = ({ s }) => (
  <>
    <Block id="problem">
      <div className="grid lg:grid-cols-12 gap-14">
        <div className="lg:col-span-6">
          <SectionHead eyebrow="The business problem" title={s.problem.title} text={s.problem.text} />
        </div>
        <ul className="lg:col-span-6 space-y-4 self-end">
          {s.problem.points.map((p, i) => (
            <Reveal key={p} delay={i * 0.06} className="flex gap-4 rounded-xl bg-[#F3F6F9] p-5">
              <AlertTriangle className="text-[#D5AE68] shrink-0 mt-0.5" size={20} /><span className="text-[#10243D]">{p}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </Block>
    <Block id="description" className="bg-[#F3F6F9]">
      <div className="grid lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5"><SectionHead eyebrow="The service" title={`What ${s.title} involves.`} /></div>
        <Reveal className="lg:col-span-7 space-y-5 text-[#4A5D75] text-base md:text-lg leading-relaxed">
          {s.description.map((d) => <p key={d}>{d}</p>)}
        </Reveal>
      </div>
    </Block>
  </>
);

const ScopeAndDeliverables = ({ s }) => (
  <>
    <Block id="scope">
      <SectionHead eyebrow="Scope of work" title="What we cover." />
      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {s.scope.map(([t, d], i) => (
          <Reveal key={t} delay={(i % 3) * 0.06} className="rounded-2xl border border-slate-200 p-7">
            <p className="font-mono-label text-xs text-[#1F4265]">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-4 font-display text-xl font-bold text-[#10243D]">{t}</h3>
            <p className="mt-3 text-[15px] text-[#4A5D75] leading-relaxed">{d}</p>
          </Reveal>
        ))}
      </div>
    </Block>
    <Block id="deliverables" className="bg-[#F3F6F9]">
      <div className="grid lg:grid-cols-12 gap-14">
        <div className="lg:col-span-5"><SectionHead eyebrow="Deliverables" title="What you receive." /></div>
        <ul className="lg:col-span-7 grid sm:grid-cols-2 gap-x-8">
          {s.deliverables.map((d, i) => (
            <Reveal key={d} delay={(i % 2) * 0.05} className="flex gap-3 border-b border-slate-300/70 py-4">
              <FileText className="text-[#1F4265] shrink-0 mt-0.5" size={18} /><span className="text-[#10243D] font-medium">{d}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </Block>
  </>
);

const ApproachAndBenefits = ({ s }) => (
  <>
    <section data-testid="service-approach" className="py-24 px-5 sm:px-8 bg-[#10243D] text-white relative overflow-hidden">
      <div className="absolute inset-0 hex-grid" />
      <div className="relative max-w-7xl mx-auto">
        <SectionHead dark eyebrow="Engagement approach" title="A clear, four-stage engagement." />
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {s.approach.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="border-t border-[#D5AE68]/60 pt-6">
              <p className="font-mono-label text-xs text-[#D5AE68]">STEP 0{i + 1}</p>
              <h3 className="mt-3 font-display text-2xl font-bold">{t}</h3>
              <p className="mt-3 text-slate-300 text-[15px]">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
    <Block id="benefits">
      <SectionHead eyebrow="Business benefits" title="What changes for your business." />
      <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
        {s.benefits.map((o, i) => (
          <Reveal key={o} delay={(i % 3) * 0.06} className="flex gap-4 border-b border-slate-200 py-5">
            <Check className="text-[#D5AE68] shrink-0 mt-1" size={20} /><span className="text-lg text-[#10243D]">{o}</span>
          </Reveal>
        ))}
      </ul>
    </Block>
  </>
);

const Faqs = ({ s }) => (
  <Block id="faqs" className="bg-[#F3F6F9]">
    <div className="grid lg:grid-cols-12 gap-14">
      <div className="lg:col-span-5"><SectionHead eyebrow="Frequently asked questions" title="Questions leaders ask us." /></div>
      <Accordion type="single" collapsible className="lg:col-span-7">
        {s.faqs.map(([q, a], i) => (
          <AccordionItem key={q} value={`faq-${i}`} className="border-slate-300/70">
            <AccordionTrigger data-testid={`service-faq-${i}`} className="text-left font-display text-lg font-bold text-[#10243D] hover:no-underline py-5">{q}</AccordionTrigger>
            <AccordionContent data-testid={`service-faq-answer-${i}`} className="text-[15px] text-[#4A5D75] leading-relaxed">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </Block>
);

export function ServiceDetail({ slug }) {
  const s = SERVICES.find((x) => x.slug === slug);
  const others = s.related
    ? s.related.map((r) => SERVICES.find((x) => x.slug === r)).filter(Boolean)
    : SERVICES.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <div data-testid={`service-page-${slug}`}>
      <PageHero eyebrow={`${s.code} — ${s.title}`} title={s.headline} text={s.intro}>
        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link to={`/contact?service=${encodeURIComponent(s.title)}`} data-testid="service-hero-cta" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">Discuss {s.title} <ArrowUpRight size={18} /></Link>
          <Link to="/services" className="inline-flex items-center justify-center border border-white/25 px-7 py-4 rounded-full hover:bg-white/10 transition-colors" data-testid="service-back-link">All services</Link>
        </div>
      </PageHero>
      <ProblemAndDescription s={s} />
      <ScopeAndDeliverables s={s} />
      <ApproachAndBenefits s={s} />
      <Faqs s={s} />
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
      <FinalCTA title={`Talk to us about ${s.title}.`} text="Start with a confidential 30-minute consultation about your priorities, timelines and the outcome you need." />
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
