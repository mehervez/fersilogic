import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { NAV } from "@/data/site";

export const Header = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header data-testid="header-navbar" className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 backdrop-blur-xl ${scrolled ? "bg-white/90 shadow-[0_1px_0_rgba(16,36,61,0.08)]" : "bg-white/80"}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
        <Logo />
        <nav className="hidden xl:flex items-center gap-7" aria-label="Primary">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} data-testid={`nav-link-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) => `link-underline text-[14px] font-medium pb-1 ${isActive ? "active text-[#10243D]" : "text-[#4A5D75] hover:text-[#10243D]"}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/contact" data-testid="nav-book-consultation-btn"
            className="hidden sm:inline-flex items-center gap-2 bg-[#10243D] text-white text-[12px] font-semibold tracking-[0.14em] uppercase px-5 py-3 rounded-full hover:bg-[#1F4265] transition-colors duration-300 group">
            Book a Consultation
            <ArrowUpRight size={15} className="text-[#D5AE68] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <button data-testid="nav-mobile-menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu"
            className="xl:hidden h-11 w-11 grid place-items-center rounded-full border border-slate-200 text-[#10243D]">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div data-testid="mobile-nav-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="xl:hidden overflow-hidden bg-white border-t border-slate-200">
            <nav className="px-5 sm:px-8 py-6 flex flex-col">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === "/"} data-testid={`mobile-nav-link-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={({ isActive }) => `font-display text-2xl font-bold py-3 border-b border-slate-100 ${isActive ? "text-[#10243D]" : "text-[#4A5D75]"}`}>
                  {n.label}
                </NavLink>
              ))}
              <Link to="/contact" data-testid="mobile-book-consultation-btn" className="mt-6 inline-flex justify-center bg-[#D5AE68] text-[#10243D] font-semibold tracking-[0.14em] uppercase text-sm py-4 rounded-full">
                Book a Consultation
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
