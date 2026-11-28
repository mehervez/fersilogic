import { motion } from "framer-motion";
import { BOOK_COVER_URL } from "@/data/site";

// The uploaded image is 848x1264 with a grey margin; the cover itself sits at x 104-744, y 131-1110.
const CROP = { width: "132.5%", left: "-16.25%", top: "-13.38%" };

export const BookMockup = ({ className = "" }) => (
  <div data-testid="ai-shield-book-mockup" className={`relative mx-auto w-[230px] sm:w-[270px] ${className}`} style={{ perspective: 1400 }}>
    <motion.div
      whileHover={{ rotateY: -24, rotateX: 4 }}
      transition={{ type: "spring", stiffness: 70, damping: 14 }}
      style={{ transformStyle: "preserve-3d", rotateY: -18 }}
      className="relative aspect-[640/979] w-full"
    >
      <div className="absolute inset-0 rounded-r-md rounded-l-sm bg-[#0A1828] shadow-[30px_30px_60px_rgba(0,0,0,0.45)] overflow-hidden">
        <img src={BOOK_COVER_URL} alt="The AI Shield: AI Cyber Threats and Defense Strategies, by Parvez Kersi Chhapgar" data-testid="ai-shield-cover-image" className="absolute max-w-none h-auto" style={CROP} />
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/45 to-transparent" />
      </div>
      <div className="absolute top-[2%] bottom-[2%] right-0 w-5 bg-gradient-to-r from-slate-200 to-white origin-right" style={{ transform: "translateZ(-20px) rotateY(90deg) translateX(10px)" }} />
    </motion.div>
  </div>
);
