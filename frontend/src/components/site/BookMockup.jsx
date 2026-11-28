import { motion } from "framer-motion";
import { LogoMark } from "./Logo";

export const BookMockup = ({ className = "" }) => (
  <div data-testid="ai-shield-book-mockup" className={`relative mx-auto w-[230px] sm:w-[270px] ${className}`} style={{ perspective: 1400 }}>
    <motion.div
      initial={{ rotateY: -8 }}
      whileHover={{ rotateY: -24, rotateX: 4 }}
      transition={{ type: "spring", stiffness: 70, damping: 14 }}
      style={{ transformStyle: "preserve-3d", rotateY: -18 }}
      className="relative aspect-[2/3] w-full"
    >
      <div className="absolute inset-0 rounded-r-md rounded-l-sm bg-gradient-to-br from-[#1F4265] via-[#10243D] to-[#0A1828] shadow-[30px_30px_60px_rgba(0,0,0,0.45)] overflow-hidden">
        <div className="absolute inset-0 hex-grid opacity-90" />
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-black/30" />
        <div className="relative h-full flex flex-col justify-between p-7 pl-9">
          <p className="font-mono-label text-[10px] tracking-[0.3em] uppercase text-[#D5AE68]">Parvez Chhapgar</p>
          <div>
            <LogoMark size={46} className="mb-5 opacity-95" />
            <p className="font-display text-white text-4xl font-extrabold leading-[0.95]">THE<br />AI<br />SHIELD</p>
            <div className="mt-5 h-px w-14 bg-[#D5AE68]" />
          </div>
          <p className="text-[10px] text-slate-300 tracking-wider uppercase">FersiLogic</p>
        </div>
      </div>
      <div className="absolute top-[2%] bottom-[2%] right-0 w-5 bg-gradient-to-r from-slate-200 to-white origin-right" style={{ transform: "translateZ(-20px) rotateY(90deg) translateX(10px)" }} />
    </motion.div>
  </div>
);
