"use client";
// Admin: full management. Volunteer: view + status update only.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, Pencil, Trash2, ShieldAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch, qs } from "@/lib/api";
import { extractList, extractPagination, formatDate, getId, pick } from "@/lib/utils";
import { Loading, Empty, ErrorBox, StatusBadge, BloodBadge, Pagination, ConfirmModal } from "@/components/ui";
import { BLOOD_GROUPS } from "@/data/locations";

const STATUSES = ["pending", "inprogress", "done", "canceled"];

export default function AllRequests() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const isAdmin = role === "admin";
  const isStaff = isAdmin || role === "volunteer";
  const [status, setStatus] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!isStaff) return;
    try {
      // Staff token + status=all returns every status from the list API.
      const res = await apiFetch(`/donation-requests${qs({ status: status || "all", bloodGroup, search, page, limit: 10 })}`, { auth: true });
      setError(""); const list = extractList(res); setItems(list); setTotalPages(extractPagination(res, list.length).totalPages);
    } catch (e) { setItems([]); setError(e.message); }
  }, [isStaff, status, bloodGroup, search, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  if (!isStaff) return <div className="life-card mt-4 flex flex-col items-center gap-2 p-10 text-center"><ShieldAlert className="text-crimson" size={36} /><h1 className="text-xl font-extrabold">Access denied</h1><p className="text-slate-600">Only admins and volunteers can manage all requests.</p></div>;

  async function changeStatus(req, next) {
    try {
      await apiFetch(`/donation-requests/${getId(req)}/status`, { method: "PATCH", auth: true, body: { status: next } });
      toast.success(`Status updated to ${next}.`); load();
    } catch (e) { toast.error(e.message); }
  }
  async function runDelete() {
    setBusy(true);
    try { await apiFetch(`/donation-requests/${getId(confirm)}`, { method: "DELETE", auth: true }); toast.success("Request deleted."); setConfirm(null); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <span className="eyebrow capitalize">{role}</span>
      <h1 className="section-title mt-3">All blood donation requests</h1>
      {!isAdmin && <p className="mt-2 text-slate-600">As a volunteer you can view requests and update their status.</p>}
      <form className="life-card mt-6 grid gap-4 p-5 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()} aria-label="Filter requests">
        <div><label className="life-label" htmlFor="a-search">Search</label><input id="a-search" className="life-input" placeholder="Recipient / hospital…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
        <div><label className="life-label" htmlFor="a-status">Status</label>
          <select id="a-status" className="life-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s === "inprogress" ? "In progress" : s}</option>)}</select></div>
        <div><label className="life-label" htmlFor="a-blood">Blood group</label>
          <select id="a-blood" className="life-input" value={bloodGroup} onChange={(e) => { setBloodGroup(e.target.value); setPage(1); }}><option value="">All groups</option>{BLOOD_GROUPS.map((g) => <option key={g}>{g}</option>)}</select></div>
      </form>
      <div className="mt-5">
        {items === null ? <Loading text="Loading requests…" />
          : error ? <ErrorBox message={error} onRetry={load} />
          : items.length === 0 ? <Empty title="No requests match" />
          : <div className="life-card overflow-x-auto"><table className="life-table w-full min-w-[840px]">
              <thead><tr><th>Recipient</th><th>Location</th><th>Date</th><th>Blood</th><th>Status</th><th>Update status</th><th>Actions</th></tr></thead>
              <tbody>{items.map((r) => (
                <tr key={getId(r)}>
                  <td className="font-semibold">{pick(r, "recipientName", "name")}<br /><span className="text-sm font-normal text-slate-500">{pick(r, "requesterName")}</span></td>
                  <td>{[pick(r, "recipientUpazila", "upazila"), pick(r, "recipientDistrict", "district")].filter(Boolean).join(", ")}</td>
                  <td>{formatDate(pick(r, "donationDate", "date"))}</td>
                  <td><BloodBadge group={pick(r, "bloodGroup")} /></td>
                  <td><StatusBadge status={r.status} /></td>
                  <td><label className="sr-only" htmlFor={`st-${getId(r)}`}>Status for {pick(r, "recipientName", "name")}</label>
                    <select id={`st-${getId(r)}`} className="life-input !w-auto !py-1.5 text-sm capitalize" value={String(r.status || "pending").toLowerCase()} onChange={(e) => changeStatus(r, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s === "inprogress" ? "In progress" : s}</option>)}
                    </select></td>
                  <td><div className="flex flex-wrap gap-1.5">
                    <Link href={`/donation-requests/${getId(r)}`} className="btn-soft !px-3 !py-1.5 text-sm"><Eye size={15} /> View</Link>
                    {isAdmin && <>
                      <Link href={`/dashboard/edit-donation-request/${getId(r)}`} className="btn-soft !px-3 !py-1.5 text-sm"><Pencil size={15} /> Edit</Link>
                      <button onClick={() => setConfirm(r)} className="btn-soft !px-3 !py-1.5 text-sm !text-wine"><Trash2 size={15} /> Delete</button>
                    </>}
                  </div></td>
                </tr>))}</tbody></table></div>}
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
      <ConfirmModal open={!!confirm} busy={busy} danger title="Delete this request?"
        text={confirm ? `Recipient: ${pick(confirm, "recipientName", "name")} (${pick(confirm, "bloodGroup")}). This cannot be undone.` : ""}
        confirmLabel="Delete" onConfirm={runDelete} onClose={() => setConfirm(null)} />
    </div>
  );
}
