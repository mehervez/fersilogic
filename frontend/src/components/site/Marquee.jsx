import { MARQUEE } from "@/data/site";

export const Marquee = () => {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div data-testid="editorial-marquee" className="marquee-wrap relative overflow-hidden py-10 border-y border-slate-200 bg-white">
      <div className="marquee-track flex w-max items-center">
        {items.map((m, i) => (
          <span key={i} className="flex items-center">
            <span className={`font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl px-8 whitespace-nowrap ${i % 2 ? "text-outline" : "text-[#10243D]"}`}>{m}</span>
            <svg width="22" height="24" viewBox="0 0 22 24" className="shrink-0"><path d="M11 1 21 6.5v11L11 23 1 17.5v-11z" fill="#D5AE68" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
};
