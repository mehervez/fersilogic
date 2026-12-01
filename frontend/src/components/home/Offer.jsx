import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { SERVICES, INDUSTRIES, PACKAGES } from "@/data/site";

const SPAN = {
  "virtual-ciso": "lg:col-span-2 lg:row-span-2 bg-[#10243D] text-white",
  "iso-compliance": "lg:col-span-2",
  soc2: "",
  privacy: "",
  "ai-governance": "lg:col-span-2 bg-[#F3F6F9]",
  "audit-risk": "lg:col-span-2",
};

export const ServicesBento = ({ showHead = true }) => (
  <section data-testid="services-bento" className="py-24 lg:py-32 px-5 sm:px-8 bg-white">
    <div className="max-w-7xl mx-auto">
      {showHead && (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHead eyebrow="Advisory services" title="Six practices. One accountable security partner." />
          <Link to="/services" data-testid="services-view-all-link" className="link-underline text-[#10243D] font-semibold pb-1 self-start lg:self-auto">View all services</Link>
        </div>
      )}
      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(260px,auto)] gap-4">
        {SERVICES.map((s, i) => {
          const dark = s.slug === "virtual-ciso";
          return (
            <Reveal key={s.slug} delay={(i % 3) * 0.08} className={`sm:col-span-1 ${SPAN[s.slug]} rounded-2xl border ${dark ? "border-[#10243D]" : "border-slate-200"} overflow-hidden`}>
              <Link to={`/${s.slug}`} data-testid={`service-card-${s.slug}`} className="group relative flex flex-col h-full p-8 lg:p-9">
                {dark && <div className="absolute inset-0 hex-grid" />}
                <div className="relative flex items-start justify-between">
                  <span className={`font-mono-label text-xs tracking-[0.2em] ${dark ? "text-[#D5AE68]" : "text-[#1F4265]"}`}>{s.code}</span>
                  <span className={`h-11 w-11 rounded-full grid place-items-center border transition-[background-color,transform] duration-500 group-hover:rotate-45 ${dark ? "border-white/20 group-hover:bg-[#D5AE68] group-hover:text-[#10243D]" : "border-slate-300 group-hover:bg-[#10243D] group-hover:text-white"}`}>
                    <ArrowUpRight size={18} />
                  </span>
                </div>
                <div className="relative mt-auto pt-12">
                  <h3 className={`font-display font-extrabold ${dark ? "text-4xl lg:text-5xl" : "text-2xl"}`}>{s.title}</h3>
                  <p className={`mt-4 leading-relaxed ${dark ? "text-slate-300 text-lg max-w-md" : "text-[#4A5D75] text-[15px]"}`}>{s.short}</p>
                  <ul className="mt-6 flex flex-wrap gap-2" data-testid={`service-card-tags-${s.slug}`}>
                    {s.focus.map((f) => <li key={f} className={`text-xs font-medium px-3 py-1.5 rounded-full ${dark ? "bg-white/10 text-slate-100" : "bg-[#F3F6F9] text-[#1F4265]"}`}>{f}</li>)}
                  </ul>
                  {dark && <p className="mt-8 inline-flex items-center gap-2 text-[#D5AE68] font-semibold">Our flagship engagement <ArrowUpRight size={16} /></p>}
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);

export const IndustriesGrid = ({ showHead = true }) => (
  <section data-testid="industries-section" className="py-24 lg:py-32 px-5 sm:px-8 bg-[#F3F6F9]">
    <div className="max-w-7xl mx-auto">
      {showHead && <SectionHead eyebrow="Industries served" title="Built for technology-driven, client-facing businesses." />}
      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-slate-300">
        {INDUSTRIES.map((ind, i) => (
          <Reveal key={ind.title} delay={(i % 3) * 0.08} className="border-r border-b border-slate-300 p-8 lg:p-10 bg-[#F3F6F9] hover:bg-white transition-colors duration-300 group">
            <div data-testid={`industry-${i}`}>
              <svg width="30" height="34" viewBox="0 0 22 24" className="transition-transform duration-500 group-hover:rotate-90"><path d="M11 1 21 6.5v11L11 23 1 17.5v-11z" fill="none" stroke="#D5AE68" strokeWidth="1.5" /></svg>
              <h3 className="mt-8 font-display text-xl font-bold text-[#10243D]">{ind.title}</h3>
              <p className="mt-3 text-[15px] text-[#4A5D75] leading-relaxed">{ind.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const Packages = () => (
  <section data-testid="packages-section" className="py-24 lg:py-32 px-5 sm:px-8 bg-white">
    <div className="max-w-7xl mx-auto">
      <SectionHead eyebrow="Consulting packages" title="Engagements shaped around where you are today." text="Every engagement is scoped to your size, risk profile and assurance goals. Request a tailored proposal." />
      <div className="mt-16 grid lg:grid-cols-3 gap-5 items-stretch">
        {PACKAGES.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.1} className={`relative rounded-2xl p-9 flex flex-col ${p.featured ? "bg-[#10243D] text-white lg:-translate-y-4 shadow-[0_30px_60px_-20px_rgba(16,36,61,0.45)]" : "border border-slate-200 bg-white"}`}>
            {p.featured && <span className="absolute top-6 right-6 font-mono-label text-[11px] tracking-[0.18em] uppercase bg-[#D5AE68] text-[#10243D] px-3 py-1 rounded-full">Most requested</span>}
            <p className={`font-mono-label text-xs tracking-[0.2em] uppercase ${p.featured ? "text-[#D5AE68]" : "text-[#1F4265]"}`}>{p.cadence}</p>
            <h3 className="mt-4 font-display text-3xl font-extrabold">{p.name}</h3>
            <p className={`mt-4 text-[15px] leading-relaxed ${p.featured ? "text-slate-300" : "text-[#4A5D75]"}`}>{p.text}</p>
            <ul className="mt-8 space-y-3 flex-1">
              {p.items.map((it) => (
                <li key={it} className="flex gap-3 text-[15px]"><Check size={18} className="text-[#D5AE68] shrink-0 mt-0.5" /><span className={p.featured ? "text-slate-100" : "text-[#10243D]"}>{it}</span></li>
              ))}
            </ul>
            <Link to={`/contact?package=${encodeURIComponent(p.name)}`} data-testid={`package-request-${i}`}
              className={`mt-10 inline-flex items-center justify-between rounded-full px-6 py-4 font-semibold transition-colors ${p.featured ? "bg-[#D5AE68] text-[#10243D] hover:bg-[#e2c084]" : "bg-[#10243D] text-white hover:bg-[#1F4265]"}`}>
              Request a proposal <ArrowUpRight size={18} />
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
