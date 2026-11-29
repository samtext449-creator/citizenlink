"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Loader2,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";

// --------------------------------------------------
// Types (Kept same as before)
// --------------------------------------------------
type Obligation = {
  name: string;
  status: string;
  effective_from?: string;
  effective_to?: string | null;
};

type PendingLiabilities = {
  has_pending?: boolean | null;
  count?: number | null;
  amount?: number | null;
  currency?: string;
  checked_at?: string;
};

type TaxCompliance = {
  status?: string;
  pending_returns?: number;
  next_due_date?: string;
  pending_liabilities?: PendingLiabilities;
};

type TaxComplianceCertificate = {
  status?: string;
  certificate_number?: string;
  issued_on?: string;
  expires_on?: string | null;
};

type TaxFlowConfiguration = {
  selected_service?: string;
  service_status?: string;
  subscription_plan?: string;
  subscription_status?: string;
  next_renewal?: string;
};

type TaxProfileReview = {
  status?: string;
  reviewed_by?: string;
  reviewed_on?: string;
  notes?: string;
  rejection_reason?: string;
};

type TaxProfile = {
  taxpayer_name?: string;
  kra_pin?: string;
  taxpayer_type?: string;
  status?: string;
  registered_on?: string;
  tax_station?: string;
  obligations?: Obligation[];
  compliance?: TaxCompliance;
  tcc?: TaxComplianceCertificate;
  taxflow_configuration?: TaxFlowConfiguration;
  profile_review?: TaxProfileReview;
  updated_at?: string;
};

type Props = {
  onNavigate?: (page: string) => void;
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function statusStyle(status?: string) {
  const value = (status || "").toLowerCase().replace(/[_-]/g, " ");
  if (["active", "compliant", "valid", "verified", "approved", "registered"].includes(value)) {
    return "border-green-200 bg-green-50 text-green-700";
  }
  if (["pending", "pending approval", "expiring", "action required", "under review"].includes(value)) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }
  if (["inactive", "cancelled", "non compliant", "expired", "invalid", "rejected", "suspended"].includes(value)) {
    return "border-red-200 bg-red-50 text-red-700";
  }
  return "border-slate-200 bg-slate-50 text-slate-600";
}

