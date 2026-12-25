"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import RequestForm from "@/components/RequestForm";
import { Loading, ErrorBox } from "@/components/ui";
import { useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

export default function EditRequest() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiFetch(`/donation-requests/${id}`, { auth: true })
      .then((r) => { setError(""); setInitial(r.data || r); })
      .catch((e) => setError(e.message));
  }, [id]);
  async function submit(body) {
    setBusy(true);
    try {
      await apiFetch(`/donation-requests/${id}`, { method: "PATCH", auth: true, body });
      toast.success("Request updated.");
      router.push("/dashboard/my-donation-requests");
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return (
    <div>
      <span className="eyebrow">Edit request</span>
      <h1 className="section-title mt-3">Edit donation request</h1>
      <div className="mt-6">
        {error ? <ErrorBox message={error} />
          : !initial ? <Loading text="Loading request…" />
          : <RequestForm user={session?.user || {}} initial={initial} submitLabel="Save changes" onSubmit={submit} busy={busy} />}
      </div>
    </div>
  );
}
