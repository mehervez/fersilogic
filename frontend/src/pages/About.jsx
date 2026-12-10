import { Link } from "react-router-dom";
import { ArrowUpRight, Presentation, Users, BookOpen, Check, ShieldCheck, HeartHandshake, ScanFace, CalendarDays, MapPin } from "lucide-react";
import { BOOK_AMAZON_URL, BOOK_NOTION_URL, LAUNCH_POSTER_URL, BOOK_INFOGRAPHIC_URL } from "@/data/site";
import { PageHero } from "@/components/site/PageHero";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { FounderFrame } from "@/components/site/FounderFrame";
import { BookMockup } from "@/components/site/BookMockup";
import { FinalCTA } from "@/components/site/FinalCTA";
import { ReaderReviews, LaunchGallery } from "@/components/site/BookExtras";
import { SUDHAKAR, TEAM_SECTION } from "@/data/team";

const HIGHLIGHTS = [
  "27+ years across IT Services, ITES, BPO, software development and IT consulting",
  "Founder and Principal Advisor of FersiLogic, serving as Virtual CISO to growing organisations",
  "Certified lead auditor across information security, privacy and AI management systems",
  "Author of The AI Shield: AI Cyber Threats and Defense Strategies",
  "Speaker and workshop leader on cybersecurity awareness in the age of AI",
];
const CERTS = [
  ["CISA", "Certified Information Systems Auditor"],
  ["CC", "Certified in Cybersecurity"],
  ["ISO/IEC 27001 Lead Auditor", "Information security management"],
  ["ISO/IEC 27701 Lead Auditor", "Privacy information management"],
  ["ISO/IEC 42001 Lead Auditor", "AI management systems"],
];
const AREAS = ["Virtual CISO and security leadership", "ISO 27001, ISO 27701 and ISO 42001", "SOC 2 readiness", "Privacy and data protection", "AI governance", "Internal audit, risk and third-party risk"];

