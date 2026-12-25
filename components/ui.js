"use client";
import { Loader2, Inbox, ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { initials } from "@/lib/utils";

export function Loading({ text = "Loading…" }) {
  return <div className="page-fade flex flex-col items-center gap-3 py-20 text-slateblue" role="status"><Loader2 className="animate-spin text-crimson" size={52} /><p className="animate-pulse text-xl font-extrabold text-wine">{text}</p></div>;
}
export function Empty({ title = "Nothing here yet", text = "" }) {
  return <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45, ease: "easeOut" }} className="life-card flex flex-col items-center gap-3 px-8 py-20 text-center"><Inbox className="anim-float text-coral" size={56} /><h3 className="text-[32px] font-extrabold leading-tight">{title}</h3>{text && <p className="max-w-lg text-lg leading-[1.65] text-slate-500">{text}</p>}</motion.div>;
}
export function ErrorBox({ message, onRetry }) {
  return <div className="rounded-3xl border border-[#f3d9de] bg-[#ffe4e8] px-8 py-10 text-center" role="alert"><p className="text-lg font-bold text-[#8f0a20]">{message}</p>{onRetry && <button onClick={onRetry} className="btn-soft mt-4">Try again</button>}</div>;
}
const statusStyles = { pending: "bg-[#fef0d7] text-[#b45309]", inprogress: "bg-[#e0ecfd] text-[#1d5fc4]", done: "bg-[#dcf5e8] text-[#0e7c4a]", canceled: "bg-slate-200 text-slate-600", cancelled: "bg-slate-200 text-slate-600", active: "bg-[#dcf5e8] text-[#0e7c4a]", blocked: "bg-[#ffe4e8] text-[#8f0a20]", paid: "bg-[#dcf5e8] text-[#0e7c4a]", read: "bg-[#e0ecfd] text-[#1d5fc4]", unread: "bg-[#fef0d7] text-[#b45309]", replied: "bg-[#dcf5e8] text-[#0e7c4a]" };
export function StatusBadge({ status = "pending" }) {
  const s = String(status).toLowerCase().replace(/\s/g, "");
  return <span className={`inline-flex items-center gap-2 rounded-full px-[18px] py-2.5 text-base font-extrabold capitalize transition duration-300 hover:scale-105 ${statusStyles[s] || "bg-cream text-wine"}`}>{(s === "pending" || s === "unread") && <span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-current" />}{status}</span>;
}
export function BloodBadge({ group }) {
  return <span className="blood-badge font-display inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-[20px] text-[28px] font-extrabold sm:h-[84px] sm:w-[84px] sm:text-[34px] shadow-[0_10px_22px_rgba(200,16,46,0.35)] transition duration-300 hover:-rotate-6 hover:scale-110" aria-label={`Blood group ${group}`}>{group || "?"}</span>;
}
export function Avatar({ user, size = 40 }) {
  // eslint-disable-next-line @next/next/no-img-element -- external avatar URL from ImageBB
  if (user?.image) return <img src={user.image} alt={user.name || "User"} width={size} height={size} className="rounded-full object-cover border-2 border-white shadow transition duration-300 hover:scale-110" style={{ width: size, height: size }} />;
  return <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full gradient-main text-lg font-extrabold text-white shadow transition duration-300 hover:scale-110" style={{ width: size, height: size }}>{initials(user?.name)}</span>;
}
export function Pagination({ page, totalPages, onPage }) {
  if (!totalPages || totalPages < 2) return null;
  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
      <button className="btn-soft !px-4" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={24} /></button>
      <span className="text-lg font-extrabold text-slateblue">Page {page} of {totalPages}</span>
      <button className="btn-soft !px-4" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={24} /></button>
    </nav>
  );
}
export function ConfirmModal({ open, title, text, confirmLabel = "Confirm", danger = false, busy = false, onConfirm, onClose }) {
  return (
    <AnimatePresence>{open && (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-[#2b0f14]/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <motion.div initial={{ opacity: 0, y: 28, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }} transition={{ type: "spring", stiffness: 320, damping: 26 }} className="life-card w-full max-w-lg p-8 sm:p-10">
        <div className="flex items-start justify-between gap-4"><h3 className="text-[32px] font-extrabold leading-[1.1]">{title}</h3><button onClick={onClose} aria-label="Close" className="btn-ghost-life !p-1"><X size={26} /></button></div>
        <p className="mt-4 text-lg leading-[1.65] text-slate-600">{text}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-soft" onClick={onClose}>Cancel</button>
          <button disabled={busy} onClick={onConfirm} className="btn-life">{busy ? "Working…" : confirmLabel}</button>
        </div>
      </motion.div>
    </motion.div>
    )}</AnimatePresence>
  );
}
export function Modal({ open, title, onClose, children }) {
  return (
    <AnimatePresence>{open && (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-[#2b0f14]/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <motion.div initial={{ opacity: 0, y: 28, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.96 }} transition={{ type: "spring", stiffness: 320, damping: 26 }} className="life-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-8 sm:p-10">
        <div className="flex items-start justify-between gap-4"><h3 className="text-[32px] font-extrabold leading-[1.1]">{title}</h3><button onClick={onClose} aria-label="Close" className="btn-ghost-life !p-1"><X size={26} /></button></div>
        <div className="mt-4">{children}</div>
      </motion.div>
    </motion.div>
    )}</AnimatePresence>
  );
}