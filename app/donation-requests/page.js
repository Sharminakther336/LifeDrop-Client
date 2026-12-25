"use client";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import RequestCard from "@/components/RequestCard";
import { Loading, Empty, ErrorBox, Pagination } from "@/components/ui";
import { apiFetch, qs } from "@/lib/api";
import { extractList, extractPagination } from "@/lib/utils";
import { BLOOD_GROUPS, DISTRICTS, getUpazilas } from "@/data/locations";

export default function DonationRequests() {
  const [filters, setFilters] = useState({ bloodGroup: "", district: "", upazila: "", search: "" });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`/donation-requests${qs({ ...filters, page, limit: 9 })}`);
      setError(""); const list = extractList(res);
      setItems(list);
      setTotalPages(extractPagination(res, list.length).totalPages);
    } catch (e) { setItems([]); setError(e.message); }
  }, [filters, page]);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => { setPage(1); setFilters((f) => ({ ...f, [k]: v, ...(k === "district" ? { upazila: "" } : {}) })); };
  return (
    <div className="pt-12">
      <span className="eyebrow">Pending requests</span>
      <h1 className="section-title mt-3">Donation requests</h1>
      <p className="mt-4 max-w-3xl text-lg font-medium leading-[1.65] text-slate-600">These patients are waiting right now. Open a request to see hospital details and offer to donate (login needed).</p>

      <form className="life-card mt-9 grid gap-5 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()} aria-label="Filter requests">
        <div><label className="life-label" htmlFor="f-search">Search</label><input id="f-search" className="life-input" placeholder="Recipient or hospital…" value={filters.search} onChange={(e) => set("search", e.target.value)} /></div>
        <div><label className="life-label" htmlFor="f-blood">Blood group</label>
          <select id="f-blood" className="life-input" value={filters.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}><option value="">All groups</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
        <div><label className="life-label" htmlFor="f-district">District</label>
          <select id="f-district" className="life-input" value={filters.district} onChange={(e) => set("district", e.target.value)}><option value="">All districts</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
        <div><label className="life-label" htmlFor="f-upazila">Upazila</label>
          <select id="f-upazila" className="life-input" value={filters.upazila} disabled={!filters.district} onChange={(e) => set("upazila", e.target.value)}><option value="">All upazilas</option>{getUpazilas(filters.district).map((u) => <option key={u}>{u}</option>)}</select></div>
      </form>

      <div className="mt-9">
        {items === null ? <Loading text="Loading requests…" />
          : error ? <ErrorBox message={error} onRetry={load} />
          : items.length === 0 ? <Empty title="No pending requests match" text="Try a different blood group or district — or check back soon." />
          : <><div className="grid auto-rows-fr gap-7 sm:grid-cols-2 lg:grid-cols-3">{items.map((r, i) => <RequestCard key={r._id || r.id || i} request={r} index={i} />)}</div>
            <Pagination page={page} totalPages={totalPages} onPage={setPage} /></>}
      </div>
      <p className="mt-10 flex items-center gap-2.5 text-base font-semibold text-slate-500"><Search size={20} /> Looking for a donor instead? Use the Search Donors page.</p>
    </div>
  );
}