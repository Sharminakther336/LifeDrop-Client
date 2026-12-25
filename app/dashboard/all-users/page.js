"use client";
// Admin only: search/filter users, block/unblock, change role (with confirm).
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, ShieldAlert } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch, qs } from "@/lib/api";
import { extractList, extractPagination, getId, pick } from "@/lib/utils";
import { Loading, Empty, ErrorBox, StatusBadge, Avatar, Pagination, ConfirmModal } from "@/components/ui";

export default function AllUsers() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null); // {user, patch, label}
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await apiFetch(`/admin/users${qs({ search, status, role, page, limit: 10 })}`, { auth: true });
      setError(""); const list = extractList(res); setItems(list); setTotalPages(extractPagination(res, list.length).totalPages);
    } catch (e) { setItems([]); setError(e.message); }
  }, [isAdmin, search, status, role, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  if (!isAdmin) return <div className="life-card mt-4 flex flex-col items-center gap-2 p-10 text-center"><ShieldAlert className="text-crimson" size={36} /><h1 className="text-xl font-extrabold">Access denied</h1><p className="text-slate-600">Only admins can manage users.</p></div>;

  async function runConfirm() {
    setBusy(true);
    try {
      await apiFetch(`/admin/users/${getId(confirm.user)}`, { method: "PATCH", auth: true, body: confirm.patch });
      toast.success("User updated."); setConfirm(null); load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  const action = (user, patch, label) => setConfirm({ user, patch, label });
  return (
    <div>
      <span className="eyebrow">Admin</span>
      <h1 className="section-title mt-3">All users</h1>
      <form className="life-card mt-6 grid gap-4 p-5 sm:grid-cols-3" onSubmit={(e) => e.preventDefault()} aria-label="Filter users">
        <div><label className="life-label" htmlFor="u-search">Search name/email</label>
          <span className="relative block"><Search size={17} className="absolute left-3 top-3 text-slate-400" /><input id="u-search" className="life-input !pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></span></div>
        <div><label className="life-label" htmlFor="u-status">Status</label>
          <select id="u-status" className="life-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option><option value="active">Active</option><option value="blocked">Blocked</option></select></div>
        <div><label className="life-label" htmlFor="u-role">Role</label>
          <select id="u-role" className="life-input" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">All</option><option value="donor">Donor</option><option value="volunteer">Volunteer</option><option value="admin">Admin</option></select></div>
      </form>
      <div className="mt-5">
        {items === null ? <Loading text="Loading users…" />
          : error ? <ErrorBox message={error} onRetry={load} />
          : items.length === 0 ? <Empty title="No users match" />
          : <div className="life-card overflow-x-auto"><table className="life-table w-full min-w-[760px]">
              <thead><tr><th>User</th><th>Email</th><th>Blood</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{items.map((u) => (
                <tr key={getId(u)}>
                  <td><span className="flex items-center gap-2.5"><Avatar user={u} size={38} /><span className="font-semibold">{pick(u, "name")}</span></span></td>
                  <td className="break-all">{pick(u, "email")}</td>
                  <td>{pick(u, "bloodGroup") || "—"}</td>
                  <td className="capitalize">{pick(u, "role") || "donor"}</td>
                  <td><StatusBadge status={pick(u, "status") || "active"} /></td>
                  <td><label className="sr-only" htmlFor={`act-${getId(u)}`}>Action for {pick(u, "name")}</label>
                    <select id={`act-${getId(u)}`} className="life-input !w-auto !py-1.5 text-sm" value="" onChange={(e) => {
                      const v = e.target.value;
                      if (v === "block") action(u, { status: "blocked" }, `Block ${pick(u, "name")}? They will not be able to create requests.`);
                      if (v === "unblock") action(u, { status: "active" }, `Unblock ${pick(u, "name")}?`);
                      if (v === "volunteer") action(u, { role: "volunteer" }, `Make ${pick(u, "name")} a volunteer?`);
                      if (v === "admin") action(u, { role: "admin" }, `Make ${pick(u, "name")} an admin? Admins have full access.`);
                      if (v === "donor") action(u, { role: "donor" }, `Make ${pick(u, "name")} a donor?`);
                    }}>
                      <option value="" disabled>Choose action…</option>
                      {pick(u, "status") === "blocked" ? <option value="unblock">Unblock</option> : <option value="block">Block</option>}
                      <option value="volunteer">Make volunteer</option>
                      <option value="admin">Make admin</option>
                      <option value="donor">Make donor</option>
                    </select></td>
                </tr>))}</tbody></table></div>}
        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
      <ConfirmModal open={!!confirm} busy={busy} title="Are you sure?" text={confirm?.label || ""} confirmLabel="Yes, do it" onConfirm={runConfirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
