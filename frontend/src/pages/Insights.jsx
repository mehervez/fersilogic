import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { ArticleCard } from "@/components/site/ArticleCard";
import { FinalCTA } from "@/components/site/FinalCTA";
import { useArticles } from "@/components/home/Story";
import { api, formatDate } from "@/lib/api";

export function InsightsPage() {
  const { items, error } = useArticles(50);
  return (
    <div data-testid="insights-page">
      <PageHero eyebrow="Insights" title="Clear thinking on security, compliance and AI." text="Practical perspectives for leaders responsible for risk, assurance and customer trust." />
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
          {error && <p role="alert" data-testid="insights-load-error" className="text-[#4A5D75]">Insights could not be loaded right now. Please try again later.</p>}
          {items === null && !error && [0, 1, 2].map((i) => <div key={i} className="h-56 rounded-xl bg-[#F3F6F9] animate-pulse" />)}
          {items?.length === 0 && !error && <p data-testid="insights-empty" className="text-[#4A5D75]">New insights are coming soon.</p>}
          {items?.map((a, i) => <Reveal key={a.slug} delay={(i % 3) * 0.08}><ArticleCard a={a} i={i} /></Reveal>)}
        </div>
      </section>
      <FinalCTA />
    </div>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const [a, setA] = useState(undefined);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    let live = true;
    setA(undefined);
    setLoadError(false);
    api.get(`/articles/${slug}`, { withCredentials: false })
      .then((r) => { if (live) setA(r.data); })
      .catch((error) => {
        if (!live) return;
        if (error.response?.status === 404) setA(null);
        else setLoadError(true);
      });
    return () => { live = false; };
  }, [slug]);

  if (loadError) return (
    <div role="alert" className="max-w-3xl mx-auto px-5 py-32">
      <h1 className="font-display text-4xl font-bold">This article could not be loaded</h1>
      <p className="mt-4 text-[#4A5D75]">Please try again later.</p>
      <Link to="/insights" className="mt-6 inline-block link-underline font-semibold">Back to insights</Link>
    </div>
  );
  if (a === undefined) return <div className="min-h-[60vh]" />;
  if (a === null) return (
    <div data-testid="article-not-found" className="max-w-3xl mx-auto px-5 py-32">
      <h1 className="font-display text-4xl font-bold">Article not found</h1>
      <Link to="/insights" className="mt-6 inline-block link-underline font-semibold">Back to insights</Link>
    </div>
  );
  const blocks = String(a.content || "").split(/\n\s*\n/).filter(Boolean);
  return (
    <div data-testid="article-page">
      <section className="bg-[#10243D] text-white relative overflow-hidden">
        <div className="absolute inset-0 hex-grid" />
        <div className="relative max-w-3xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
          <Link to="/insights" data-testid="article-back-link" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft size={16} /> All insights</Link>
          <p className="mt-10 eyebrow text-[#D5AE68]">{a.category}</p>
          <h1 data-testid="article-title" className="mt-5 font-display text-4xl sm:text-5xl font-extrabold leading-[1.08]">{a.title}</h1>
          <p className="mt-6 text-sm text-slate-300">{formatDate(a.created_at)} · {a.read_minutes} min read · Parvez Chhapgar</p>
        </div>
      </section>
      <article className="prose-article max-w-3xl mx-auto px-5 sm:px-8 py-16">
        {a.excerpt && <p className="!text-xl !text-[#10243D] font-medium">{a.excerpt}</p>}
        {blocks.map((b, i) => (b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>))}
      </article>
      <FinalCTA />
    </div>
  );
}
