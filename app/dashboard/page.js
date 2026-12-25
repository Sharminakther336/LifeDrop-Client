"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Users, HandHeart, Droplets, ClipboardList, Clock3, CheckCircle2, ArrowRight, PlusCircle } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { extractList, formatDate, getId, pick } from "@/lib/utils";
import { Loading, Empty, ErrorBox, StatusBadge, BloodBadge } from "@/components/ui";

const Charts = dynamic(() => import("@/components/Charts"), { ssr: false, loading: () => <Loading text="Loading charts…" /> });

function StatCard({ icon: Icon, label, value, tone }) {
  return <article className="life-card p-5 transition hover:-translate-y-1">
    <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}><Icon size={22} /></span>
    <p className="mt-3 text-3xl font-extrabold">{value ?? "—"}</p><p className="text-sm font-semibold text-slateblue">{label}</p></article>;
}

export default function DashboardHome() {
  const { data: session } = useSession();
  const user = session?.user || {};
  const role = user.role || "donor";
  const isStaff = role === "admin" || role === "volunteer";
  const [stats, setStats] = useState(null);
  const [mine, setMine] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isStaff) {
      apiFetch("/admin/stats", { auth: true }).then((r) => setStats(r.data || r)).catch((e) => setError(e.message));
    } else {
      apiFetch("/donation-requests/my?limit=50", { auth: true }).then((r) => setMine(extractList(r))).catch((e) => setError(e.message));
    }
  }, [isStaff]);

  const recent = isStaff ? extractList({ data: stats?.recentRequests || [] }) : (mine || []).slice(0, 3);
  const countBy = (s) => (mine || []).filter((r) => String(r.status).toLowerCase() === s).length;

  return (
    <div>
      <span className="eyebrow capitalize">{role} dashboard</span>
      <h1 className="section-title mt-3">Assalamu alaikum, {user.name?.split(" ")[0] || "friend"}!</h1>
      <p className="mt-2 text-slate-600">{isStaff ? "Here is what is happening across LifeDrop today." : "Thank you for being ready to save lives. Here are your requests."}</p>
      {user.status === "blocked" && <p className="mt-4 rounded-2xl bg-[#ffe4e8] p-4 font-semibold text-wine" role="alert">Your account is blocked. You cannot create donation requests. Please contact an admin.</p>}
      {error && <div className="mt-6"><ErrorBox message={error} /></div>}

      {isStaff ? (
        stats === null && !error ? <Loading text="Loading statistics…" /> : stats && <>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            <StatCard icon={Users} label="Total users / donors" value={pick(stats, "totalUsers", "totalDonors", "users")} tone="bg-[#fff1f2] text-plum" />
            <StatCard icon={HandHeart} label="Total funding (৳)" value={Number(pick(stats, "totalFunding", "totalFund", "funding") || 0).toLocaleString()} tone="bg-[#dcf5e8] text-sage" />
            <StatCard icon={Droplets} label="Total blood requests" value={pick(stats, "totalRequests", "requests")} tone="bg-[#ffe4e8] text-crimson" />
          </div>
          <div className="mt-6"><Charts stats={stats} /></div>
        </>
      ) : (
        mine === null && !error ? <Loading text="Loading your requests…" /> : mine && (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={ClipboardList} label="My total requests" value={mine.length} tone="bg-[#ffe4e8] text-crimson" />
            <StatCard icon={Clock3} label="Pending" value={countBy("pending")} tone="bg-[#fef0d7] text-[#b45309]" />
            <StatCard icon={Droplets} label="In progress" value={countBy("inprogress")} tone="bg-[#e0ecfd] text-slateblue" />
            <StatCard icon={CheckCircle2} label="Done" value={countBy("done")} tone="bg-[#dcf5e8] text-sage" />
          </div>
        )
      )}

      <section className="mt-8" aria-labelledby="recent-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-title" className="text-xl font-extrabold">{isStaff ? "Recent requests" : "My recent requests"}</h2>
          {!isStaff && <div className="flex gap-2">
            <Link href="/dashboard/create-donation-request" className="btn-soft"><PlusCircle size={17} /> New request</Link>
            <Link href="/dashboard/my-donation-requests" className="btn-life">View My All Requests <ArrowRight size={17} /></Link>
          </div>}
          {isStaff && <Link href="/dashboard/all-blood-donation-request" className="btn-soft">Manage all requests <ArrowRight size={17} /></Link>}
        </div>
        <div className="mt-4">
          {(isStaff ? stats : mine) === null && !error ? null
            : recent.length === 0 ? <Empty title="No requests yet" text={isStaff ? "New donation requests will appear here." : "Create your first donation request when a patient needs blood."} />
            : <div className="life-card overflow-x-auto"><table className="life-table w-full min-w-[620px]">
                <thead><tr><th>Recipient</th><th>Location</th><th>Date</th><th>Blood</th><th>Status</th><th></th></tr></thead>
                <tbody>{recent.slice(0, isStaff ? 6 : 3).map((r) => (
                  <tr key={getId(r)}>
                    <td className="font-semibold">{pick(r, "recipientName", "name")}</td>
                    <td>{[pick(r, "recipientUpazila", "upazila"), pick(r, "recipientDistrict", "district")].filter(Boolean).join(", ")}</td>
                    <td>{formatDate(pick(r, "donationDate", "date"))}</td>
                    <td><BloodBadge group={pick(r, "bloodGroup")} /></td>
                    <td><StatusBadge status={r.status} /></td>
                    <td><Link className="font-bold text-crimson hover:text-wine" href={`/donation-requests/${getId(r)}`}>View</Link></td>
                  </tr>))}</tbody></table></div>}
        </div>
      </section>
    </div>
  );
}