import { PORTRAIT_URL } from "@/data/site";

export const FounderFrame = ({ className = "" }) => (
  <div data-testid="founder-portrait" className={`relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-2xl bg-[#10243D] ${className}`}>
    <img src={PORTRAIT_URL} alt="Parvez Chhapgar, Founder and Principal Advisor of FersiLogic" data-testid="founder-portrait-image" className="absolute inset-0 h-full w-full object-cover object-[50%_30%]" />
    <div className="absolute inset-0 ring-1 ring-inset ring-[#D5AE68]/40 rounded-2xl" />
    <div className="absolute left-0 right-0 bottom-0 p-6 pt-20 bg-gradient-to-t from-[#0A1828] via-[#0A1828]/70 to-transparent">
      <p className="font-display text-white text-xl font-bold">Parvez Chhapgar</p>
      <p className="text-sm text-slate-300">Founder & Principal Advisor · Virtual CISO</p>
    </div>
  </div>
);
