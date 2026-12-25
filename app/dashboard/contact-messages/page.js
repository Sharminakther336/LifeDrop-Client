"use client";
// Admin only: read contact messages, mark read/replied, delete.
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Mail, Trash2, ShieldAlert, CheckCheck } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { extractList, formatDate, getId, pick } from "@/lib/utils";
import { Loading, Empty, ErrorBox, StatusBadge, ConfirmModal, Modal } from "@/components/ui";

export default function ContactMessages() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    try { const res = await apiFetch("/admin/contact-messages", { auth: true }); setError(""); setItems(extractList(res)); }
    catch (e) { setItems([]); setError(e.message); }
  }, [isAdmin]);
  useEffect(() => { load(); }, [load]);

  if (!isAdmin) return <div className="life-card mt-4 flex flex-col items-center gap-2 p-10 text-center"><ShieldAlert className="text-crimson" size={36} /><h1 className="text-xl font-extrabold">Access denied</h1><p className="text-slate-600">Only admins can read contact messages.</p></div>;

  async function setStatus(msg, status) {
    try { await apiFetch(`/admin/contact-messages/${getId(msg)}`, { method: "PATCH", auth: true, body: { status } }); toast.success(`Marked as ${status}.`); load(); }
    catch (e) { toast.error(e.message); }
  }
  async function openMessage(msg) {
    setReading(msg);
    if (String(pick(msg, "status") || "unread").toLowerCase() === "unread") setStatus(msg, "read");
  }
  async function runDelete() {
    setBusy(true);
    try { await apiFetch(`/admin/contact-messages/${getId(confirm)}`, { method: "DELETE", auth: true }); toast.success("Message deleted."); setConfirm(null); setReading(null); load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <span className="eyebrow">Admin</span>
      <h1 className="section-title mt-3">Contact messages</h1>
      <div className="mt-6">
        {items === null ? <Loading text="Loading messages…" />
          : error ? <ErrorBox message={error} onRetry={load} />
          : items.length === 0 ? <Empty title="No messages yet" text="Messages from the home page contact form will appear here." />
          : <div className="grid gap-4">{items.map((m) => (
              <article key={getId(m)} className="life-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h2 className="flex items-center gap-2 font-extrabold"><Mail size={18} className="text-crimson" /> {pick(m, "subject") || "(No subject)"}</h2>
                    <p className="mt-1 text-sm text-slate-500">{pick(m, "name")} · {pick(m, "email")} {pick(m, "phone") && `· ${pick(m, "phone")}`} · {formatDate(pick(m, "createdAt", "date"))}</p></div>
                  <StatusBadge status={pick(m, "status") || "unread"} />
                </div>
                <p className="mt-3 line-clamp-2 text-slate-600">{pick(m, "message")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={() => openMessage(m)} className="btn-soft !py-1.5 text-sm">Read</button>
                  <button onClick={() => setStatus(m, "replied")} className="btn-soft !py-1.5 text-sm"><CheckCheck size={15} /> Mark replied</button>
                  <button onClick={() => setConfirm(m)} className="btn-soft !py-1.5 text-sm !text-wine"><Trash2 size={15} /> Delete</button>
                </div>
              </article>))}</div>}
      </div>
      <Modal open={!!reading} title={pick(reading || {}, "subject") || "Message"} onClose={() => setReading(null)}>
        {reading && <div>
          <p className="text-sm text-slate-500">{pick(reading, "name")} · {pick(reading, "email")} {pick(reading, "phone") && `· ${pick(reading, "phone")}`}</p>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-slate-700">{pick(reading, "message")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={`mailto:${pick(reading, "email")}?subject=Re: ${encodeURIComponent(pick(reading, "subject") || "LifeDrop")}`} className="btn-life !py-2 text-sm">Reply by email</a>
            <button onClick={() => setStatus(reading, "replied")} className="btn-soft !py-2 text-sm">Mark replied</button>
          </div>
        </div>}
      </Modal>
      <ConfirmModal open={!!confirm} busy={busy} danger title="Delete this message?" text="This cannot be undone." confirmLabel="Delete" onConfirm={runDelete} onClose={() => setConfirm(null)} />
    </div>
  );
}
