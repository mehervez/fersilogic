import { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/site/Logo";
import { api, apiError } from "@/lib/api";

export const useAdmin = () => {
  const [user, setUser] = useState(null);
  useEffect(() => {
    let live = true;
    api.get("/auth/me").then((r) => live && setUser(r.data))
      .catch(() => api.post("/auth/refresh").then((r) => live && setUser(r.data)).catch(() => live && setUser(false)));
    return () => { live = false; };
  }, []);
  return [user, setUser];
};

export default function AdminLogin() {
  const [user] = useAdmin();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/auth/login", { email, password });
      nav("/admin");
    } catch (err) {
      toast.error(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#F3F6F9] px-5">
      <form onSubmit={submit} data-testid="admin-login-form" className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-10 shadow-xl">
        <Logo />
        <h1 className="mt-10 font-display text-3xl font-bold">Admin sign in</h1>
        <p className="mt-2 text-sm text-[#4A5D75]">Manage insights and consultation enquiries.</p>
        <div className="mt-8 space-y-4">
          <Input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="admin-email-input" className="h-12" />
          <Input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="admin-password-input" className="h-12" />
        </div>
        <button disabled={busy} data-testid="admin-login-submit" className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-[#10243D] text-white font-semibold py-4 rounded-full hover:bg-[#1F4265] disabled:opacity-60">
          {busy && <Loader2 className="animate-spin" size={16} />} Sign in
        </button>
      </form>
    </div>
  );
}
