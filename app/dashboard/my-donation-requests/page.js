"use client";
// My requests: status filter, pagination, view/edit/delete, done/cancel when in progress.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Eye, Pencil, Trash2, CheckCircle2, XCircle, PlusCircle } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import { extractList, extractPagination, formatDate, getId, pick } from "@/lib/utils";
import { Loading, Empty, ErrorBox, StatusBadge, BloodBadge, Pagination, ConfirmModal } from "@/components/ui";

export default function MyRequests() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null); // {type:'delete'|'done'|'canceled', req}
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`/donation-requests/my${qs({ status, page, limit: 10 })}`, { auth: true });
      setError(""); const list = extractList(res); setItems(list); setTotalPages(extractPagination(res, list.length).totalPages);
    } catch (e) { setItems([]); setError(e.message); }
  }, [status, page]);
  useEffect(() => { load(); }, [load]);

  async function runConfirm() {
    const { type, req } = confirm; setBusy(true);
    try {
      if (type === "delete") { await apiFetch(`/donation-requests/${getId(req)}`, { method: "DELETE", auth: true }); toast.success("Request deleted."); }
      else { await apiFetch(`/donation-requests/${getId(req)}/status`, { method: "PATCH", auth: true, body: { status: type } }); toast.success(type === "done" ? "Marked as done. Alhamdulillah!" : "Request canceled."); }
      setConfirm(null); load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <span className="eyebrow">My requests</span>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">My donation requests</h1>
        <Link href="/dashboard/create-donation-request" className="btn-life"><PlusCircle size={18} /> Create request</Link>
      </div>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {["", "pending", "inprogress", "done", "canceled"].map((s) => (
          <button key={s || "all"} aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1); }}
            className={`rounded-full px-4 py-2 font-semibold capitalize transition ${status === s ? "bg-crimson text-white" : "bg-cream text-wine hover:bg-sand"}`}>{s === "inprogress" ? "In progress" : s || "All"}</button>
        ))}
      </div>
      <div className="mt-5">
        {items === null ? <Loading text="Loading your requests…" />
          : error ? <ErrorBox message={error} onRetry={load} />
          : items.length === 0 ? <Empty title="No requests found" text="Create a donation request when a patient needs blood." />
          : <div className="life-card overflow-x-auto"><table className="life-table w-full min-w-[780px]">
              <thead><tr><th>Recipient</th><th>Location</th><th>Date & time</th><th>Blood</th><th>Status</th><th>Donor</th><th>Actions</th></tr></thead>
              <tbody>{items.map((r) => {
                const st = String(r.status || "").toLowerCase();
                return <tr key={getId(r)}>
                  <td className="font-semibold">{pick(r, "recipientName", "name")}</td>
                  <td>{[pick(r, "recipientUpazila", "upazila"), pick(r, "recipientDistrict", "district")].filter(Boolean).join(", ")}</td>
                  <td>{formatDate(pick(r, "donationDate", "date"))}<br /><span className="text-sm text-slate-500">{pick(r, "donationTime", "time")}</span></td>
                  <td><BloodBadge group={pick(r, "bloodGroup")} /></td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>{st === "inprogress" || st === "done" ? <span>{pick(r, "donorName") || "—"}<br /><span className="text-sm text-slate-500">{pick(r, "donorEmail")}</span></span> : "—"}</td>
                  <td><div className="flex flex-wrap gap-1.5">
                    <Link href={`/donation-requests/${getId(r)}`} className="btn-soft !px-3 !py-1.5 text-sm"><Eye size={15} /> View</Link>
                    <Link href={`/dashboard/edit-donation-request/${getId(r)}`} className="btn-soft !px-3 !py-1.5 text-sm"><Pencil size={15} /> Edit</Link>
                    <button onClick={() => setConfirm({ type: "delete", req: r })} className="btn-soft !px-3 !py-1.5 text-sm !text-wine"><Trash2 size={15} /> Delete</button>
                    {st === "inprogress" && <>
                      <button onClick={() => setConfirm({ type: "done", req: r })} className="btn-soft !px-3 !py-1.5 text-sm"><CheckCircle2 size={15} /> Done</button>
                      <button onClick={() => setConfirm({ type: "canceled", req: r })} className="btn-soft !px-3 !py-1.5 text-sm"><XCircle size={15} /> Cancel</button>
                    </>}
                  </div></td>
                </tr>;
              })}</tbody></table></div>}
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
      <ConfirmModal open={!!confirm} busy={busy} danger={confirm?.type === "delete"}
        title={confirm?.type === "delete" ? "Delete this request?" : confirm?.type === "done" ? "Mark as done?" : "Cancel this request?"}
        text={confirm ? `Recipient: ${pick(confirm.req, "recipientName", "name")} (${pick(confirm.req, "bloodGroup")}). This cannot be undone.` : ""}
        confirmLabel={confirm?.type === "delete" ? "Delete" : "Yes, confirm"}
        onConfirm={runConfirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
