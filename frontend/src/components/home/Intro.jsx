import { Reveal, SectionHead } from "@/components/site/Reveal";
import { CHALLENGES, PILLARS } from "@/data/site";
import { ShieldCheck, Landmark, BadgeCheck, Handshake } from "lucide-react";

const STATS = [
  ["27+", "Years, Parvez Chhapgar - IT services, ITES, BPO, software and consulting"],
  ["10", "Advisory practices, from Virtual CISO to endpoint security"],
  ["4", "Frameworks: ISO 27001, ISO 27701, ISO 42001, SOC 2"],
  ["1", "Published book: The AI Shield"],
];

export const TrustStrip = () => (
  <section data-testid="trust-strip" className="bg-[#F3F6F9] border-b border-slate-200">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4">
      {STATS.map(([n, t], i) => (
        <Reveal key={t} delay={i * 0.08} className={`py-10 pr-6 ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i % 2 ? "border-l pl-6 lg:pl-8" : ""} border-slate-200`}>
          <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#10243D]">{n}<span className="text-[#D5AE68]">.</span></p>
          <p className="mt-3 text-sm text-[#4A5D75] leading-relaxed">{t}</p>
        </Reveal>
      ))}
    </div>
  </section>
);

export const Challenges = () => (
  <section data-testid="challenges-section" className="py-24 lg:py-32 px-5 sm:px-8">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14">
      <div className="lg:col-span-5 lg:sticky lg:top-32 self-start">
        <SectionHead eyebrow="The business challenge" title="Security questions now arrive before the contract does." text="Customers, auditors, regulators and boards expect clear answers. Most growing businesses have the ambition, but not the dedicated security leadership to provide them." />
      </div>
      <div className="lg:col-span-7 grid sm:grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
        {CHALLENGES.map((c, i) => (
          <Reveal key={c.title} delay={(i % 2) * 0.08} className="bg-white p-8 group hover:bg-[#F3F6F9] transition-colors duration-300">
            <p className="font-mono-label text-xs text-[#D5AE68] tracking-[0.2em]">0{i + 1}</p>
            <h3 className="mt-4 font-display text-xl font-bold text-[#10243D]">{c.title}</h3>
            <p className="mt-3 text-[15px] text-[#4A5D75] leading-relaxed">{c.text}</p>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const ICONS = [ShieldCheck, Landmark, BadgeCheck, Handshake];

export const Pillars = () => (
  <section data-testid="pillars-section" className="relative bg-[#10243D] text-white py-24 lg:py-32 px-5 sm:px-8 overflow-hidden">
    <div className="absolute inset-0 hex-grid" />
    <div className="relative max-w-7xl mx-auto">
      <SectionHead dark eyebrow="Our approach" title="Four pillars of digital trust." text="Every engagement is anchored in four outcomes that matter to leadership, customers and auditors alike." />
      <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PILLARS.map((p, i) => {
          const Icon = ICONS[i];
          return (
            <Reveal key={p.title} delay={i * 0.1} data-testid={`pillar-${p.title.toLowerCase().replace(/\s+/g, "-")}`}
              className="group relative rounded-2xl border border-white/10 bg-white/[0.03] p-8 hover:bg-white/[0.07] hover:-translate-y-1 transition-[transform,background-color] duration-500">
              <div className="flex items-center justify-between">
                <Icon size={28} strokeWidth={1.5} className="text-[#D5AE68]" />
                <span className="font-mono-label text-xs text-slate-400">0{i + 1}</span>
              </div>
              <h3 className="mt-14 font-display text-3xl font-extrabold">{p.title}</h3>
              <p className="mt-4 text-[15px] text-slate-300 leading-relaxed">{p.text}</p>
              <span className="absolute left-8 right-8 bottom-0 h-px bg-[#D5AE68] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
);
