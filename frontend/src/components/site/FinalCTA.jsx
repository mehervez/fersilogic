import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Reveal } from "./Reveal";
import { CALENDLY_URL } from "@/data/site";

export const FinalCTA = ({ title = "Let's build security your customers can trust.", text = "Start with a confidential 30-minute conversation about your security, compliance and AI governance priorities." }) => (
  <section data-testid="final-cta-section" className="px-5 sm:px-8 py-24 bg-white">
    <div className="relative max-w-7xl mx-auto overflow-hidden rounded-[28px] bg-[#10243D] grain">
      <div className="absolute inset-0 hex-grid" />
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#D5AE68]/15 blur-3xl" />
      <Reveal className="relative px-8 sm:px-14 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow text-[#D5AE68] mb-6">Book a consultation</p>
          <h2 className="font-display text-white text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.04]">{title}</h2>
          <p className="mt-6 text-slate-300 text-base md:text-lg max-w-2xl">{text}</p>
        </div>
        <div className="lg:col-span-4 flex flex-col gap-3">
          <Link to="/contact" data-testid="final-cta-book-btn" className="group inline-flex items-center justify-between gap-3 bg-[#D5AE68] text-[#10243D] font-semibold px-7 py-5 rounded-full hover:bg-[#e2c084] transition-colors">
            Book a Security Consultation <ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" />
          </Link>
          <a href={CALENDLY_URL} target="_blank" rel="noreferrer" data-testid="final-cta-calendly-btn" className="inline-flex items-center justify-between gap-3 border border-white/25 text-white font-medium px-7 py-5 rounded-full hover:bg-white/10 transition-colors">
            Pick a time on Calendly <CalendarDays size={18} />
          </a>
        </div>
      </Reveal>
    </div>
  </section>
);
