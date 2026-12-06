import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionHead } from "@/components/site/Reveal";
import { FounderFrame } from "@/components/site/FounderFrame";
import { BookMockup } from "@/components/site/BookMockup";
import { ArticleCard } from "@/components/site/ArticleCard";
import { api } from "@/lib/api";
import { BOOK_AMAZON_URL, HOME } from "@/data/site";

export const TeamSection = () => (
  <section data-testid="team-section" className="py-24 lg:py-32 px-5 sm:px-8 bg-[#F3F6F9]">
    <div className="max-w-7xl mx-auto">
      <SectionHead eyebrow={HOME.team.eyebrow} title={HOME.team.title} />
      <div className="mt-14 grid lg:grid-cols-2 gap-5">
        {HOME.team.cards.map((card) => (
          <Reveal key={card.name} className="rounded-2xl border border-slate-200 bg-white p-8 lg:p-10">
            <p className="eyebrow text-[#D5AE68]">{card.heading}</p>
            <h3 className="mt-5 font-display text-3xl font-extrabold text-[#10243D]">{card.name}</h3>
            <p className="mt-4 text-[#4A5D75] leading-relaxed">{card.text}</p>
            <Link to={card.to} className="mt-8 inline-flex items-center gap-2 font-semibold text-[#10243D] link-underline pb-1">
              {card.cta} <ArrowUpRight size={16} />
            </Link>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 rounded-2xl bg-[#10243D] px-8 py-10 lg:px-12 text-white">
        <p className="eyebrow text-[#D5AE68]">{HOME.teamIntro.eyebrow}</p>
        <h3 className="mt-5 max-w-3xl font-display text-3xl lg:text-4xl font-extrabold">{HOME.teamIntro.title}</h3>
        <p className="mt-5 max-w-4xl text-slate-300 leading-relaxed">{HOME.teamIntro.text}</p>
      </Reveal>
    </div>
  </section>
);

export const FounderSection = () => (
  <section data-testid="founder-section" className="py-24 lg:py-32 px-5 sm:px-8 bg-white">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14 items-center">
      <Reveal className="lg:col-span-5"><FounderFrame /></Reveal>
      <div className="lg:col-span-7">
        <SectionHead eyebrow="Meet the founder" title="Parvez Chhapgar" />
        <Reveal delay={0.1}>
          <p className="mt-6 font-display text-2xl sm:text-3xl text-[#1F4265] font-semibold leading-snug">“Security is a leadership responsibility. My role is to make it practical, measurable and a source of business confidence.”</p>
          <p className="mt-8 text-[#4A5D75] text-base md:text-lg leading-relaxed">With 27+ years across IT Services, ITES, BPO, software development and IT consulting environments, Parvez brings hands-on experience of what it takes to protect client data, pass demanding audits and build security programmes that scale with the business.</p>
          <p className="mt-4 text-[#4A5D75] text-base md:text-lg leading-relaxed">He founded FersiLogic to give growing organisations access to experienced security leadership, and is the author of <span className="text-[#10243D] font-semibold">The AI Shield</span>.</p>
          <Link to="/about" data-testid="founder-about-link" className="mt-10 inline-flex items-center gap-2 font-semibold text-[#10243D] link-underline pb-1">More about Parvez <ArrowUpRight size={16} /></Link>
        </Reveal>
      </div>
    </div>
  </section>
);

export const BookFeature = () => (
  <section data-testid="book-feature-section" className="relative py-24 lg:py-32 px-5 sm:px-8 bg-[#F3F6F9] overflow-hidden">
    <div className="absolute inset-0 hex-grid-dark" />
    <div className="relative max-w-7xl mx-auto grid lg:grid-cols-12 gap-14 items-center">
      <div className="lg:col-span-7 order-2 lg:order-1">
        <SectionHead eyebrow="The published book" title="The AI Shield." text="A practical guide for leaders and professionals on staying secure in an AI-driven world, now extended into corporate cybersecurity awareness workshops for your teams." />
        <Reveal delay={0.1} className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link to="/the-ai-shield" data-testid="book-feature-learn-btn" className="inline-flex items-center justify-center gap-2 bg-[#10243D] text-white font-semibold px-7 py-4 rounded-full hover:bg-[#1F4265] transition-colors">Discover the book <ArrowUpRight size={18} /></Link>
          <a href={BOOK_AMAZON_URL} target="_blank" rel="noreferrer" data-testid="book-feature-buy-btn" className="inline-flex items-center justify-center gap-2 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">Buy now</a>
          <Link to="/contact?service=Awareness%20Workshop" data-testid="book-feature-workshop-btn" className="inline-flex items-center justify-center gap-2 border border-[#10243D]/25 text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-white transition-colors">Book a workshop</Link>
        </Reveal>
      </div>
      <Reveal className="lg:col-span-5 order-1 lg:order-2 py-6"><BookMockup /></Reveal>
    </div>
  </section>
);

export const useArticles = (limit) => {
  const [result, setResult] = useState({ items: null, error: false });
  useEffect(() => {
    let live = true;
    setResult({ items: null, error: false });
    api.get("/articles", { params: { limit }, withCredentials: false })
      .then((r) => { if (live) setResult({ items: Array.isArray(r.data) ? r.data : [], error: false }); })
      .catch(() => { if (live) setResult({ items: null, error: true }); });
    return () => { live = false; };
  }, [limit]);
  return result;
};

export const LatestInsights = () => {
  const { items, error } = useArticles(3);
  return (
    <section data-testid="latest-insights-section" className="py-24 lg:py-32 px-5 sm:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHead eyebrow="Latest insights" title="Perspectives for security-minded leaders." />
          <Link to="/insights" data-testid="insights-view-all-link" className="link-underline text-[#10243D] font-semibold pb-1 self-start lg:self-auto">All insights</Link>
        </div>
        <div className="mt-14 grid md:grid-cols-3 gap-10">
          {error && <p role="alert" className="text-[#4A5D75]">Insights could not be loaded right now. Please try again later.</p>}
          {items === null && !error && [0, 1, 2].map((i) => <div key={i} className="h-56 rounded-xl bg-[#F3F6F9] animate-pulse" />)}
          {items?.length === 0 && !error && <p className="text-[#4A5D75]">New insights are coming soon.</p>}
          {items?.map((a, i) => <Reveal key={a.slug} delay={i * 0.08}><ArticleCard a={a} i={i} /></Reveal>)}
        </div>
      </div>
    </section>
  );
};
