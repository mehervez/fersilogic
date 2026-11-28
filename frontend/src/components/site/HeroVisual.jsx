import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const hex = (r, cx = 200, cy = 200) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  }).join(" ");

const NODES = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return [200 + 150 * Math.cos(a), 200 + 150 * Math.sin(a)];
});

export const HeroVisual = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [14, -14]), { stiffness: 60, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-18, 18]), { stiffness: 60, damping: 18 });
  const tx = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 50, damping: 20 });

  useEffect(() => {
    const onMove = (e) => { mx.set((e.clientX / window.innerWidth) * 2 - 1); my.set((e.clientY / window.innerHeight) * 2 - 1); };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <div data-testid="hero-visual" className="relative w-full aspect-square max-w-[520px] mx-auto" style={{ perspective: 1200 }}>
      <div className="absolute inset-[12%] rounded-full bg-[#D5AE68]/10 blur-3xl" />
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative w-full h-full">
        <motion.svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full" animate={{ rotate: 360 }} transition={{ duration: 120, repeat: Infinity, ease: "linear" }}>
          <polygon points={hex(185)} fill="none" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 8" />
          <polygon points={hex(150)} fill="none" stroke="#5B8BD9" strokeOpacity="0.55" strokeWidth="1.5" />
          {NODES.map(([x, y], i) => (
            <g key={i}>
              <line x1="200" y1="200" x2={x} y2={y} stroke="#ffffff" strokeOpacity="0.08" />
              <circle cx={x} cy={y} r="4.5" fill="#10243D" stroke="#D5AE68" strokeWidth="1.5" />
            </g>
          ))}
        </motion.svg>
        <motion.svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full" style={{ x: tx, translateZ: 60 }}>
          <defs>
            <linearGradient id="core" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1F4265" /><stop offset="1" stopColor="#10243D" /></linearGradient>
          </defs>
          <polygon points={hex(108)} fill="url(#core)" stroke="#7FA6E6" strokeOpacity="0.6" strokeWidth="1.5" />
          <polygon points={hex(84)} fill="none" stroke="#ffffff" strokeOpacity="0.15" />
          <path d="M200 140 L245 158 V200 C245 230 226 252 200 262 C174 252 155 230 155 200 V158 Z" fill="none" stroke="#D5AE68" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M182 200 l13 13 24 -26" fill="none" stroke="#D5AE68" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
        <motion.div style={{ translateZ: 110 }} className="absolute right-[2%] top-[16%] bg-white/95 text-[#10243D] rounded-xl px-4 py-3 shadow-2xl">
          <p className="font-mono-label text-[11px] tracking-[0.18em] uppercase text-[#1F4265]">Experience</p>
          <p className="font-display text-2xl font-extrabold">27+ years</p>
        </motion.div>
        <motion.div style={{ translateZ: 90 }} className="absolute left-[0%] bottom-[14%] bg-[#D5AE68] text-[#10243D] rounded-xl px-4 py-3 shadow-2xl">
          <p className="font-mono-label text-[11px] tracking-[0.18em] uppercase">Frameworks</p>
          <p className="font-display text-base font-bold">ISO 27001 · SOC 2 · ISO 42001</p>
        </motion.div>
      </motion.div>
    </div>
  );
};
