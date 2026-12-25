"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { MapPin, CalendarDays, Clock, Building2, User, Mail, HeartHandshake, ArrowLeft } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import { Loading, ErrorBox, StatusBadge, BloodBadge, Modal } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatDate, pick } from "@/lib/utils";

function Details() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const [req, setReq] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { const res = await apiFetch(`/donation-requests/${id}`, { auth: true }); setError(""); setReq(res.data || res); }
    catch (e) { setError(e.message); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  if (error) return <div className="pt-10"><ErrorBox message={error} onRetry={load} /></div>;
  if (!req) return <Loading text="Loading request details…" />;

  const status = String(req.status || "pending").toLowerCase();
  const requesterEmail = pick(req, "requesterEmail", "requester_email", "email");
  const isOwn = user && requesterEmail && user.email === requesterEmail;
  const rows = [
    [User, "Recipient", pick(req, "recipientName", "name")],
    [MapPin, "Location", [pick(req, "recipientUpazila", "upazila"), pick(req, "recipientDistrict", "district")].filter(Boolean).join(", ")],
    [Building2, "Hospital", pick(req, "hospitalName", "hospital")],
    [MapPin, "Full address", pick(req, "fullAddress", "address")],
    [CalendarDays, "Donation date", formatDate(pick(req, "donationDate", "date"))],
    [Clock, "Donation time", pick(req, "donationTime", "time")],
    [User, "Requester", pick(req, "requesterName", "requester_name")],
    [Mail, "Requester email", requesterEmail],
  ];
  async function donate() {
    setBusy(true);
    try {
      await apiFetch(`/donation-requests/${id}/donate`, { method: "POST", auth: true, body: { donorName: user.name, donorEmail: user.email } });
      toast.success("Dhonnobad! You are now the donor for this request.");
      setModal(false); load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="pt-10">
      <button onClick={() => router.back()} className="btn-ghost-life !px-2"><ArrowLeft size={17} /> Back</button>
      <article className="life-card mt-3 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4"><BloodBadge group={pick(req, "bloodGroup")} />
            <div><h1 className="text-2xl font-extrabold sm:text-3xl">{pick(req, "recipientName", "name") || "Patient"}</h1>
            <p className="text-slate-500">needs <strong className="text-wine">{pick(req, "bloodGroup")}</strong> blood</p></div></div>
          <StatusBadge status={req.status} />
        </div>
        <dl className="mt-7 grid gap-4 sm:grid-cols-2">
          {rows.map(([Icon, label, value]) => value ? (
            <div key={label} className="rounded-2xl bg-cream/70 px-4 py-3"><dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slateblue"><Icon size={15} /> {label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>
          ) : null)}
        </dl>
        {pick(req, "requestMessage", "message") && <div className="mt-5 rounded-2xl border border-[#f3d9de] p-4"><h2 className="font-bold">Message from requester</h2><p className="mt-1 leading-relaxed text-slate-600">{pick(req, "requestMessage", "message")}</p></div>}
        {(pick(req, "donorName") || pick(req, "donorEmail")) && <p className="mt-5 rounded-2xl bg-[#fff1f2] p-4 font-medium text-slateblue">Donor: {pick(req, "donorName")} {pick(req, "donorEmail") && `(${pick(req, "donorEmail")})`}</p>}

        <div className="mt-7">
          {isOwn ? <p className="rounded-2xl bg-[#fef0d7] p-4 font-medium text-[#b45309]">This is your own request. Manage it from <Link className="font-bold underline" href="/dashboard/my-donation-requests">My Donation Requests</Link>.</p>
            : status === "pending" ? <button onClick={() => setModal(true)} className="btn-life !px-7 !py-3"><HeartHandshake size={19} /> Donate blood</button>
            : status === "inprogress" ? <p className="rounded-2xl bg-[#e0ecfd] p-4 font-medium text-slateblue">A donor has already stepped forward for this request. Thank you for checking!</p>
            : <p className="rounded-2xl bg-cream p-4 font-medium text-slateblue">This request is {status}. Browse other pending requests to help someone else.</p>}
        </div>
      </article>

      <Modal open={modal} title="Confirm your donation" onClose={() => setModal(false)}>
        <p className="text-slate-600">You are offering to donate <strong>{pick(req, "bloodGroup")}</strong> blood for <strong>{pick(req, "recipientName", "name")}</strong>. The request will move to “in progress”.</p>
        <div className="mt-4 grid gap-4">
          <div><label className="life-label" htmlFor="donor-name">Donor name</label><input id="donor-name" readOnly className="life-input" value={user?.name || ""} /></div>
          <div><label className="life-label" htmlFor="donor-email">Donor email</label><input id="donor-email" readOnly className="life-input" value={user?.email || ""} /></div>
        </div>
        <div className="mt-6 flex justify-end gap-3"><button className="btn-soft" onClick={() => setModal(false)}>Cancel</button>
          <button disabled={busy} onClick={donate} className="btn-life">{busy ? "Confirming…" : "Confirm donation"}</button></div>
      </Modal>
    </div>
  );
}
export default function Page() { return <PrivateRoute><Details /></PrivateRoute>; }