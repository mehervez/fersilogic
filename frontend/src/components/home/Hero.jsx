import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { HeroVisual } from "@/components/site/HeroVisual";

const LINES = ["Security Leadership.", "Business Confidence.", "Digital Trust."];
const ease = [0.22, 1, 0.36, 1];

export const Hero = () => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 90]);
  return (
    <section data-testid="home-hero" className="relative bg-[#10243D] text-white overflow-hidden grain">
      <div className="absolute inset-0 hex-grid" />
      <div className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-[#1F4265] blur-[120px] opacity-70" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-8">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="eyebrow text-[#D5AE68] flex items-center gap-3">
            <span className="h-px w-10 bg-[#D5AE68]" /> Virtual CISO & Cybersecurity Advisory
          </motion.p>
          <h1 data-testid="hero-headline" className="mt-8 font-display font-extrabold text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.1rem] xl:text-[4.6rem]">
            {LINES.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-2">
                <motion.span className={`block ${i === 2 ? "text-[#D5AE68]" : ""}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.14, ease }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease }}>
            <p data-testid="hero-subheadline" className="mt-8 text-lg md:text-xl text-slate-200 leading-relaxed max-w-2xl">
              Practical cybersecurity leadership, governance and compliance for businesses navigating security risks, customer audits, regulatory expectations and AI-driven change.
            </p>
            <p className="mt-4 text-base text-slate-300 max-w-xl">Get experienced security leadership and a clear roadmap without the overhead of a full-time CISO.</p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <Link to="/contact" data-testid="hero-primary-cta" className="group inline-flex items-center justify-center gap-3 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-4 rounded-full hover:bg-[#e2c084] transition-colors">
                Book a Security Consultation <ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" />
              </Link>
              <Link to="/services" data-testid="hero-secondary-cta" className="inline-flex items-center justify-center gap-3 border border-white/25 text-white font-medium px-7 py-4 rounded-full hover:bg-white/10 transition-colors">
                Explore Our Services
              </Link>
            </div>
          </motion.div>
        </div>
        <motion.div style={{ y }} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, delay: 0.3, ease }} className="lg:col-span-4 max-w-[360px] sm:max-w-none w-full mx-auto">
          <HeroVisual />
        </motion.div>
      </div>
      <div className="relative hidden md:flex max-w-7xl mx-auto px-8 pb-8 items-center gap-3 text-slate-300 text-xs font-mono-label tracking-[0.2em] uppercase">
        <ArrowDown size={14} className="animate-bounce text-[#D5AE68]" /> Scroll to explore
      </div>
    </section>
  );
};
