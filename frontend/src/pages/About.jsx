import { Link } from "react-router-dom";
import { ArrowUpRight, Presentation, Users, BookOpen } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { FounderFrame } from "@/components/site/FounderFrame";
import { BookMockup } from "@/components/site/BookMockup";
import { FinalCTA } from "@/components/site/FinalCTA";

const AREAS = ["Virtual CISO and security leadership", "ISO 27001, ISO 27701 and ISO 42001", "SOC 2 readiness", "Privacy and data protection", "AI governance", "Internal audit, risk and third-party risk"];

export function AboutPage() {
  return (
    <div data-testid="about-page">
      <PageHero eyebrow="About Parvez" title="Experienced security leadership, made accessible." text="Parvez Chhapgar is the founder and principal advisor of FersiLogic, bringing 27+ years across IT Services, ITES, BPO, software development and IT consulting environments." />
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14">
          <Reveal className="lg:col-span-5 lg:sticky lg:top-28 self-start"><FounderFrame /></Reveal>
          <div className="lg:col-span-7 space-y-6 text-[#4A5D75] text-base md:text-lg leading-relaxed">
            <SectionHead eyebrow="The story" title="Why FersiLogic exists." />
            <Reveal><p>Many growing businesses face the same security expectations as large enterprises: customer audits, certification requirements, privacy obligations and now AI governance, but without a dedicated security leader to guide them.</p></Reveal>
            <Reveal><p>FersiLogic was created to close that gap. Parvez works alongside leadership teams as a Virtual CISO and trusted advisor, turning security and compliance into a clear, manageable programme that supports growth and customer confidence.</p></Reveal>
            <Reveal><p>[Placeholder: add career highlights, certifications and notable roles here.]</p></Reveal>
            <Reveal className="pt-6">
              <p className="eyebrow text-[#D5AE68] mb-5">Areas of expertise</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {AREAS.map((a) => <div key={a} className="rounded-xl bg-[#F3F6F9] px-5 py-4 text-[#10243D] font-medium text-[15px]">{a}</div>)}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <FinalCTA title="Start a conversation with Parvez." />
    </div>
  );
}

const FORMATS = [
  { icon: Presentation, t: "Leadership briefings", d: "Focused sessions for boards and leadership teams on AI-era security risk and governance." },
  { icon: Users, t: "Employee awareness workshops", d: "Engaging, practical cybersecurity awareness for teams, tailored to your organisation." },
  { icon: BookOpen, t: "Book-based programmes", d: "Structured learning built around the themes of The AI Shield for ongoing awareness." },
];

export function AIShieldPage() {
  return (
    <div data-testid="ai-shield-page">
      <section className="relative bg-[#10243D] text-white overflow-hidden grain">
        <div className="absolute inset-0 hex-grid" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-14 items-center">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#D5AE68]">The published book</p>
            <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1]">The AI Shield</h1>
            <p className="mt-4 text-lg text-[#D5AE68]">by Parvez Kersi Chhapgar · AI Cyber Threats and Defense Strategies</p>
            <p className="mt-8 text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl">A practical guide to staying secure and responsible as artificial intelligence reshapes how we live and work. The ideas in the book also power FersiLogic's corporate cybersecurity awareness workshops.</p>
            <p className="mt-4 text-sm text-slate-400">[Placeholder: add book synopsis, ISBN and purchase links.]</p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link to="/contact?service=The%20AI%20Shield%20Book" data-testid="ai-shield-enquire-btn" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">Enquire about the book <ArrowUpRight size={18} /></Link>
              <Link to="/contact?service=Awareness%20Workshop" data-testid="ai-shield-workshop-btn" className="inline-flex items-center justify-center border border-white/25 px-7 py-4 rounded-full hover:bg-white/10 transition-colors">Book a corporate workshop</Link>
            </div>
          </div>
          <div className="lg:col-span-5 py-8"><BookMockup /></div>
        </div>
      </section>
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHead eyebrow="Corporate workshops" title="Bring The AI Shield to your organisation." text="Awareness is your first line of defence. Workshops are tailored to your teams, industry and the way you use technology and AI." />
          <div className="mt-14 grid md:grid-cols-3 gap-5">
            {FORMATS.map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.08} className="rounded-2xl border border-slate-200 p-8 hover:-translate-y-1 hover:shadow-xl transition-[transform,box-shadow] duration-500">
                <Icon className="text-[#D5AE68]" size={28} strokeWidth={1.5} />
                <h3 className="mt-8 font-display text-2xl font-bold text-[#10243D]">{t}</h3>
                <p className="mt-3 text-[15px] text-[#4A5D75] leading-relaxed">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <FinalCTA title="Plan a workshop for your teams." text="Tell us about your audience, format and timing, and we'll shape a session around your needs." />
    </div>
  );
}
