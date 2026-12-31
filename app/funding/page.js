
"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { HandHeart, ShieldCheck, CreditCard } from "lucide-react";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Loading,
  Empty,
  ErrorBox,
  StatusBadge,
  Pagination,
  Modal,
  Avatar,
} from "@/components/ui";
import { apiFetch, qs } from "@/lib/api";
import {
  extractList,
  extractPagination,
  formatDate,
  pick,
} from "@/lib/utils";

// All donation amounts are in USD.
const PRESETS = [1, 5, 10, 20, 50];

function FundingInner() {
  const params = useSearchParams();
  const router = useRouter();

  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [amount, setAmount] = useState(10);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);

  const verifiedRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(
        `/funds${qs({ page, limit: 10 })}`,
        { auth: true }
      );

      setError("");

      const list = extractList(res);
      setItems(list);

      setTotal(
        res?.data?.totalAmount ??
          res?.totalAmount ??
          list.reduce(
            (sum, fund) =>
              sum + (Number(pick(fund, "amount")) || 0),
            0
          )
      );

      setTotalPages(
        extractPagination(res, list.length).totalPages
      );
    } catch (e) {
      setItems([]);
      setError(e.message);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const sessionId = params.get("session_id");

    if (params.get("canceled")) {
      toast("Payment canceled — no money was charged.");
      router.replace("/funding");
      return;
    }

    if (sessionId && !verifiedRef.current) {
      verifiedRef.current = true;

      apiFetch("/funds/verify", {
        method: "POST",
        auth: true,
        body: { sessionId },
      })
        .then(() => {
          toast.success(
            "Thank you! Your funding was recorded."
          );
          load();
        })
        .catch((e) => toast.error(e.message))
        .finally(() => router.replace("/funding"));
    }
  }, [params, router, load]);

  async function checkout() {
    const value = Number(custom || amount);

    if (!Number.isFinite(value) || value < 1 || value > 10000) {
      toast.error("Please enter an amount between $1 and $10,000.");
      return;
    }

    setBusy(true);

    try {
      const res = await apiFetch("/funds/checkout", {
        method: "POST",
        auth: true,
        body: { amount: value },
      });

      const url = res?.data?.url || res?.url;

      if (!url) {
        throw new Error(
          "Checkout link was not returned by the server."
        );
      }

      window.location.href = url;
    } catch (e) {
      toast.error(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="pt-10">
      <span className="eyebrow">Support patients</span>

      <h1 className="section-title mt-3">Funding</h1>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        {/* Total funding */}
        <section className="life-card bg-gradient-to-br from-[#ffe4e8] to-[#fff1f2] p-7">
          <HandHeart className="text-crimson" size={34} />

          <p className="mt-3 text-sm font-bold uppercase tracking-wider text-slateblue">
            Total funding raised
          </p>

          <p className="mt-1 text-4xl font-extrabold text-wine">
            ${Number(total).toLocaleString("en-US")}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Your contribution helps patients who cannot afford
            treatment and transport during emergencies.
          </p>

          <button
            onClick={() => setModal(true)}
            className="btn-life mt-6 !px-7 !py-3"
          >
            <CreditCard size={18} />
            Give Fund
          </button>

          <p className="mt-4 flex items-start gap-2 text-sm text-slateblue">
            <ShieldCheck
              size={17}
              className="mt-0.5 shrink-0 text-sage"
            />
            Stripe <strong>test mode</strong> — no real money
            is charged. Use test card 4242 4242 4242 4242,
            any future date and CVC.
          </p>
        </section>

        {/* Recent contributions */}
        <section className="life-card overflow-hidden">
          <h2 className="px-6 pt-5 text-lg font-extrabold">
            Recent contributions
          </h2>

          {items === null ? (
            <Loading text="Loading funding…" />
          ) : error ? (
            <div className="p-6">
              <ErrorBox message={error} onRetry={load} />
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <Empty
                title="No funding yet"
                text="Be the first to support LifeDrop patients."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="life-table mt-3 w-full min-w-[520px]">
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Amount (USD)</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((fund, index) => (
                    <tr key={fund._id || fund.id || index}>
                      <td>
                        <span className="flex items-center gap-2.5">
                          <Avatar
                            user={{
                              name: pick(
                                fund,
                                "name",
                                "donorName",
                                "userName"
                              ),
                              image: pick(
                                fund,
                                "image",
                                "avatar"
                              ),
                            }}
                            size={34}
                          />

                          <span className="font-semibold">
                            {pick(
                              fund,
                              "name",
                              "donorName",
                              "userName"
                            ) || "Supporter"}
                          </span>
                        </span>
                      </td>

                      <td className="font-bold text-wine">
                        $
                        {Number(
                          pick(fund, "amount") || 0
                        ).toLocaleString("en-US")}
                      </td>

                      <td>
                        {formatDate(
                          pick(fund, "createdAt", "date")
                        )}
                      </td>

                      <td>
                        <StatusBadge
                          status={pick(fund, "status") || "paid"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="pb-5">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPage={setPage}
            />
          </div>
        </section>
      </div>

      {/* Donation modal */}
      <Modal
        open={modal}
        title="Give Fund (Stripe Test Mode)"
        onClose={() => setModal(false)}
      >
        <p className="text-sm text-slate-600">
          Choose an amount in USD ($). You will be redirected
          to Stripe Checkout.
          <strong> No real money is charged in test mode.</strong>
          {" "}Use test card{" "}
          <strong>4242 4242 4242 4242</strong>.
        </p>

        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Preset donation amounts"
        >
          {PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setAmount(preset);
                setCustom("");
              }}
              aria-pressed={!custom && amount === preset}
              className={`rounded-full px-4 py-2 font-bold transition ${
                !custom && amount === preset
                  ? "bg-crimson text-white"
                  : "bg-cream text-wine hover:bg-sand"
              }`}
            >
              ${preset.toLocaleString("en-US")}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <label
            className="life-label"
            htmlFor="custom-amount"
          >
            Or custom amount ($)
          </label>

          <input
            id="custom-amount"
            type="number"
            min="1"
            max="10000"
            step="1"
            className="life-input"
            placeholder="e.g. 25"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            className="btn-soft"
            onClick={() => setModal(false)}
          >
            Cancel
          </button>

          <button
            disabled={busy}
            onClick={checkout}
            className="btn-life"
          >
            {busy
              ? "Redirecting…"
              : `Pay $${Number(
                  custom || amount
                ).toLocaleString("en-US")}`}
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default function Page() {
  return (
    <PrivateRoute>
      <Suspense fallback={<Loading />}>
        <FundingInner />
      </Suspense>
    </PrivateRoute>
  );
}
