"use client";

import { useEffect, useRef, useState } from "react";
import PaymentStatusModal from "@/components/PaymentStatusModal";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, X } from "lucide-react";
import { getKraErrorMessage } from "@/lib/krataxErrors";

const DASHBOARD_ROUTE = "/dashboard";
const LOGIN_ROUTE = "/login";

type Badge = "FREE" | "NEW" | "SOON";
type Field = {
  name: string;
  label: string;
  placeholder?: string;
  options?: [value: string, label: string][];
  pattern?: RegExp;
  error?: string;
};
type Result = { title: string; good: boolean; rows: [string, unknown][] };
type Service = {
  id: string;
  title: string;
  description: string;
  badge: Badge;
  card?: string;
  fields?: Field[];
  path?: string;
  body?: (v: Record<string, string>) => object;
  read?: (d: any) => Result;
};

const PIN: Field = {
  name: "pin",
  label: "KRA PIN",
  placeholder: "A123456789B",
  pattern: /^[AP]\d{9}[A-Z]$/,
  error: "Enter a valid KRA PIN. Example: A123456789B",
};

const maskName = (name = "") =>
  name.trim().split(/\s+/).map((p, i) => (i === 0 || p.length < 2 ? p : p[0] + "*".repeat(p.length - 1))).join(" ");

const soon = (id: string, title: string, description: string): Service => ({ id, title, description, badge: "SOON" });

const SERVICES: Service[] = [
  {
    id: "find-pin",
    title: "Find My KRA PIN",
    description: "Retrieve your KRA PIN instantly",
    badge: "FREE",
    card: "border-sky-200 bg-sky-50 hover:border-sky-300",
    fields: [
      { name: "idNumber", label: "ID / Passport number", placeholder: "e.g. 12345678", pattern: /^[A-Za-z0-9]{6,12}$/, error: "Enter a valid ID or passport number." },
      { name: "taxpayerType", label: "Taxpayer type", options: [["KE", "Kenyan Citizen"], ["NKE", "Kenyan Resident"], ["NKENR", "Non-Resident"], ["COMP", "Company"]] },
    ],
    path: "pin/fetch",
    body: (v) => ({ taxpayerType: v.taxpayerType, taxpayerId: v.idNumber }),
    read: (d) => ({ title: "PIN found", good: true, rows: [["Taxpayer", maskName(d.taxpayerName)], ["KRA PIN", d.kraPin]] }),
  },
  {
    id: "verify-pin",
    title: "Verify KRA PIN",
    description: "Confirm a KRA PIN is valid",
    badge: "NEW",
    card: "border-violet-200 bg-violet-50 hover:border-violet-300",
    fields: [PIN],
    path: "pin/verify",
    body: (v) => ({ kraPin: v.pin }),
    read: (d) => ({
      title: `PIN status: ${d.status}`,
      good: d.status === "Active",
      rows: [["Taxpayer", d.taxpayerName], ["KRA PIN", d.kraPin], ["Taxpayer type", d.taxpayerType]],
    }),
  },
  {
    id: "obligations",
    title: "Check My Obligations",
    description: "View all your active tax obligations",
    badge: "NEW",
    card: "border-emerald-200 bg-emerald-50 hover:border-emerald-300",
    fields: [PIN],
    path: "pin/obligations",
    body: (v) => ({ kraPin: v.pin }),
    read: (d) => ({
      title: `Obligations found: ${d.obligations?.length || 0}`,
      good: true,
      rows: (d.obligations || []).map((o: any) => [o.name, o.type]),
    }),
  },
  {
    id: "verify-certificate",
    title: "Verify KRA Certificates and Licenses",
    description: "Verify Fake TCC and eTIMS Invoice",
    badge: "NEW",
    card: "border-rose-200 bg-rose-50 hover:border-rose-300",
    fields: [
      { name: "type", label: "Document type", options: [["tcc", "Tax Compliance Certificate (TCC)"], ["etims", "eTIMS Invoice"]] },
      { name: "documentNumber", label: "Certificate or invoice number", placeholder: "Number on the document", pattern: /^[A-Z0-9\-\/]{4,40}$/, error: "Enter a valid document number." },
      PIN,
    ],
    path: "tcc/verify",
    body: (v) => ({ type: v.type, tccNumber: v.documentNumber, kraPIN: v.pin }),
    read: (d) => ({
      title: d.tccStatus ? `Status: ${d.tccStatus}` : "Document found",
      good: !d.tccStatus || d.tccStatus === "Approved",
      rows: Object.entries(d),
    }),
  },
  {
    id: "exemption",
    title: "Tax Exemption Status",
    description: "Check if you are exempted from Income Tax",
    badge: "NEW",
    card: "border-yellow-200 bg-yellow-50 hover:border-yellow-300",
    fields: [PIN],
    path: "itexemption/verify",
    body: (v) => ({ pin: v.pin }),
    read: (d) => {
      const valid = d.response_code === "200" && !!d.cert_no;
      return {
        title: valid ? "Valid exemption certificate found" : d.response_message || "No valid exemption certificate found",
        good: valid,
        rows: valid ? [["Certificate no", d.cert_no], ["Effective date", d.cert_eff_date], ["Expiry date", d.cert_expiry_date]] : [],
      };
    },
  },
  {
    id: "station",
    title: "My Tax Station Office",
    description: "Find your assigned KRA tax station",
    badge: "NEW",
    card: "border-teal-200 bg-teal-50 hover:border-teal-300",
    fields: [PIN],
    path: "station/verify",
    body: (v) => ({ kraPin: v.pin }),
    read: (d) => ({ title: "Station found", good: true, rows: [["KRA PIN", d.kraPin], ["Tax station", d.stationName]] }),
  },
  { id: "certificate", title: "Request KRA PIN Certificate", description: "Request and download your certificate", badge: "NEW", card: "border-indigo-200 bg-indigo-50 hover:border-indigo-300" },
  soon("rental-returns", "Rental Tax Returns", "Filing for rental income properties"),
  soon("verify-supplier", "Verify Supplier", "Confirm supplier tax compliance status"),
  soon("tax-compliance", "Check My Tax Compliance", "View your overall tax compliance"),
  soon("nil-automation", "Nil Tax Automation", "Automate your nil tax returns seamlessly"),
  soon("landlord", "Landlord Tax Management", "Manage and file your rental income tax"),
];

