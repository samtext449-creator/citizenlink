"use client";

import { useState, useRef, useEffect } from "react";
import { Loader2, X, Coins, CheckCircle2, AlertCircle } from "lucide-react";

// price × 2 = tokens
const PACKAGES = [
  { id: "p25",   tokens: 50,   price: 25 },
  { id: "p50",   tokens: 100,  price: 50 },
  { id: "p100",  tokens: 200,  price: 100 },
  { id: "p250",  tokens: 500,  price: 250 },
  { id: "p500",  tokens: 1000, price: 500 },
  { id: "p1000", tokens: 2000, price: 1000 },
];

type Flow = "idle" | "initiating" | "pending" | "success" | "error";

export default function TokenTopUpModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (newBalance: number | null) => void;
}) {
  const [selected, setSelected] = useState(PACKAGES[0]);
  const [phone, setPhone] = useState("");
  const [flow, setFlow] = useState<Flow>("idle");
  const [error, setError] = useState("");
  const [polls, setPolls] = useState(0);
  const timer = useRef<any>(null);

  useEffect(() => () => clearInterval(timer.current), []);

  function poll(reference: string) {
    clearInterval(timer.current);
    let n = 0;
    timer.current = setInterval(async () => {
      n += 1;
      setPolls(n);
      if (n >= 40) {
        clearInterval(timer.current);
        setFlow("error");
        setError("Payment not confirmed yet. If you paid, contact support.");
        return;
      }
      try {
        const res = await fetch(`/api/taxflow/tokens/topup/${encodeURIComponent(reference)}`, { cache: "no-store" });
        const data = await res.json();
        if (data?.success && data?.topup?.status === "paid") {
          clearInterval(timer.current);
          setFlow("success");
          onSuccess(typeof data.balance === "number" ? data.balance : null);
          setTimeout(onClose, 1500);
        } else if (data?.topup?.status === "failed") {
          clearInterval(timer.current);
          setFlow("error");
          setError("Payment failed. Please try again.");
        }
      } catch {}
    }, 2500);
  }

  async function submit() {
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) return setError("Enter a valid M-Pesa number");

    setFlow("initiating");
    try {
      const res = await fetch("/api/taxflow/tokens/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ package: selected.id, phone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data?.error?.message || "Could not initiate payment");
      setFlow("pending");
      poll(data.reference);
    } catch (e: any) {
      setFlow("error");
      setError(e.message || "Something went wrong");
    }
  }

  const busy = flow === "initiating" || flow === "pending";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Coins size={20} className="text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">Top up Service Tokens</h2>
          </div>
          <button onClick={onClose} disabled={busy} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50">
            <X size={18} />
          </button>
        </div>

        {flow === "success" ? (
          <div className="mt-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <p className="mt-3 font-semibold text-emerald-800">Tokens added successfully</p>
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm text-slate-500">Choose a package. Tokens are deducted when you retrieve KRA data.</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {PACKAGES.map((p) => {
                const on = selected.id === p.id;
                return (
                  <button
                    key={p.id}
                    disabled={busy}
                    onClick={() => setSelected(p)}
                    className={`rounded-xl border p-3 text-left transition disabled:opacity-60 ${on ? "border-[#0B1B36] bg-slate-50" : "border-slate-200 hover:border-slate-300"}`}
                  >
                    <p className="text-lg font-bold text-slate-900">{p.tokens} tokens</p>
                    <p className="text-xs text-slate-500">KSh {p.price.toLocaleString()}</p>
                  </button>
                );
              })}
            </div>

            <label className="mt-5 block text-sm font-semibold text-slate-800">
              M-Pesa number
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={busy}
                placeholder="0712345678"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
              />
            </label>

            {flow === "pending" && (
              <div className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
                Check your phone and enter your M-Pesa PIN.
                <span className="ml-1 text-xs text-blue-600">(waiting {Math.floor(polls * 2.5)}s)</span>
              </div>
            )}

            {error && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button onClick={onClose} disabled={busy} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 disabled:opacity-50">
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {busy && <Loader2 size={15} className="animate-spin" />}
                {flow === "pending" ? "Waiting for payment…" : `Pay KSh ${selected.price.toLocaleString()}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
