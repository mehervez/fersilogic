import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Reveal } from "./Reveal";
import { api } from "@/lib/api";

export const photoUrl = (id) => `${process.env.REACT_APP_BACKEND_URL}/api/gallery/${id}/image`;

const useList = (path) => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let live = true;
    api.get(path).then((r) => { if (live && Array.isArray(r.data)) setItems(r.data); }).catch(() => {});
    return () => { live = false; };
  }, [path]);
  return items;
};

export const Stars = ({ rating }) => rating ? (
  <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} className={n <= rating ? "fill-[#D5AE68] text-[#D5AE68]" : "text-white/25"} />)}
  </span>
) : null;

export const ReaderReviews = () => {
  const reviews = useList("/reviews").slice(0, 3);
  if (!reviews.length) return null;
  return (
    <div data-testid="reader-reviews" className="mt-12">
      <p className="eyebrow text-[#D5AE68] mb-5">What readers say</p>
      <div className="grid sm:grid-cols-2 gap-4">
        {reviews.map((r) => (
          <figure key={r.id} data-testid={`reader-review-${r.id}`} className="rounded-xl border border-white/15 bg-white/5 backdrop-blur-sm p-5">
            <div className="flex items-center justify-between"><Quote size={18} className="text-[#D5AE68]" /><Stars rating={r.rating} /></div>
            <blockquote className="mt-3 text-[15px] text-slate-100 leading-relaxed">{r.text}</blockquote>
            <figcaption className="mt-4 text-sm text-slate-300"><span className="font-semibold text-white">{r.name}</span>{r.title && ` · ${r.title}`}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

export const LaunchGallery = () => {
  const photos = useList("/gallery");
  const [open, setOpen] = useState(null);
  if (!photos.length) return null;
  return (
    <div data-testid="launch-gallery" className="mt-10">
      <p className="eyebrow text-[#1F4265] mb-5">From the launch</p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 0.05}>
            <button type="button" onClick={() => setOpen(p)} data-testid={`gallery-photo-${p.id}`} aria-label={p.caption || "Open launch photo"} className="group relative block w-full aspect-[4/3] overflow-hidden rounded-xl bg-[#10243D]">
              <img src={photoUrl(p.id)} alt={p.caption || "The AI Shield launch at The Prompt Pune 2026"} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              {p.caption && <span className="absolute inset-x-0 bottom-0 p-3 pt-8 text-left text-xs text-white bg-gradient-to-t from-black/70 to-transparent">{p.caption}</span>}
            </button>
          </Reveal>
        ))}
      </div>
      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent data-testid="gallery-lightbox" className="max-w-4xl p-3 bg-[#0A1828] border-0">
          <DialogTitle className="text-white text-sm font-medium px-2 pt-1 pr-10">{open?.caption || "Launch photo"}</DialogTitle>
          {open && <img src={photoUrl(open.id)} alt={open.caption || "Launch photo"} className="w-full max-h-[78vh] object-contain rounded-lg" />}
        </DialogContent>
      </Dialog>
    </div>
  );
};
