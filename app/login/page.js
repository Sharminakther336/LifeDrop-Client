"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Droplets, LogIn } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { Loading } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/dashboard";
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    const { error } = await signIn.email({ email: form.email.trim(), password: form.password, callbackURL: next });
    setBusy(false);
    if (error) { toast.error(error.message || "Login failed. Check email and password."); return; }
    toast.success("Welcome back to LifeDrop!");
    router.push(next); router.refresh();
  }
  return (
    <div className="mx-auto max-w-md pt-12">
      <div className="life-card p-8 sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-wine via-crimson to-rose text-white shadow-[0_16px_34px_rgba(200,16,46,0.4)]"><Droplets size={32} /></span>
        <h1 className="mt-5 text-center font-display text-4xl font-bold">Welcome back</h1>
        <p className="mt-2 text-center text-lg text-slate-500">Login to your LifeDrop account</p>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div><label className="life-label" htmlFor="email">Email *</label><input id="email" type="email" required autoComplete="email" className="life-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="life-label" htmlFor="password">Password *</label><input id="password" type="password" required autoComplete="current-password" className="life-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <button disabled={busy} className="btn-life w-full !py-3"><LogIn size={18} /> {busy ? "Logging in…" : "Login"}</button>
        </form>
        <p className="mt-6 text-center text-[1.02rem] text-slate-600">New to LifeDrop? <Link href="/register" className="font-bold text-crimson hover:text-wine">Create an account</Link></p>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense fallback={<Loading />}><LoginForm /></Suspense>; }