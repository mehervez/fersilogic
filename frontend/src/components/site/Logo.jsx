import { Link } from "react-router-dom";
import { LOGO_URL } from "@/data/site";

export const LogoMark = ({ size = 40, className = "" }) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 rounded-lg bg-white ${className}`}
    style={{ width: size, height: size, backgroundImage: `url("${LOGO_URL}")`, backgroundSize: "170%", backgroundPosition: "50% 32%" }}
  />
);

export const Logo = ({ dark = false, testid = "site-logo" }) => (
  <Link to="/" data-testid={testid} className="flex items-center gap-3 group" aria-label="FersiLogic home">
    <LogoMark size={40} className="transition-transform duration-500 group-hover:rotate-[30deg]" />
    <span className="leading-none">
      <span className={`block font-display text-xl font-extrabold tracking-tight ${dark ? "text-white" : "text-[#10243D]"}`}>FersiLogic</span>
      <span className={`block font-mono-label text-[10.5px] tracking-[0.2em] uppercase mt-1 ${dark ? "text-[#D5AE68]" : "text-[#1F4265]"}`}>Cybersecurity Advisory</span>
    </span>
  </Link>
);
