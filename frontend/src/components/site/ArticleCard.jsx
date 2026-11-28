import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/api";

export const ArticleCard = ({ a, i = 0 }) => (
  <Link to={`/insights/${a.slug}`} data-testid={`article-card-${a.slug}`}
    className="group flex flex-col h-full border-t border-[#10243D]/15 pt-7 hover:border-[#D5AE68] transition-colors duration-300">
    <div className="flex items-center justify-between font-mono-label text-[12px] tracking-[0.16em] uppercase text-[#4A5D75]">
      <span className="text-[#1F4265]">{a.category}</span>
      <span>{String(i + 1).padStart(2, "0")}</span>
    </div>
    <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-[#10243D] leading-snug group-hover:text-[#1F4265]">{a.title}</h3>
    <p className="mt-4 text-[15px] text-[#4A5D75] leading-relaxed flex-1">{a.excerpt}</p>
    <div className="mt-6 flex items-center justify-between text-sm text-[#4A5D75]">
      <span>{formatDate(a.created_at)} · {a.read_minutes} min read</span>
      <ArrowRight size={18} className="text-[#10243D] transition-transform duration-300 group-hover:translate-x-1.5" />
    </div>
  </Link>
);