export function AboutPage() {
  return (
    <div data-testid="about-page">
      <PageHero eyebrow="About FersiLogic" title={TEAM_SECTION.pageHeadline} text={TEAM_SECTION.pageIntro} />
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14">
          <section id="parvez" className="lg:col-span-5 lg:sticky lg:top-28 self-start"><Reveal><FounderFrame /></Reveal></section>
          <div className="lg:col-span-7 space-y-6 text-[#4A5D75] text-base md:text-lg leading-relaxed">
            <SectionHead eyebrow="The story" title="Why FersiLogic exists." />
            <Reveal><p>Many growing businesses face the same security expectations as large enterprises: customer audits, certification requirements, privacy obligations and now AI governance, but without a dedicated security leader to guide them.</p></Reveal>
            <Reveal><p>FersiLogic was created to close that gap. Parvez works alongside leadership teams as a Virtual CISO and trusted advisor, turning security and compliance into a clear, manageable programme that supports growth and customer confidence.</p></Reveal>
            <Reveal><p>Over 27+ years, Parvez has led and audited security, privacy and compliance programmes inside IT services, ITES, BPO, software development and consulting organisations, seeing first-hand what customers, auditors and regulators expect. He is also the author of <Link to="/the-ai-shield" className="text-[#10243D] font-semibold underline">The AI Shield</Link>, launched at The Prompt Pune 2026.</p></Reveal>
            <Reveal className="pt-6" data-testid="about-highlights">
              <p className="eyebrow text-[#D5AE68] mb-5">Career highlights</p>
              <ul className="space-y-3">
                {HIGHLIGHTS.map((h) => <li key={h} className="flex gap-3 text-[#10243D]"><Check className="text-[#D5AE68] shrink-0 mt-1" size={18} />{h}</li>)}
              </ul>
            </Reveal>
            <Reveal className="pt-6" data-testid="about-certifications">
              <p className="eyebrow text-[#D5AE68] mb-5">Certifications</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {CERTS.map(([c, d]) => <div key={c} className="rounded-xl border border-[#D5AE68]/50 px-5 py-4"><p className="font-display font-bold text-[#10243D]">{c}</p><p className="text-sm text-[#4A5D75]">{d}</p></div>)}
              </div>
            </Reveal>
            <Reveal className="pt-6">
              <p className="eyebrow text-[#D5AE68] mb-5">Areas of expertise</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {AREAS.map((a) => <div key={a} className="rounded-xl bg-[#F3F6F9] px-5 py-4 text-[#10243D] font-medium text-[15px]">{a}</div>)}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <section id={SUDHAKAR.id} data-testid="sudhakar-profile" className="py-24 px-5 sm:px-8 bg-[#F3F6F9]">
        <div className="max-w-7xl mx-auto">
          <Reveal className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <div data-testid="sudhakar-portrait" className="relative aspect-square max-w-sm w-full overflow-hidden rounded-2xl bg-[#10243D]">
                <img
                  src={SUDHAKAR.photo.url}
                  alt={SUDHAKAR.photo.alt}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  loading="eager"
                  decoding="sync"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-[#D5AE68]/40 rounded-2xl" />
                <div className="absolute inset-x-0 bottom-0 p-6 pt-20 bg-gradient-to-t from-[#0A1828] via-[#0A1828]/70 to-transparent">
                  <p className="font-display text-white text-xl font-bold">{SUDHAKAR.name}</p>
                  <p className="text-sm text-slate-300">{SUDHAKAR.role}</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-8">
              {SUDHAKAR.summary.status !== "unconfirmed" && (
                <>
                  <span className="mt-5 inline-flex rounded-full border border-[#D5AE68] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F4265]">{SUDHAKAR.summary.label}</span>
                  <p className="mt-5 text-[#4A5D75] text-base md:text-lg leading-relaxed">{SUDHAKAR.summary.text}</p>
                </>
              )}
              {SUDHAKAR.advisoryAreas.status !== "unconfirmed" && (
                <>
                  <span className="mt-8 inline-flex rounded-full border border-[#D5AE68] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F4265]">{SUDHAKAR.advisoryAreas.label}</span>
                  <div className="mt-5 grid sm:grid-cols-2 gap-3">
                    {SUDHAKAR.advisoryAreas.items.map((item) => (
                      <div key={item} className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-[#10243D] font-medium text-[15px]">{item}</div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </Reveal>
          <Reveal className="mt-14 rounded-2xl bg-[#10243D] px-8 py-10 lg:px-12 text-white">
            <p className="eyebrow text-[#D5AE68]">Complementary expertise</p>
            <h2 className="mt-5 max-w-3xl font-display text-3xl lg:text-4xl font-extrabold">{TEAM_SECTION.combinedHeading}</h2>
            <div className="mt-8 grid md:grid-cols-2 gap-8 text-slate-300 leading-relaxed">
              <p>{TEAM_SECTION.combinedParvez}</p>
              <p>{TEAM_SECTION.combinedSudhakar}</p>
            </div>
            <p className="mt-8 max-w-4xl text-slate-300 leading-relaxed">{TEAM_SECTION.combinedTogether}</p>
          </Reveal>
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

const THEMES = [
  { icon: ShieldCheck, t: "Master AI cyber threats and defence", d: "Understand how attackers use AI for evasive attacks, and learn to use defensive AI tools.", ex: "An AI-powered system detects an 'urgent' phishing text from a fake colleague and blocks it before you open it, preventing credential theft." },
  { icon: HeartHandshake, t: "Simple family and personal protection", d: "Essential habits for securing your digital identity, privacy and finances, explained without jargon.", ex: "When a child's game account is breached, multi-factor authentication stops the attacker reaching the family's bank details." },
  { icon: ScanFace, t: "Recognise and spot AI scams", d: "Develop a sceptical mindset and learn the clues, tells and psychological tactics used in scams.", ex: "A 'celebrity' video call endorses a scam. You ask for a hand wave across the face, the image glitches, and the deepfake is exposed." },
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
            <p className="mt-4 text-lg text-[#D5AE68]">AI Cyber Threats and Defense Strategies · by Parvez Kersi Chhapgar</p>
            <p className="mt-8 text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl">Your tactical guide in the age of AI cyber threats. The AI Shield explains how attackers now use artificial intelligence, and gives individuals, families and organisations real stories and practical, jargon-free strategies to stay protected.</p>
            <p className="mt-4 font-display text-lg text-white">Real AI threats. Real stories. Real protection.</p>
            <div className="mt-10 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <a href={BOOK_AMAZON_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-buy-amazon-btn" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">Buy now on Amazon <ArrowUpRight size={18} /></a>
              <a href={BOOK_NOTION_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-buy-notion-btn" className="inline-flex items-center justify-center gap-2 border border-[#D5AE68]/60 text-[#D5AE68] font-semibold px-7 py-4 rounded-full hover:bg-white/10 transition-colors">Buy on Notion Press <ArrowUpRight size={18} /></a>
              <Link to="/contact?service=Awareness%20Workshop" data-testid="ai-shield-workshop-btn" className="inline-flex items-center justify-center border border-white/25 px-7 py-4 rounded-full hover:bg-white/10 transition-colors">Book a corporate workshop</Link>
            </div>
            <ReaderReviews />
            <Link to="/the-ai-shield/review" data-testid="ai-shield-write-review-link" className="mt-8 inline-flex items-center gap-2 text-[#D5AE68] font-semibold link-underline pb-1">Read the book? Share your review <ArrowUpRight size={16} /></Link>
          </div>
          <div className="lg:col-span-5 py-8"><BookMockup /></div>
        </div>
      </section>
      <section data-testid="ai-shield-synopsis" className="py-24 px-5 sm:px-8 bg-[#F3F6F9]">
        <div className="max-w-7xl mx-auto">
          <SectionHead eyebrow="Inside the book" title="What you will learn." text="Written for you, your family and our digital future, the book turns a fast-moving threat landscape into habits anyone can apply." />
          <Reveal className="mt-12">
            <div className="relative overflow-hidden rounded-2xl ring-1 ring-[#10243D]/10 shadow-[0_24px_60px_rgba(16,36,61,0.18)]">
              <a href={BOOK_INFOGRAPHIC_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-infographic-link" aria-label="Open the book overview full size" className="block">
                <img src={BOOK_INFOGRAPHIC_URL} alt="The AI Shield, your tactical guide in the age of AI cyber threats: master AI cyber threats and defense, simple family and personal protection, recognize and spot AI scams" loading="lazy" data-testid="ai-shield-infographic" className="w-full h-auto" />
              </a>
              <a href={BOOK_AMAZON_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-infographic-buy-btn" aria-label="Buy The AI Shield on Amazon" title="Buy now on Amazon" className="absolute rounded-md ring-2 ring-transparent hover:ring-[#D5AE68] hover:bg-[#D5AE68]/20 focus-visible:ring-[#D5AE68] transition-[box-shadow,background-color] duration-300" style={{ left: "50.6%", top: "86.6%", width: "11%", height: "5.6%" }} />
            </div>
            <div data-testid="ai-shield-mobile-buy-bar" className="mt-4 grid grid-cols-2 gap-3 md:hidden">
              <a href={BOOK_AMAZON_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-mobile-buy-amazon" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold py-4 rounded-full active:bg-[#e2c084]">Buy on Amazon <ArrowUpRight size={16} /></a>
              <a href={BOOK_NOTION_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-mobile-buy-notion" className="inline-flex items-center justify-center gap-2 border border-[#10243D]/30 text-[#10243D] font-semibold py-4 rounded-full active:bg-white">Notion Press <ArrowUpRight size={16} /></a>
            </div>
          </Reveal>
          <div className="mt-8 grid md:grid-cols-3 gap-5">
            {THEMES.map(({ icon: Icon, t, d, ex }, i) => (
              <Reveal key={t} delay={i * 0.08} className="rounded-2xl bg-white p-8 flex flex-col">
                <Icon className="text-[#D5AE68]" size={28} strokeWidth={1.5} />
                <h3 className="mt-8 font-display text-2xl font-bold text-[#10243D]">{t}</h3>
                <p className="mt-3 text-[15px] text-[#4A5D75] leading-relaxed">{d}</p>
                <p className="mt-6 pt-5 border-t border-slate-200 text-sm text-[#4A5D75]"><span className="font-mono-label text-[11px] tracking-[0.14em] uppercase text-[#1F4265] block mb-2">Real-life example</span>{ex}</p>
              </Reveal>
            ))}
          </div>
          <Reveal data-testid="ai-shield-launch" className="mt-10 rounded-2xl bg-[#10243D] text-white p-8 sm:p-10 grid md:grid-cols-12 gap-10 items-center">
            <a href={LAUNCH_POSTER_URL} target="_blank" rel="noreferrer" data-testid="ai-shield-launch-poster-link" className="md:col-span-5 lg:col-span-4 block max-w-sm mx-auto w-full" aria-label="Open the launch poster full size">
              <img src={LAUNCH_POSTER_URL} alt="Launch poster: Meet the author Parvez Kersi Chhapgar, official book launch of The AI Shield at The Prompt Pune 2026" loading="lazy" data-testid="ai-shield-launch-poster" className="w-full h-auto rounded-xl ring-1 ring-[#D5AE68]/40 shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-transform duration-500 hover:scale-[1.02]" />
            </a>
            <div className="md:col-span-7 lg:col-span-8">
              <p className="eyebrow text-[#D5AE68]">Official book launch</p>
              <p className="mt-3 font-display text-3xl sm:text-4xl font-bold">Launched at The Prompt Pune 2026</p>
              <p className="mt-4 text-slate-300 text-base md:text-lg max-w-xl">Pune's premier technology, startup and innovation festival, where Parvez met readers and introduced the book that prepares you for the AI-powered future.</p>
              <div className="mt-8 space-y-4">
                <p className="flex items-center gap-3 text-slate-200"><CalendarDays className="text-[#D5AE68] shrink-0" size={20} /> 20 – 21 June 2026</p>
                <p className="flex items-center gap-3 text-slate-200"><MapPin className="text-[#D5AE68] shrink-0" size={20} /> Dr. D. Y. Patil B-School, Tathawade, Pune</p>
              </div>
            </div>
          </Reveal>
          <LaunchGallery />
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
