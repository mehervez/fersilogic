import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { api, apiError } from "@/lib/api";

const EMPTY = { title: "", slug: "", category: "Insights", excerpt: "", content: "", read_minutes: 5, published: true };

export const ArticleEditor = ({ article, open, onClose, onSaved }) => {
  const [f, setF] = useState(article ? { ...EMPTY, ...article } : EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = { title: f.title, slug: f.slug, category: f.category, excerpt: f.excerpt, content: f.content, read_minutes: Number(f.read_minutes) || 5, published: f.published };
    try {
      if (article?._id) await api.put(`/admin/articles/${article._id}`, body);
      else await api.post("/admin/articles", body);
      toast.success("Article saved");
      onSaved();
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-lenis-prevent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="article-editor-dialog">
        <DialogHeader><DialogTitle className="font-display text-2xl">{article ? "Edit article" : "New article"}</DialogTitle></DialogHeader>
        <form onSubmit={save} className="space-y-4">
          <Input required minLength={3} placeholder="Title" value={f.title} onChange={set("title")} data-testid="editor-title-input" />
          <div className="grid sm:grid-cols-3 gap-4">
            <Input placeholder="Slug (auto from title)" value={f.slug} onChange={set("slug")} data-testid="editor-slug-input" />
            <Input placeholder="Category" value={f.category} onChange={set("category")} data-testid="editor-category-input" />
            <Input type="number" min={1} max={60} placeholder="Read minutes" value={f.read_minutes} onChange={set("read_minutes")} data-testid="editor-minutes-input" />
          </div>
          <Textarea rows={2} placeholder="Excerpt" value={f.excerpt} onChange={set("excerpt")} data-testid="editor-excerpt-input" />
          <Textarea rows={12} placeholder={"Content. Separate paragraphs with a blank line. Start a line with '## ' for a heading."} value={f.content} onChange={set("content")} data-testid="editor-content-input" />
          <label className="flex items-center gap-3 text-sm"><Switch checked={f.published} onCheckedChange={(v) => setF((s) => ({ ...s, published: v }))} data-testid="editor-published-switch" /> Published</label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-3 rounded-full border border-slate-300" data-testid="editor-cancel-btn">Cancel</button>
            <button disabled={busy} className="px-6 py-3 rounded-full bg-[#10243D] text-white font-semibold disabled:opacity-60" data-testid="editor-save-btn">Save article</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
