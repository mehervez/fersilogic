import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2, Pencil, Plus, Upload, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, apiError } from "@/lib/api";
import { photoUrl } from "@/components/site/BookExtras";

const useAdminList = (path) => {
  const [items, setItems] = useState([]);
  const load = useCallback(() => api.get(path).then((r) => setItems(Array.isArray(r.data) ? r.data : [])).catch((e) => toast.error(apiError(e))), [path]);
  useEffect(() => { load(); }, [load]);
  return [items, load];
};

const EMPTY = { name: "", title: "", text: "", rating: "5", published: true };

function ReviewForm({ review, onDone }) {
  const [f, setF] = useState(review ? { ...review, rating: String(review.rating || "none") } : EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { name: f.name, title: f.title, text: f.text, rating: f.rating === "none" ? null : Number(f.rating), published: f.published };
    try {
      if (review) await api.put(`/admin/reviews/${review.id}`, body); else await api.post("/admin/reviews", body);
      toast.success("Review saved");
      onDone();
    } catch (err) { toast.error(apiError(err)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={save} data-testid="review-form" className="bg-white rounded-xl border border-slate-200 p-6 grid sm:grid-cols-2 gap-4 mb-6">
      <Input required minLength={2} maxLength={80} placeholder="Reader name *" value={f.name} onChange={set("name")} data-testid="review-name-input" />
      <Input maxLength={120} placeholder="Role, company or where it was posted (optional)" value={f.title} onChange={set("title")} data-testid="review-title-input" />
      <Textarea required minLength={10} maxLength={600} rows={3} placeholder="Review text, exactly as the reader wrote it *" value={f.text} onChange={set("text")} data-testid="review-text-input" className="sm:col-span-2" />
      <Select value={f.rating} onValueChange={(v) => setF((s) => ({ ...s, rating: v }))}>
        <SelectTrigger data-testid="review-rating-select"><SelectValue /></SelectTrigger>
        <SelectContent>{["5", "4", "3", "2", "1"].map((n) => <SelectItem key={n} value={n}>{n} stars</SelectItem>)}<SelectItem value="none">No star rating</SelectItem></SelectContent>
      </Select>
      <label className="flex items-center gap-3 text-sm"><Switch checked={f.published} onCheckedChange={(v) => setF((s) => ({ ...s, published: v }))} data-testid="review-published-switch" /> Show on the book page</label>
      <div className="sm:col-span-2 flex gap-3">
        <button type="submit" disabled={busy} data-testid="review-save-btn" className="bg-[#10243D] text-white px-5 py-2.5 rounded-full font-semibold disabled:opacity-60">Save review</button>
        <button type="button" onClick={onDone} data-testid="review-cancel-btn" className="px-5 py-2.5 rounded-full border border-slate-300">Cancel</button>
      </div>
    </form>
  );
}

export const ReviewsAdmin = () => {
  const [items, load] = useAdminList("/admin/reviews");
  const [editing, setEditing] = useState(null);
  const approve = async (r) => { try { await api.put(`/admin/reviews/${r.id}`, { name: r.name, title: r.title, text: r.text, rating: r.rating, published: true }); toast.success("Review published"); load(); } catch (e) { toast.error(apiError(e)); } };
  const remove = async (id) => { if (!window.confirm("Remove this review?")) return; try { await api.delete(`/admin/reviews/${id}`); load(); } catch (e) { toast.error(apiError(e)); } };
  return (
    <div data-testid="reviews-admin">
      <p className="text-sm text-[#4A5D75] mb-4">Add genuine reader reviews only. The three most recent published reviews appear beside the Buy buttons on The AI Shield page. Readers can send their own at <a href="/the-ai-shield/review" target="_blank" rel="noreferrer" className="underline text-[#10243D]" data-testid="review-share-link">{window.location.origin}/the-ai-shield/review</a>; those wait here for your approval.</p>
      {editing ? <ReviewForm key={editing.id || "new"} review={editing.id ? editing : null} onDone={() => { setEditing(null); load(); }} />
        : <button onClick={() => setEditing({})} data-testid="review-new-btn" className="mb-5 inline-flex items-center gap-2 bg-[#10243D] text-white px-5 py-3 rounded-full font-semibold"><Plus size={16} /> Add review</button>}
      {!items.length && <p className="py-6 text-[#4A5D75]" data-testid="reviews-empty">No reviews yet.</p>}
      <div className="space-y-3">
        {items.map((r) => (
          <div key={r.id} data-testid={`admin-review-${r.id}`} className="bg-white rounded-xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div>
              <p className="font-display font-bold">{r.name} <span className="font-normal text-sm text-[#4A5D75]">{r.title && `· ${r.title}`} · {r.rating ? `${r.rating} stars` : "no rating"} · {r.source === "reader" ? "Sent by reader" : "Added by you"}</span>
                <span data-testid={`admin-review-status-${r.id}`} className={`ml-2 text-xs font-semibold px-2.5 py-1 rounded-full ${r.published ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{r.published ? "Published" : r.source === "reader" ? "Awaiting approval" : "Hidden"}</span></p>
              <p className="mt-2 text-[15px] text-[#4A5D75]">{r.text}</p>
            </div>
            <div className="flex gap-2 shrink-0 items-center">
              {!r.published && <button onClick={() => approve(r)} data-testid={`admin-review-approve-${r.id}`} className="px-4 h-10 rounded-full bg-[#10243D] text-white text-sm font-semibold">Approve</button>}
              <button onClick={() => setEditing(r)} data-testid={`admin-review-edit-${r.id}`} aria-label="Edit" className="h-10 w-10 grid place-items-center rounded-full border border-slate-200"><Pencil size={16} /></button>
              <button onClick={() => remove(r.id)} data-testid={`admin-review-delete-${r.id}`} aria-label="Remove" className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const GalleryAdmin = () => {
  const [items, load] = useAdminList("/gallery");
  const [caption, setCaption] = useState("");
  const [progress, setProgress] = useState(null);

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    for (const [i, file] of files.entries()) {
      if (file.size > 8 * 1024 * 1024) { toast.error(`${file.name} is larger than 8 MB.`); continue; }
      const body = new FormData();
      body.append("file", file);
      body.append("caption", files.length === 1 ? caption : "");
      try {
        await api.post("/admin/gallery", body, { onUploadProgress: (p) => setProgress(`Uploading ${i + 1} of ${files.length}: ${Math.round((p.loaded / (p.total || file.size)) * 100)}%`) });
      } catch (err) { toast.error(`${file.name}: ${apiError(err)}`); }
    }
    setProgress(null);
    setCaption("");
    load();
  };
  const saveCaption = async (id, value) => { try { await api.patch(`/admin/gallery/${id}`, { caption: value }); toast.success("Caption saved"); load(); } catch (e) { toast.error(apiError(e)); } };
  const remove = async (id) => { if (!window.confirm("Remove this photo from the gallery?")) return; try { await api.delete(`/admin/gallery/${id}`); load(); } catch (e) { toast.error(apiError(e)); } };

  return (
    <div data-testid="gallery-admin">
      <p className="text-sm text-[#4A5D75] mb-4">Photos appear beneath the launch poster on The AI Shield page. JPEG, PNG or WebP, up to 8 MB each. You can select several at once.</p>
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row gap-3 sm:items-center mb-6">
        <Input maxLength={160} placeholder="Caption (optional, for a single photo)" value={caption} onChange={(e) => setCaption(e.target.value)} data-testid="gallery-caption-input" className="sm:flex-1" />
        <label className={`inline-flex items-center justify-center gap-2 bg-[#10243D] text-white px-5 py-2.5 rounded-full font-semibold cursor-pointer ${progress ? "opacity-60 pointer-events-none" : ""}`}>
          {progress ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Upload photos
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} data-testid="gallery-file-input" className="sr-only" />
        </label>
      </div>
      {progress && <p data-testid="gallery-upload-progress" className="mb-4 text-sm text-[#1F4265]">{progress}</p>}
      {!items.length && <p className="py-6 text-[#4A5D75]" data-testid="gallery-empty">No photos yet.</p>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((p) => (
          <div key={p.id} data-testid={`admin-photo-${p.id}`} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <img src={photoUrl(p.id)} alt={p.caption || "Launch photo"} className="w-full aspect-[4/3] object-cover" />
            <div className="p-3 flex gap-2">
              <Input defaultValue={p.caption} maxLength={160} placeholder="Caption" onBlur={(e) => e.target.value !== p.caption && saveCaption(p.id, e.target.value)} data-testid={`admin-photo-caption-${p.id}`} />
              <button onClick={() => remove(p.id)} data-testid={`admin-photo-delete-${p.id}`} aria-label="Remove" className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