function formatStatus(status?: string) {
  if (!status) return "Not available";
  return status.replace(/[_-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function maskPin(pin?: string) {
  if (!pin) return "—";
  if (pin.length <= 6) return "••••••";
  return `${pin.slice(0, 3)}•••••${pin.slice(-3)}`;
}

function formatMoney(amount?: number | null, currency = "KES") {
  if (amount === undefined || amount === null) return "—";
  return new Intl.NumberFormat("en-KE", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);
}

// --------------------------------------------------
// Main page
// --------------------------------------------------

export default function MyTaxProfilePage({}: Props) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<TaxProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/taxflow/tax-profile", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (response.status === 404) {
        setProfile(null);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to retrieve your tax profile.");
      }

      const body = await response.json();
      if (body.success && body.data) {
        setProfile(body.data);
      } else {
        setProfile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const downloadReport = () => window.print();

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-emerald-600" size={30} />
          <p className="text-sm text-slate-500">Loading your tax profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-medium text-emerald-700">My Tax Profile</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Tax Profile
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            View your taxpayer information, registered tax obligations, compliance status and TaxFlow profile review.
          </p>
        </div>

        {profile && (
          <div className="flex flex-wrap gap-2 no-print">
            <button
              onClick={() => loadProfile(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={downloadReport}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Download size={17} />
              Download PDF Report
            </button>
          </div>
        )}
      </section>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
          <button onClick={() => loadProfile()} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {!profile && !error && (
        <section className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700">
            <ShieldCheck size={32} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-slate-900">No tax profile found</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            You have not linked a KRA PIN to your TaxFlow account yet. Complete your tax profile setup to view your taxpayer information and registered obligations.
          </p>
        </section>
      )}

      {profile && (
        <div id="tax-profile-report" className="space-y-6">
          {/* Report header */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative flex flex-col gap-4 overflow-hidden bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  TaxFlow Africa
                </p>
                <h2 className="mt-2 text-xl font-bold sm:text-2xl">Taxpayer Profile Report</h2>
                <p className="mt-2 text-sm text-slate-300">Your KRA taxpayer record and TaxFlow configuration.</p>
              </div>
              <div className="relative flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
                <BadgeCheck size={17} className="text-emerald-300" />
                {formatStatus(profile.status)}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 bg-slate-50 p-5 sm:grid-cols-3">
              <ReportMeta label="Report generated" value={formatDate(new Date().toISOString())} />
              <ReportMeta label="Last profile update" value={formatDate(profile.updated_at)} />
              <ReportMeta label="Last KRA verification" value={formatDate(profile.updated_at)} />
            </div>
          </section>

          {/* 1. Taxpayer information */}
          <ReportSection number="01" title="Taxpayer Information" description="Your registered taxpayer identity retrieved from KRA." icon={UserRound}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Taxpayer name" value={profile.taxpayer_name} />
              <Detail label="KRA PIN" value={maskPin(profile.kra_pin)} />
              <Detail label="Taxpayer type" value={profile.taxpayer_type} />
              <Detail label="Taxpayer status" value={profile.status} status />
              <Detail label="Registration date" value={formatDate(profile.registered_on)} />
              <Detail label="Tax station" value={profile.tax_station} />
            </div>
          </ReportSection>

          {/* 2. Registered obligations */}
          <ReportSection number="02" title="Registered Tax Obligations" description="Tax obligations associated with your KRA PIN." icon={FileCheck2}>
            {(profile.obligations || []).length === 0 ? (
              <EmptySection message="No registered tax obligations were returned." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3">Tax obligation</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Effective from</th>
                      <th className="px-4 py-3">Effective to</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profile.obligations?.map((obligation, index) => (
                      <tr key={`${obligation.name}-${index}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4 font-semibold text-slate-800">{obligation.name}</td>
                        <td className="px-4 py-4"><StatusBadge status={obligation.status} /></td>
                        <td className="px-4 py-4 text-slate-600">{formatDate(obligation.effective_from)}</td>
                        <td className="px-4 py-4 text-slate-600">{formatDate(obligation.effective_to)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ReportSection>

          {/* 3. TaxFlow configuration */}
          <ReportSection number="03" title="TaxFlow Configuration" description="Your selected tax services and subscription configuration." icon={Wallet}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Selected tax service" value={profile.taxflow_configuration?.selected_service} />
              <Detail label="Service status" value={profile.taxflow_configuration?.service_status} status />
              <Detail label="Subscription plan" value={profile.taxflow_configuration?.subscription_plan} />
              <Detail label="Subscription status" value={profile.taxflow_configuration?.subscription_status} status />
              <Detail label="Next renewal" value={formatDate(profile.taxflow_configuration?.next_renewal)} />
            </div>
          </ReportSection>

          {/* 4. Tax compliance status */}
          <ReportSection number="04" title="Tax Compliance Status" description="Your available tax compliance and Tax Compliance Certificate information." icon={ShieldCheck}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700"><FileCheck2 size={21} /></div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Tax Compliance Certificate</h4>
                    <p className="text-xs text-slate-500">Certificate validity information</p>
                  </div>
                </div>
                <div className="mt-5">
                  <StatusBadge status={profile.tcc?.status} fallback="—" />
                </div>
                <div className="mt-5 space-y-4">
                  <Detail label="Certificate number" value={profile.tcc?.certificate_number} />
                  <Detail label="Issue date" value={formatDate(profile.tcc?.issued_on)} />
                  <Detail label="Valid until" value={formatDate(profile.tcc?.expires_on)} />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700"><Wallet size={21} /></div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Pending Tax Liabilities</h4>
                    <p className="text-xs text-slate-500">Outstanding liabilities information</p>
                  </div>
                </div>
                <div className="mt-5">
                  {profile.compliance?.pending_liabilities?.has_pending === true ? (
                    <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                      <ShieldAlert size={18} /> Pending liabilities reported
                    </div>
                  ) : profile.compliance?.pending_liabilities?.has_pending === false ? (
                    <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                      <CheckCircle2 size={18} /> No pending liabilities reported
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                      <AlertCircle size={18} /> —
                    </div>
                  )}
                </div>
                <div className="mt-5 space-y-4">
                  <Detail label="Pending liability count" value={profile.compliance?.pending_liabilities?.count == null ? "—" : String(profile.compliance.pending_liabilities.count)} />
                  <Detail label="Outstanding amount" value={formatMoney(profile.compliance?.pending_liabilities?.amount, profile.compliance?.pending_liabilities?.currency)} />
                  <Detail label="Information checked on" value={formatDate(profile.compliance?.pending_liabilities?.checked_at)} />
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 p-5">
              <h4 className="font-semibold text-slate-900">Additional compliance information</h4>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <Detail label="Overall compliance status" value={profile.compliance?.status} status />
                <Detail label="Pending returns" value={profile.compliance?.pending_returns == null ? "—" : String(profile.compliance.pending_returns)} />
                <Detail label="Next return due date" value={formatDate(profile.compliance?.next_due_date)} />
              </div>
            </div>
          </ReportSection>

          {/* 5. TaxFlow profile review */}
          <ReportSection number="05" title="Tax Profile Review" description="The status of your profile verification and approval by TaxFlow." icon={BadgeCheck}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Review status" value={profile.profile_review?.status} status />
              <Detail label="Reviewed by" value={profile.profile_review?.reviewed_by} />
              <Detail label="Review date" value={formatDate(profile.profile_review?.reviewed_on)} />
            </div>
            {profile.profile_review?.notes && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Review remarks</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{profile.profile_review.notes}</p>
              </div>
            )}
            {profile.profile_review?.rejection_reason && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-red-700">
                  <XCircle size={17} /> Reason for rejection
                </div>
                <p className="mt-2 text-sm leading-6 text-red-700">{profile.profile_review.rejection_reason}</p>
              </div>
            )}
          </ReportSection>

          {/* Report disclaimer */}
          <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 shrink-0 text-blue-700" size={20} />
              <div>
                <h4 className="text-sm font-bold text-blue-900">About this report</h4>
                <p className="mt-1 text-xs leading-6 text-blue-800">
                  This report summarizes taxpayer information retrieved from KRA and the configuration and review records maintained by TaxFlow Africa. It is not a KRA-issued certificate, tax compliance certificate or official statement of account.
                </p>
              </div>
            </div>
          </section>

          <footer className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-slate-800">TaxFlow Africa</p>
              <p className="mt-1 text-xs text-slate-500">Your tax information, organized in one place.</p>
            </div>
            <button onClick={downloadReport} className="no-print inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              <Printer size={16} /> Print / Save as PDF
            </button>
          </footer>
        </div>
      )}

      <style jsx global>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body { background: white !important; color: #0f172a !important; }
          aside, nav, header, .no-print { display: none !important; }
          #tax-profile-report { width: 100% !important; margin: 0 !important; padding: 0 !important; }
          #tax-profile-report section { break-inside: avoid; box-shadow: none !important; }
          #tax-profile-report table { width: 100% !important; }
          #tax-profile-report { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}

// --------------------------------------------------
// Reusable report components
// --------------------------------------------------

function ReportSection({ number, title, description, icon: Icon, children }: { number: string; title: string; description: string; icon: React.ElementType; children: React.ReactNode; }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Icon size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-emerald-700">{number}</span>
            <h3 className="font-bold text-slate-900">{title}</h3>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Detail({ label, value, status = false }: { label: string; value?: string | null; status?: boolean; }) {
  const displayValue = value || "—";
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1.5 break-words text-sm font-semibold text-slate-800">
        {status ? <StatusBadge status={value} fallback="—" /> : displayValue}
      </dd>
    </div>
  );
}

function StatusBadge({ status, fallback = "Unknown" }: { status?: string; fallback?: string; }) {
  const value = status || fallback;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}>
      {value.toLowerCase() === "approved" || value.toLowerCase() === "valid" || value.toLowerCase() === "active" || value.toLowerCase() === "registered" || value.toLowerCase() === "compliant" || value.toLowerCase() === "verified" ? (
        <CheckCircle2 size={13} />
      ) : value.toLowerCase() === "expired" || value.toLowerCase() === "rejected" || value.toLowerCase() === "invalid" ? (
        <XCircle size={13} />
      ) : (
        <AlertCircle size={13} />
      )}
      {formatStatus(value)}
    </span>
  );
}

function ReportMeta({ label, value }: { label: string; value: string; }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function EmptySection({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
      <FileText size={24} className="text-slate-400" />
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}