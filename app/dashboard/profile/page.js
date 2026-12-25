"use client";
// Profile: read-only by default, Edit → editable → Save → read-only again.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Save, ImagePlus } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { uploadToImageBB, pick } from "@/lib/utils";
import { Loading, Avatar, StatusBadge } from "@/components/ui";
import { BLOOD_GROUPS, DISTRICTS, getUpazilas } from "@/data/locations";

export default function Profile() {
  const { data: session, refetch } = useSession();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch("/users/me", { auth: true })
      .then((r) => { const u = r.data || r; setProfile(u); setForm(u); })
      .catch(() => { const u = session?.user || {}; setProfile(u); setForm(u); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!profile) return <Loading text="Loading profile…" />;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v, ...(k === "district" ? { upazila: "" } : {}) }));

  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      let image = form.image;
      if (file) image = await uploadToImageBB(file);
      const res = await apiFetch("/users/me", { method: "PATCH", auth: true, body: { name: form.name, image, bloodGroup: form.bloodGroup, district: form.district, upazila: form.upazila, phone: form.phone } });
      const updated = res.data || { ...form, image };
      setProfile(updated); setForm(updated); setFile(null); setEditing(false);
      toast.success("Profile updated.");
      refetch?.();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }
  const dis = !editing;
  return (
    <div>
      <span className="eyebrow">My profile</span>
      <h1 className="section-title mt-3">Profile</h1>
      <form onSubmit={save} className="life-card mt-7 p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar user={{ name: form.name, image: file ? URL.createObjectURL(file) : form.image }} size={76} />
          <div className="flex-1">
            <h2 className="text-xl font-extrabold">{pick(profile, "name")}</h2>
            <p className="capitalize text-slate-500">{pick(profile, "role") || "donor"} · {pick(profile, "bloodGroup") || "blood group not set"}</p>
            <div className="mt-1.5"><StatusBadge status={pick(profile, "status") || "active"} /></div>
          </div>
          {!editing
            ? <button type="button" onClick={() => setEditing(true)} className="btn-life"><Pencil size={17} /> Edit profile</button>
            : <button disabled={busy} className="btn-life"><Save size={17} /> {busy ? "Saving…" : "Save changes"}</button>}
        </div>
        {editing && (
          <div className="mt-5">
            <label className="life-label" htmlFor="avatar">Change photo (optional, via ImageBB)</label>
            <span className="flex items-center gap-2 text-sm"><ImagePlus size={18} className="text-plum" />
              <input id="avatar" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="file:mr-3 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2 file:font-semibold file:text-wine" /></span>
          </div>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><label className="life-label" htmlFor="name">Full name</label><input id="name" disabled={dis} required className="life-input" value={form.name || ""} onChange={(e) => set("name", e.target.value)} /></div>
          <div><label className="life-label" htmlFor="email">Email (cannot change)</label><input id="email" readOnly className="life-input" value={form.email || ""} /></div>
          <div><label className="life-label" htmlFor="bloodGroup">Blood group</label>
            <select id="bloodGroup" disabled={dis} className="life-input" value={form.bloodGroup || ""} onChange={(e) => set("bloodGroup", e.target.value)}><option value="">Select group</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
          <div><label className="life-label" htmlFor="phone">Phone</label><input id="phone" disabled={dis} className="life-input" value={form.phone || ""} onChange={(e) => set("phone", e.target.value)} /></div>
          <div><label className="life-label" htmlFor="district">District</label>
            <select id="district" disabled={dis} className="life-input" value={form.district || ""} onChange={(e) => set("district", e.target.value)}><option value="">Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className="life-label" htmlFor="upazila">Upazila</label>
            <select id="upazila" disabled={dis || !form.district} className="life-input" value={form.upazila || ""} onChange={(e) => set("upazila", e.target.value)}><option value="">Select upazila</option>{getUpazilas(form.district).map((u) => <option key={u}>{u}</option>)}</select></div>
          <div><label className="life-label" htmlFor="role">Role</label><input id="role" readOnly className="life-input capitalize" value={form.role || "donor"} /></div>
          <div><label className="life-label" htmlFor="status">Status</label><input id="status" readOnly className="life-input capitalize" value={form.status || "active"} /></div>
        </div>
        {editing && <button type="button" onClick={() => { setForm(profile); setEditing(false); setFile(null); }} className="btn-soft mt-5">Cancel editing</button>}
      </form>
    </div>
  );
}
