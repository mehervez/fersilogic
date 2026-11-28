import { motion } from "framer-motion";

export const PageHero = ({ eyebrow, title, text, children, image, testid = "page-hero" }) => (
  <section data-testid={testid} className="relative bg-[#10243D] text-white overflow-hidden grain">
    <div className="absolute inset-0 hex-grid" />
    {!image && (
      <motion.svg aria-hidden="true" viewBox="0 0 200 220" className="absolute -right-24 top-1/2 -translate-y-1/2 w-[520px] hidden lg:block" initial={{ opacity: 0, rotate: -12 }} animate={{ opacity: 1, rotate: 0 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
        <path d="M100 6 192 58v104l-92 52-92-52V58z" fill="none" stroke="#D5AE68" strokeOpacity="0.35" strokeWidth="0.8" />
        <path d="M100 36 166 74v72l-66 38-66-38V74z" fill="none" stroke="#5B8BD9" strokeOpacity="0.35" strokeWidth="0.8" />
        <path d="M100 66 140 89v42l-40 23-40-23V89z" fill="#1F4265" fillOpacity="0.35" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="0.8" />
      </motion.svg>
    )}
    <div className={`relative max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid gap-12 items-center ${image ? "lg:grid-cols-12" : ""}`}>
      <div className={image ? "lg:col-span-7" : "max-w-4xl"}>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow text-[#D5AE68] flex items-center gap-3"><span className="h-px w-10 bg-[#D5AE68]" />{eyebrow}</motion.p>
        <h1 className="mt-7 font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] overflow-hidden pb-2">
          <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>{title}</motion.span>
        </h1>
        {text && <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }} className="mt-7 text-base md:text-lg text-slate-300 leading-relaxed max-w-2xl">{text}</motion.p>}
        {children}
      </div>
      {image && (
        <motion.div initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="lg:col-span-5 relative">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
            <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover grayscale-[35%] contrast-110" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#10243D]/80 via-[#10243D]/20 to-transparent" />
            <div className="absolute inset-0 ring-1 ring-inset ring-[#D5AE68]/40 rounded-2xl" />
          </div>
        </motion.div>
      )}
    </div>
  </section>
);