const BADGES: Record<Badge, string> = {
  FREE: "bg-sky-100 text-sky-700",
  NEW: "bg-red-100 text-red-600",
  SOON: "bg-slate-200 text-slate-500",
};

export default function SelfServicePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<Service | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) return router.replace(LOGIN_ROUTE);
        const data = await res.json().catch(() => null);
        if (data?.success && data.data) setUser(data.data);
        setReady(true);
      } catch {
        setReady(true);
      }
    })();
  }, [router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9F8]">
        <Loader2 className="animate-spin text-slate-400" size={26} />
      </div>
    );
  }

  const name =
    user?.full_name ||
    [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
    user?.business_name ||
    user?.email?.split("@")[0] ||
    "User";
  const words = name.trim().split(/\s+/);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-slate-800">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
        <button onClick={() => router.push(DASHBOARD_ROUTE)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          <ArrowLeft size={17} />
          Back to dashboard
        </button>
        <span className="h-4 w-px bg-slate-200" />
        <h2 className="text-sm font-medium text-slate-700">Self Service</h2>
        {user && (
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1B36] text-xs font-bold text-white">{initials}</div>
            <div className="hidden min-w-0 leading-tight sm:block">
              <p className="max-w-[180px] truncate text-sm font-semibold uppercase">{name}</p>
              {user.email && <p className="max-w-[180px] truncate text-xs text-slate-500">{user.email}</p>}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-7 lg:p-8">
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Self Service</h1>
          <p className="mt-2 text-sm text-slate-500">Check and verify your tax details with KRA.</p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {SERVICES.map((s) => {
            const locked = s.badge === "SOON";
            return (
              <button
                key={s.id}
                type="button"
                disabled={locked}
                onClick={() => setActive(s)}
                className={`rounded-xl border p-5 text-left transition ${locked ? "cursor-not-allowed border-dashed border-slate-200 bg-slate-50/70 text-slate-400" : `${s.card} shadow-sm hover:-translate-y-0.5 hover:shadow-md`}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[15px] font-bold leading-snug">{s.title}</h3>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${BADGES[s.badge]}`}>{s.badge}</span>
                </div>
                <p className="mt-2 text-xs">{s.description}</p>
              </button>
            );
          })}
        </section>
      </main>

      {active && (active.id === "certificate" ? <CertificateModal onClose={() => setActive(null)} /> : <ServiceModal key={active.id} service={active} onClose={() => setActive(null)} />)}
    </div>
  );
}

function ServiceModal({ service, onClose }: { service: Service; onClose: () => void }) {
  const fields = service.fields || [];
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, f.options?.[0][0] || ""]))
  );
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [needTokens, setNeedTokens] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    const bad = fields.find((f) => f.pattern && !f.pattern.test(clean[f.name]));
    if (bad) return setError(bad.error || `Please check ${bad.label}.`);

    setSubmitting(true);
    setNeedTokens(false);
    setError("");
    try {
      const res = await fetch(`/api/kra/${service.path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service.body!(clean)),
      });
      const data = await res.json().catch(() => ({}));

      if (service.id === "exemption" && (data?.error?.code === "900" || data?.data?.response_code === "900")) {
        setResult(service.read!({ response_code: "900" }));
      } else if (res.status === 402) { setNeedTokens(true); setError(data?.error?.message || "You do not have enough tokens. Please top up to continue."); } else if (!res.ok || !data.success) {
        setError(getKraErrorMessage(data, res.status));
      } else {
        setResult(service.read!(data.data || {}));
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const control = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{service.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{service.description}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        {!result ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {fields.map((f) => (
              <label key={f.name} className="block text-sm font-semibold text-slate-800">
                <span className="mb-1.5 block">{f.label}</span>
                {f.options ? (
                  <select value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} className={`${control} font-normal`}>
                    {f.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                ) : (
                  <input
                    value={values[f.name]}
                    onChange={(e) => { setValues({ ...values, [f.name]: e.target.value.toUpperCase() }); setError(""); }}
                    placeholder={f.placeholder}
                    maxLength={40}
                    className={`${control} font-normal`}
                  />
                )}
              </label>
            ))}

            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5" />
              <span>
                I agree to submit my information and accept the{" "}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Terms and Conditions</a>.
              </span>
            </label>
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={17} className="shrink-0" />
                {error}{needTokens && (<button type="button" onClick={() => { window.location.href = "/dashboard?page=My%20Subscription"; }} className="ml-auto shrink-0 rounded-lg bg-[#0B1B36] px-3 py-1.5 text-xs font-semibold text-white">Top up</button>)}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button>
              <button type="submit" disabled={submitting || !agreed} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                {submitting && <Loader2 size={15} className="animate-spin" />}
                {submitting ? "Checking..." : "Continue"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5">
            <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${result.good ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"}`}>
              {result.good ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
              {result.title}
            </div>
            {result.rows.length > 0 && (
              <dl className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
                {result.rows.map(([label, value], i) => (
                  <div key={i} className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="break-all text-right font-medium">{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setResult(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Check another</button>
              <button onClick={onClose} className="rounded-xl bg-[#0B1B36] px-5 py-2.5 text-sm font-semibold text-white">Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
function CertificateModal({ onClose }: { onClose: () => void }) {
  const API = process.env.NEXT_PUBLIC_XECOFLOW_PAY_URL || "https://xecoflow-pay.onrender.com";
  const FEE = 25;
  const [f, setF] = useState({ pin: "", email: "", whatsapp: "", phone: "" });
  const [flow, setFlow] = useState<"idle" | "processing" | "pending" | "success" | "error" | "unconfirmed">("idle");
  const [formError, setFormError] = useState("");
  const [payError, setPayError] = useState("");
  const [polls, setPolls] = useState(0);
  const [success, setSuccess] = useState<any>(null);
  const timer = useRef<any>(null);
  const openPayment = useRef<{ id: string; to: string } | null>(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const to254 = (s: string) => {
    const d = s.replace(/\D/g, "");
    return d.startsWith("254") ? d : d.startsWith("0") ? "254" + d.slice(1) : d.length === 9 ? "254" + d : d;
  };

  function poll(id: string, to: string) {
    clearInterval(timer.current);
    openPayment.current = { id, to };
    let n = 0;
    setPolls(0);
    timer.current = setInterval(async () => {
      n += 1;
      setPolls(n);
      if (n >= 40) { clearInterval(timer.current); setFlow("unconfirmed"); }
      try {
        const res = await fetch(`${API}/v1/kratax/reprint/status/${id}`);
        const data = await res.json().catch(() => ({}));
        const status = data?.data?.status;
        if (status !== "paid" && status !== "failed") return;
        clearInterval(timer.current);
        openPayment.current = null;
        if (status === "paid") {
          setSuccess({ amount: data.data.amount || FEE, receipt: data.data.mpesa_receipt || null, deliveryDestination: to, method: "WhatsApp" });
          setFlow("success");
        } else {
          setPayError(data.data.result_desc || "Payment failed. Please try again.");
          setFlow("error");
        }
      } catch {}
    }, 2500);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (flow === "processing" || flow === "pending") return;
    if (openPayment.current) return setFlow("unconfirmed");
    const pin = f.pin.trim().toUpperCase();
    if (!/^[AP]\d{9}[A-Z]$/.test(pin)) return setFormError("Enter a valid KRA PIN. Example: A123456789B");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setFormError("Enter a valid email address.");
    if (f.whatsapp.replace(/\D/g, "").length < 9) return setFormError("Enter a valid WhatsApp number.");
    if (f.phone.replace(/\D/g, "").length < 9) return setFormError("Enter a valid M-Pesa number.");

    const to = to254(f.whatsapp);
    setPayError("");
    setFlow("processing");
    try {
      const res = await fetch(`${API}/v1/kratax/reprint/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: "KRA PIN Customer", idOrPin: pin, email: f.email.trim(), whatsapp: to, deliveryMethod: "whatsapp", paymentPhone: f.phone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success || !data?.data?.request_id) {
        setPayError(data?.error?.message || "Could not process the request.");
        return setFlow("error");
      }
      setFlow("pending");
      poll(data.data.request_id, to);
    } catch {
      setPayError("Something went wrong. Please try again.");
      setFlow("error");
    }
  }

  const control = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
  const inputs: [keyof typeof f, string, string, string][] = [
    ["pin", "KRA PIN", "A123456789B", "text"],
    ["email", "Email address", "you@example.com", "email"],
    ["whatsapp", "WhatsApp number", "0712345678", "tel"],
    ["phone", "M-Pesa payment number", "0712345678", "tel"],
  ];

  return (
    <>
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
        <div role="dialog" aria-modal="true" className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Request KRA PIN Certificate</h2>
              <p className="mt-1 text-sm text-slate-500">KES {FEE}. Sent to your WhatsApp and email.</p>
            </div>
            <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
          </div>
          <form onSubmit={submit} className="mt-5 space-y-4">
            {inputs.map(([key, label, placeholder, type]) => (
              <label key={key} className="block text-sm font-semibold text-slate-800">
                <span className="mb-1.5 block">{label}</span>
                <input
                  type={type}
                  value={f[key]}
                  onChange={(e) => setF({ ...f, [key]: key === "pin" ? e.target.value.toUpperCase() : e.target.value })}
                  placeholder={placeholder}
                  className={`${control} font-normal`}
                />
              </label>
            ))}
            {formError && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle size={17} className="shrink-0" />
                {formError}
              </div>
            )}
            <button type="submit" className="w-full rounded-xl bg-[#0B1B36] px-5 py-3 text-sm font-semibold text-white">Pay KES {FEE} &amp; Get Certificate</button>
          </form>
        </div>
      </div>
      <PaymentStatusModal
        flow={flow}
        amount={FEE}
        elapsedSeconds={Math.floor(polls * 2.5)}
        success={success}
        error={payError}
        onDone={() => { setFlow("idle"); onClose(); }}
        onRetry={() => setFlow("idle")}
        onCheckAgain={() => { const o = openPayment.current; if (o) { setFlow("pending"); poll(o.id, o.to); } }}
        onClose={() => setFlow("idle")}
      />
    </>
  );
}