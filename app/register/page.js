"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Droplets, UserPlus, ImagePlus } from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { uploadToImageBB } from "@/lib/utils";
import { BLOOD_GROUPS, DISTRICTS, getUpazilas } from "@/data/locations";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", bloodGroup: "", district: "", upazila: "", phone: "", password: "", confirm: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === "district" ? { upazila: "" } : {}) }));

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters."); return; }
    if (form.password !== form.confirm) { toast.error("Passwords do not match."); return; }
    setBusy(true);
    try {
      let image;
      if (file) image = await uploadToImageBB(file);
      const { error } = await signUp.email({
        email: form.email.trim(), password: form.password, name: form.name.trim(), image,
        bloodGroup: form.bloodGroup, district: form.district, upazila: form.upazila,
        phone: form.phone.trim() || undefined, callbackURL: "/dashboard",
      });
      if (error) throw new Error(error.message || "Registration failed. Try again.");
      toast.success("Account created. Welcome to LifeDrop!");
      router.push("/dashboard"); router.refresh();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-2xl pt-12">
      <div className="life-card p-8 sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-wine via-crimson to-rose text-white shadow-[0_16px_34px_rgba(200,16,46,0.4)]"><Droplets size={32} /></span>
        <h1 className="mt-5 text-center font-display text-4xl font-bold">Join as a donor</h1>
        <p className="mt-2 text-center text-lg text-slate-500">One account to donate, request blood and give funding</p>
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><label className="life-label" htmlFor="name">Full name *</label><input id="name" required className="life-input" value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div><label className="life-label" htmlFor="email">Email *</label><input id="email" type="email" required autoComplete="email" className="life-input" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div className="sm:col-span-2">
            <label className="life-label" htmlFor="avatar">Profile photo (optional)</label>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              {preview ? <img src={preview} alt="Avatar preview" className="h-14 w-14 rounded-full object-cover" /> : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-plum"><ImagePlus size={22} /></span>}
              <input id="avatar" type="file" accept="image/*" className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:font-semibold file:text-wine"
                onChange={(e) => { const f = e.target.files?.[0] || null; setFile(f); setPreview(f ? URL.createObjectURL(f) : ""); }} />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">No photo? No problem — we will show your initials instead.</p>
          </div>
          <div><label className="life-label" htmlFor="blood">Blood group *</label>
            <select id="blood" required className="life-input" value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}><option value="">Select group</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
          <div><label className="life-label" htmlFor="phone">Phone (optional)</label><input id="phone" className="life-input" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><label className="life-label" htmlFor="district">District *</label>
            <select id="district" required className="life-input" value={form.district} onChange={(e) => set("district", e.target.value)}><option value="">Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className="life-label" htmlFor="upazila">Upazila *</label>
            <select id="upazila" required disabled={!form.district} className="life-input" value={form.upazila} onChange={(e) => set("upazila", e.target.value)}><option value="">Select upazila</option>{getUpazilas(form.district).map((u) => <option key={u}>{u}</option>)}</select></div>
          <div><label className="life-label" htmlFor="password">Password *</label><input id="password" type="password" required minLength={6} autoComplete="new-password" className="life-input" value={form.password} onChange={(e) => set("password", e.target.value)} /></div>
          <div><label className="life-label" htmlFor="confirm">Confirm password *</label><input id="confirm" type="password" required autoComplete="new-password" className="life-input" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} /></div>
          <button disabled={busy} className="btn-life w-full !py-3 sm:col-span-2"><UserPlus size={18} /> {busy ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-[1.02rem] text-slate-600">Already have an account? <Link href="/login" className="font-bold text-crimson hover:text-wine">Login</Link></p>
      </div>
    </div>
  );
}