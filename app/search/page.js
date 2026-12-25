"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Search, RotateCcw, Download, Printer, MapPin, Phone, Mail } from "lucide-react";
import { Loading, Empty, ErrorBox, Avatar } from "@/components/ui";
import { apiFetch, qs } from "@/lib/api";
import { extractList, pick } from "@/lib/utils";
import { BLOOD_GROUPS, DISTRICTS, getUpazilas } from "@/data/locations";

export default function SearchDonors() {
  const [form, setForm] = useState({ bloodGroup: "", district: "", upazila: "" });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!form.bloodGroup && !form.district) { toast.error("Choose at least a blood group or a district."); return; }
    setLoading(true); setError("");
    try { const res = await apiFetch(`/donors/search${qs(form)}`); setResults(extractList(res)); }
    catch (err) { setError(err.message); setResults([]); } finally { setLoading(false); }
  }
  function clear() { setForm({ bloodGroup: "", district: "", upazila: "" }); setResults(null); setError(""); }
  function downloadCsv() {
    const rows = [["Name", "Blood group", "District", "Upazila", "Phone", "Email"],
      ...results.map((d) => [pick(d, "name"), pick(d, "bloodGroup"), pick(d, "district"), pick(d, "upazila"), pick(d, "phone"), pick(d, "email")])];
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "lifedrop-donors.csv"; a.click(); URL.revokeObjectURL(a.href);
  }
  return (
    <div className="pt-12">
      <span className="eyebrow">Find a donor</span>
      <h1 className="section-title mt-3">Search donors</h1>
      <p className="mt-4 max-w-3xl text-lg font-medium leading-[1.65] text-slate-600">Choose a blood group and area, then press search. Only active donors are shown.</p>

      <form onSubmit={submit} className="life-card no-print mt-9 grid gap-5 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-[1fr_1fr_1fr_auto]" aria-label="Search donors">
        <div><label className="life-label" htmlFor="s-blood">Blood group</label>
          <select id="s-blood" className="life-input" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}><option value="">Any group</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div><label className="life-label" htmlFor="s-district">District</label>
          <select id="s-district" className="life-input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value, upazila: "" })}><option value="">Any district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div><label className="life-label" htmlFor="s-upazila">Upazila</label>
          <select id="s-upazila" className="life-input" disabled={!form.district} value={form.upazila} onChange={(e) => setForm({ ...form, upazila: e.target.value })}><option value="">Any upazila</option>{getUpazilas(form.district).map((u) => <option key={u}>{u}</option>)}</select></div>
        <div className="flex items-end gap-3">
          <button disabled={loading} className="btn-life flex-1 lg:flex-none"><Search size={24} /> {loading ? "Searching…" : "Search"}</button>
          <button type="button" onClick={clear} className="btn-soft" aria-label="Clear search"><RotateCcw size={22} /></button>
        </div>
      </form>

      <div className="mt-9">
        {loading ? <Loading text="Searching donors…" />
          : results === null ? <Empty title="Your results will appear here" text="Pick a blood group or district above and press Search to see matching donors." />
          : error ? <ErrorBox message={error} />
          : results.length === 0 ? <Empty title="No donors found" text="Try widening the area — search the whole district, or a compatible blood group." />
          : <>
              <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xl font-extrabold">{results.length} donor{results.length !== 1 ? "s" : ""} found</p>
                <div className="flex gap-2">
                  <button onClick={downloadCsv} className="btn-soft"><Download size={22} /> Download CSV</button>
                  <button onClick={() => window.print()} className="btn-soft"><Printer size={22} /> Print / PDF</button>
                </div>
              </div>
              <div className="grid auto-rows-fr gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((d, i) => (
                  <article key={d._id || d.id || i} className="life-card flex h-full min-h-[330px] flex-col p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-4"><Avatar user={d} size={56} /><div><h2 className="line-clamp-2 min-h-[56px] break-words text-[24px] font-extrabold leading-[1.15]">{pick(d, "name") || "Donor"}</h2><p className="mt-1 text-[17px] font-semibold text-slate-500">Blood donor</p></div></div>
                      <span className="blood-badge font-display inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold shadow-[0_10px_22px_rgba(200,16,46,0.35)]">{pick(d, "bloodGroup") || "?"}</span>
                    </div>
                    <ul className="mt-auto space-y-3 pt-5 text-base font-bold text-[#5c3a44]">
                      <li className="flex min-h-8 items-center gap-3"><MapPin size={22} className="text-sage" /> {[pick(d, "upazila"), pick(d, "district")].filter(Boolean).join(", ") || "—"}</li>
                      {pick(d, "phone") && <li className="flex min-h-8 items-center gap-3"><Phone size={22} className="text-sage" /> <a className="hover:text-wine" href={`tel:${pick(d, "phone")}`}>{pick(d, "phone")}</a></li>}
                      {pick(d, "email") && <li className="flex min-h-8 items-center gap-3 break-all"><Mail size={22} className="shrink-0 text-sage" /> {pick(d, "email")}</li>}
                    </ul>
                  </article>
                ))}
              </div>
            </>}
      </div>
    </div>
  );
}