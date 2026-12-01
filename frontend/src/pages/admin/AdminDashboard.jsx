import { useCallback, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, LogOut } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/site/Logo";
import { api, apiError, formatDate } from "@/lib/api";
import { useAdmin } from "./AdminLogin";
import { ArticleEditor } from "./ArticleEditor";
import { ReviewsAdmin, GalleryAdmin } from "./BookAdmin";

const Enquiries = ({ items, reload }) => {
  const update = async (id, status) => { try { await api.patch(`/admin/enquiries/${id}`, { status }); reload(); } catch (e) { toast.error(apiError(e)); } };
  const remove = async (id) => { if (!window.confirm("Delete this enquiry?")) return; await api.delete(`/admin/enquiries/${id}`); reload(); };
  if (!items.length) return <p className="py-10 text-[#4A5D75]" data-testid="enquiries-empty">No enquiries yet.</p>;
  return (
    <div className="space-y-4" data-testid="enquiries-list">
      {items.map((e) => (
        <div key={e._id} className="bg-white rounded-xl border border-slate-200 p-6" data-testid={`enquiry-${e._id}`}>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <p className="font-display text-lg font-bold">{e.name} <span className="font-normal text-[#4A5D75] text-sm">· {e.company || "—"} {e.role && `· ${e.role}`}</span></p>
              <a href={`mailto:${e.email}`} className="text-sm text-[#1F4265] underline">{e.email}</a>
              <p className="mt-2 text-sm text-[#4A5D75]">{[e.service, e.package].filter(Boolean).join(" · ") || "General enquiry"}</p>
              <p className="text-sm text-[#4A5D75]">Preferred: {e.preferred_date || "—"} {e.preferred_time && `· ${e.preferred_time}`}</p>
              {e.message && <p className="mt-3 text-[15px] whitespace-pre-line">{e.message}</p>}
              <p className="mt-3 text-xs text-[#4A5D75]">Received {formatDate(e.created_at)} · email notification: {e.email_status}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Select value={e.status} onValueChange={(v) => update(e._id, v)}>
                <SelectTrigger className="w-36" data-testid={`enquiry-status-${e._id}`}><SelectValue /></SelectTrigger>
                <SelectContent>{["new", "contacted", "closed"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              <button onClick={() => remove(e._id)} className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 hover:bg-red-50" data-testid={`enquiry-delete-${e._id}`} aria-label="Delete"><Trash2 size={16} /></button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const Leads = ({ items, reload }) => {
  const remove = async (id) => { if (!window.confirm("Permanently delete this lead?")) return; try { await api.delete(`/admin/leads/${id}`); reload(); } catch (e) { toast.error(apiError(e)); } };
  if (!items.length) return <p className="py-10 text-[#4A5D75]" data-testid="leads-empty">No checklist downloads yet.</p>;
  return (
    <div className="space-y-3" data-testid="leads-list">
      {items.map((l) => (
        <div key={l._id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4" data-testid={`lead-${l._id}`}>
          <div>
            <p className="font-display font-bold">{l.name} <span className="font-normal text-[#4A5D75] text-sm">· {l.company || "—"}</span></p>
            <a href={`mailto:${l.email}`} className="text-sm text-[#1F4265] underline">{l.email}</a>
            <p className="mt-1 text-xs text-[#4A5D75]">{l.resource} · {formatDate(l.created_at)} · {l.downloads} request{l.downloads === 1 ? "" : "s"} · email: {l.email_status}</p>
            {l.quiz_score != null && <p className="mt-1 text-sm font-semibold text-[#10243D]" data-testid={`lead-score-${l._id}`}>Readiness quiz: {l.quiz_score}% · {l.quiz_band}</p>}
          </div>
          <button onClick={() => remove(l._id)} className="h-10 w-10 shrink-0 grid place-items-center rounded-full border border-slate-200 hover:bg-red-50" data-testid={`lead-delete-${l._id}`} aria-label="Delete"><Trash2 size={16} /></button>
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [user] = useAdmin();
  const nav = useNavigate();
  const [enquiries, setEnquiries] = useState([]);
  const [articles, setArticles] = useState([]);
  const [leads, setLeads] = useState([]);
  const [retention, setRetention] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const [e, a, l] = await Promise.all([api.get("/admin/enquiries"), api.get("/admin/articles"), api.get("/admin/leads")]);
      setLeads(Array.isArray(l.data) ? l.data : []);
      api.get("/admin/retention").then((r) => setRetention(r.data)).catch(() => {});
      setEnquiries(Array.isArray(e.data) ? e.data : []);
      setArticles(Array.isArray(a.data) ? a.data : []);
    } catch (err) { toast.error(apiError(err)); }
  }, []);

  useEffect(() => { if (user) load(); }, [user, load]);

  if (user === false) return <Navigate to="/admin/login" replace />;
  if (!user) return <div className="min-h-screen bg-[#F3F6F9]" />;

  const logout = async () => { await api.post("/auth/logout"); nav("/admin/login"); };
  const removeArticle = async (id) => { if (!window.confirm("Delete this article?")) return; await api.delete(`/admin/articles/${id}`); load(); };

  return (
    <div className="min-h-screen bg-[#F3F6F9]" data-testid="admin-dashboard">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between">
          <Logo />
          <button onClick={logout} data-testid="admin-logout-btn" className="inline-flex items-center gap-2 text-sm font-medium"><LogOut size={16} /> Sign out</button>
        </div>
      </header>
      <div className="max-w-6xl mx-auto px-5 py-10">
        <p data-testid="admin-retention-note" className="mb-6 text-sm text-[#4A5D75]">Enquiries and checklist leads are deleted automatically 24 months after they were last updated. {retention?.last_run ? `Last cleanup: ${formatDate(retention.last_run.finished_at)} (${retention.last_run.enquiries_deleted} enquiries, ${retention.last_run.leads_deleted} leads removed).` : "No cleanup has run yet."}</p>
        <Tabs defaultValue="enquiries">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="enquiries" data-testid="admin-tab-enquiries">Enquiries ({enquiries.length})</TabsTrigger>
            <TabsTrigger value="articles" data-testid="admin-tab-articles">Articles ({articles.length})</TabsTrigger>
            <TabsTrigger value="leads" data-testid="admin-tab-leads">Checklist leads ({leads.length})</TabsTrigger>
            <TabsTrigger value="reviews" data-testid="admin-tab-reviews">Book reviews</TabsTrigger>
            <TabsTrigger value="gallery" data-testid="admin-tab-gallery">Launch gallery</TabsTrigger>
          </TabsList>
          <TabsContent value="enquiries" className="mt-6"><Enquiries items={enquiries} reload={load} /></TabsContent>
          <TabsContent value="leads" className="mt-6"><Leads items={leads} reload={load} /></TabsContent>
          <TabsContent value="reviews" className="mt-6"><ReviewsAdmin /></TabsContent>
          <TabsContent value="gallery" className="mt-6"><GalleryAdmin /></TabsContent>
          <TabsContent value="articles" className="mt-6">
            <button onClick={() => setEditing({})} data-testid="admin-new-article-btn" className="mb-5 inline-flex items-center gap-2 bg-[#10243D] text-white px-5 py-3 rounded-full font-semibold"><Plus size={16} /> New article</button>
            <div className="space-y-3">
              {articles.map((a) => (
                <div key={a._id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4" data-testid={`admin-article-${a.slug}`}>
                  <div>
                    <p className="font-display font-bold">{a.title}</p>
                    <p className="text-xs text-[#4A5D75] mt-1">{a.category} · {formatDate(a.created_at)} · {a.published ? "Published" : "Draft"}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => setEditing(a)} className="h-10 w-10 grid place-items-center rounded-full border border-slate-200" data-testid={`admin-article-edit-${a.slug}`} aria-label="Edit"><Pencil size={16} /></button>
                    <button onClick={() => removeArticle(a._id)} className="h-10 w-10 grid place-items-center rounded-full border border-slate-200 hover:bg-red-50" data-testid={`admin-article-delete-${a.slug}`} aria-label="Delete"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {editing && <ArticleEditor open article={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </div>
  );
}
