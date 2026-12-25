"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ShieldAlert } from "lucide-react";
import RequestForm from "@/components/RequestForm";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function CreateRequest() {
  const { data: session } = useSession();
  const user = session?.user || {};
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const blocked = user.status === "blocked";
  if (user.role === "volunteer") return <div className="life-card mt-4 p-10 text-center"><h1 className="text-xl font-extrabold">Volunteers manage requests, not create them</h1><p className="mt-2 text-slate-600">Use “All Blood Donation Requests” to view requests and update status.</p></div>;
  async function submit(body) {
    if (blocked) { toast.error("Your account is blocked — you cannot create requests."); return; }
    setBusy(true);
    try {
      await apiFetch("/donation-requests", { method: "POST", auth: true, body });
      toast.success("Donation request created. Donors can now see it.");
      router.push("/dashboard/my-donation-requests");
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <span className="eyebrow">New request</span>
      <h1 className="section-title mt-3">Create donation request</h1>
      <p className="mt-2 text-slate-600">Fill in the patient and hospital details. Status starts as “pending” automatically.</p>
      {blocked && <p className="mt-5 flex items-center gap-2 rounded-2xl bg-[#ffe4e8] p-4 font-semibold text-wine" role="alert"><ShieldAlert size={19} /> Your account is blocked, so creating requests is disabled. Please contact an admin.</p>}
      <div className={`mt-6 ${blocked ? "pointer-events-none opacity-50" : ""}`} aria-disabled={blocked}>
        <RequestForm user={user} submitLabel="Create request" onSubmit={submit} busy={busy || blocked} />
      </div>
    </div>
  );
}