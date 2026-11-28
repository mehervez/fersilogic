import { motion } from "framer-motion";

export const Reveal = ({ children, delay = 0, y = 28, className = "", ...rest }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
    {...rest}
  >
    {children}
  </motion.div>
);

export const SectionHead = ({ eyebrow, title, text, dark = false, className = "" }) => (
  <Reveal className={`max-w-3xl ${className}`}>
    <p className="eyebrow text-[#D5AE68] mb-5 flex items-center gap-3"><span className="h-px w-8 bg-[#D5AE68]" />{eyebrow}</p>
    <h2 className={`font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] ${dark ? "text-white" : "text-[#10243D]"}`}>{title}</h2>
    {text && <p className={`mt-6 text-base md:text-lg leading-relaxed ${dark ? "text-slate-300" : "text-[#4A5D75]"}`}>{text}</p>}
  </Reveal>
);
