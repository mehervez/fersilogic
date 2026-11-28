export const FounderFrame = ({ className = "" }) => (
  <div data-testid="founder-portrait-placeholder" className={`relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#10243D] ${className}`}>
    <div className="absolute inset-0 hex-grid" />
    <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-[#D5AE68]/20 blur-3xl" />
    <div className="absolute inset-0 grid place-items-center">
      <span className="font-display text-[9rem] sm:text-[11rem] font-extrabold text-transparent leading-none" style={{ WebkitTextStroke: "1.5px #D5AE68" }}>PC</span>
    </div>
    <div className="absolute left-0 right-0 bottom-0 p-6 bg-gradient-to-t from-[#0A1828] to-transparent">
      <p className="font-display text-white text-xl font-bold">Parvez Chhapgar</p>
      <p className="text-sm text-slate-300">Founder & Principal Advisor · Virtual CISO</p>
      <p className="mt-2 font-mono-label text-[11px] tracking-[0.16em] uppercase text-[#D5AE68]">[Portrait photo placeholder]</p>
    </div>
  </div>
);
