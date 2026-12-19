
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ElementType, ReactNode } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  FileCheck2,
  FileText,
  Loader2,
  Printer,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";

// ==================================================
// Types
// ==================================================

type Obligation = {
  name: string;
  status?: string | null;
  effective_from?: string | null;
  effective_to?: string | null;
};

type PendingLiabilities = {
  has_pending?: boolean | null;
  count?: number | null;
  amount?: number | null;
  currency?: string | null;
  checked_at?: string | null;
};

type TaxCompliance = {
  status?: string | null;
  pending_returns?: number | null;
  next_due_date?: string | null;
  pending_liabilities?: PendingLiabilities | null;
};

type TaxComplianceCertificate = {
  status?: string | null;
  certificate_number?: string | null;
  issued_on?: string | null;
  expires_on?: string | null;
};

type TaxFlowConfiguration = {
  selected_service?: string | null;
  service_status?: string | null;
  subscription_plan?: string | null;
  subscription_status?: string | null;
  next_renewal?: string | null;
};

type TaxProfileReview = {
  status?: string | null;
  reviewed_by?: string | null;
  reviewed_on?: string | null;
  notes?: string | null;
  rejection_reason?: string | null;
};

type TaxProfile = {
  taxpayer_name?: string | null;
  kra_pin?: string | null;
  taxpayer_type?: string | null;
  status?: string | null;
  registered_on?: string | null;
  tax_station?: string | null;
  obligations?: Obligation[] | null;
  compliance?: TaxCompliance | null;
  tcc?: TaxComplianceCertificate | null;
  taxflow_configuration?: TaxFlowConfiguration | null;
  profile_review?: TaxProfileReview | null;
  updated_at?: string | null;
};

type ApiResponse = {
  success?: boolean;
  data?: unknown;
};

type Props = {
  onNavigate?: (page: string) => void;
};

type DetailProps = {
  label: string;
  value?: string | null;
  status?: boolean;
};

type ReportSectionProps = {
  number: string;
  title: string;
  description: string;
  icon: ElementType;
  children: ReactNode;
};

// ==================================================
// Constants
// ==================================================

const API_ENDPOINT = "/api/taxflow/tax-profile";

const SUCCESS_STATUSES = [
  "active",
  "compliant",
  "valid",
  "verified",
  "approved",
  "registered",
];

const WARNING_STATUSES = [
  "pending",
  "pending approval",
  "expiring",
  "action required",
  "under review",
];

const ERROR_STATUSES = [
  "inactive",
  "cancelled",
  "non compliant",
  "expired",
  "invalid",
  "rejected",
  "suspended",
];

// ==================================================
// Formatting and validation
// ==================================================

function normalizeStatus(status?: string | null): string {
  return (status ?? "").trim().toLowerCase().replace(/[_-]/g, " ");
}

function formatStatus(status?: string | null): string {
  if (!status?.trim()) return "Not available";

  return status
    .trim()
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function statusStyle(status?: string | null): string {
  const normalized = normalizeStatus(status);

  if (SUCCESS_STATUSES.includes(normalized)) {
    return "border-green-200 bg-green-50 text-green-700";
  }

  if (WARNING_STATUSES.includes(normalized)) {
    return "border-amber-200 bg-amber-50 text-amber-700";
  }

  if (ERROR_STATUSES.includes(normalized)) {
    return "border-red-200 bg-red-50 text-red-700";
  }

  return "border-slate-200 bg-slate-50 text-slate-600";
}

function formatDate(value?: string | null): string {
  if (!value) return "—";

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00` : value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function maskPin(pin?: string | null): string {
  if (!pin) return "—";

  if (pin.length <= 6) {
    return "••••••";
  }

  return `${pin.slice(0, 3)}•••••${pin.slice(-3)}`;
}

function formatMoney(
  amount?: number | null,
  currency?: string | null
): string {
  if (
    amount == null ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    return "—";
  }

  const currencyCode = currency?.trim() || "KES";

  try {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isValidTaxProfile(value: unknown): value is TaxProfile {
  if (!isRecord(value)) return false;

  if (
    value.obligations !== undefined &&
    value.obligations !== null &&
    !Array.isArray(value.obligations)
  ) {
    return false;
  }

  return true;
}

// ==================================================
// Main component
// ==================================================

export default function MyTaxProfilePage({
  onNavigate: _onNavigate,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<TaxProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestControllerRef = useRef<AbortController | null>(null);

  const loadProfile = useCallback(async () => {
    requestControllerRef.current?.abort();

    const controller = new AbortController();
    requestControllerRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_ENDPOINT, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.status === 404) {
        setProfile(null);
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to retrieve your tax profile.");
      }

      const body: ApiResponse = await response.json();

      if (!body.success || !isValidTaxProfile(body.data)) {
        if (body.data == null && body.success === true) {
          setProfile(null);
          return;
        }

        throw new Error("The tax profile response could not be processed.");
      }

      setProfile(body.data);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        "We could not retrieve your tax profile. Please try again."
      );
    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadProfile();

    return () => {
      requestControllerRef.current?.abort();
      requestControllerRef.current = null;
    };
  }, [loadProfile]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // ==================================================
  // Loading state
  // ==================================================

  if (loading) {
    return (
      <div
        className="flex min-h-[45vh] items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="animate-spin text-[#2864F0]"
            size={30}
          />

          <p className="text-sm text-slate-500">
            Loading your tax profile...
          </p>
        </div>
      </div>
    );
  }

  // ==================================================
  // Main interface
  // ==================================================

  return (
    <div className="space-y-6 pb-10">

      {/* Page heading */}

      <section className="flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Dashboard</span>
            <span aria-hidden="true">/</span>

            <span className="font-medium text-[#2864F0]">
              My Tax Profile
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0B2540] sm:text-3xl">
            My Tax Profile
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            View your taxpayer information, registered tax obligations,
            compliance status and TaxFlow profile review.
          </p>
        </div>
      </section>

      {/* Error state */}

      {error && (
        <div
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>

          <button
            type="button"
            onClick={() => void loadProfile()}
            className="font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}

      {!profile && !error && (
        <section className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="rounded-2xl bg-blue-50 p-4 text-[#2864F0]">
            <ShieldCheck size={32} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#0B2540]">
            No tax profile found
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            You have not linked a KRA PIN to your TaxFlow account yet.
            Complete your tax profile setup to view your taxpayer
            information and registered obligations.
          </p>
        </section>
      )}

      {/* Taxpayer report */}

      {profile && (
        <div id="tax-profile-report" className="space-y-6">

          {/* Report header */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative flex flex-col gap-4 overflow-hidden bg-[#0B2540] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl"
              />

              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
                  TaxFlow Africa
                </p>

                <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                  Taxpayer Profile Report
                </h2>

                <p className="mt-2 text-sm text-slate-300">
                  Your taxpayer record and TaxFlow configuration.
                </p>
              </div>

              <div className="relative flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
                <BadgeCheck size={17} className="text-blue-300" />
                {formatStatus(profile.status)}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 bg-[#F5F7FA] p-5 sm:grid-cols-2">
              <ReportMeta
                label="Report generated"
                value={formatDate(new Date().toISOString())}
              />

              <ReportMeta
                label="Last profile update"
                value={formatDate(profile.updated_at)}
              />
            </div>
          </section>

          {/* 01. Taxpayer information */}

          <ReportSection
            number="01"
            title="Taxpayer Information"
            description="Your registered taxpayer identity."
            icon={UserRound}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                label="Taxpayer name"
                value={profile.taxpayer_name}
              />

              <Detail
                label="KRA PIN"
                value={maskPin(profile.kra_pin)}
              />

              <Detail
                label="Taxpayer type"
                value={profile.taxpayer_type}
              />

              <Detail
                label="Taxpayer status"
                value={profile.status}
                status
              />

              <Detail
                label="Registration date"
                value={formatDate(profile.registered_on)}
              />

              <Detail
                label="Tax station"
                value={profile.tax_station}
              />
            </div>
          </ReportSection>

          {/* 02. Tax obligations */}

          <ReportSection
            number="02"
            title="Registered Tax Obligations"
            description="Tax obligations associated with your KRA PIN."
            icon={FileCheck2}
          >
            {!profile.obligations?.length ? (
              <EmptySection message="No registered tax obligations were returned." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F5F7FA] text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3 font-semibold">
                        Tax obligation
                      </th>

                      <th className="px-4 py-3 font-semibold">
                        Status
                      </th>

                      <th className="px-4 py-3 font-semibold">
                        Effective from
                      </th>

                      <th className="px-4 py-3 font-semibold">
                        Effective to
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {profile.obligations.map((obligation, index) => (
                      <tr
                        key={`${obligation.name}-${index}`}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-4 py-4 font-semibold text-slate-800">
                          {obligation.name}
                        </td>

                        <td className="px-4 py-4">
                          {obligation.status ? (
                            <StatusBadge status={obligation.status} />
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {formatDate(obligation.effective_from)}
                        </td>

                        <td className="px-4 py-4 text-slate-600">
                          {formatDate(obligation.effective_to)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ReportSection>

          {/* 03. TaxFlow configuration */}

          <ReportSection
            number="03"
            title="TaxFlow Configuration"
            description="Your selected tax services and subscription configuration."
            icon={Wallet}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                label="Selected tax service"
                value={profile.taxflow_configuration?.selected_service}
              />

              <Detail
                label="Service status"
                value={profile.taxflow_configuration?.service_status}
                status
              />

              <Detail
                label="Subscription plan"
                value={profile.taxflow_configuration?.subscription_plan}
              />

              <Detail
                label="Subscription status"
                value={profile.taxflow_configuration?.subscription_status}
                status
              />

              <Detail
                label="Next renewal"
                value={formatDate(profile.taxflow_configuration?.next_renewal)}
              />
            </div>
          </ReportSection>

          {/* 04. Compliance */}

          <ReportSection
            number="04"
            title="Tax Compliance Status"
            description="Available compliance and Tax Compliance Certificate information."
            icon={ShieldCheck}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* Certificate */}

              <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-2.5 text-[#2864F0]">
                    <FileCheck2 size={21} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#0B2540]">
                      Tax Compliance Certificate
                    </h4>

                    <p className="text-xs text-slate-500">
                      Certificate validity information
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <StatusBadge
                    status={profile.tcc?.status}
                    fallback="—"
                  />
                </div>

                <div className="mt-5 space-y-4">
                  <Detail
                    label="Certificate number"
                    value={profile.tcc?.certificate_number}
                  />

                  <Detail
                    label="Issue date"
                    value={formatDate(profile.tcc?.issued_on)}
                  />

                  <Detail
                    label="Valid until"
                    value={formatDate(profile.tcc?.expires_on)}
                  />
                </div>
              </div>

              {/* Liabilities */}

              <div className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
                    <Wallet size={21} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-[#0B2540]">
                      Pending Tax Liabilities
                    </h4>

                    <p className="text-xs text-slate-500">
                      Outstanding liabilities information
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <LiabilityStatus
                    hasPending={
                      profile.compliance?.pending_liabilities?.has_pending
                    }
                  />
                </div>

                <div className="mt-5 space-y-4">
                  <Detail
                    label="Pending liability count"
                    value={
                      profile.compliance?.pending_liabilities?.count == null
                        ? "—"
                        : String(profile.compliance.pending_liabilities.count)
                    }
                  />

                  <Detail
                    label="Outstanding amount"
                    value={formatMoney(
                      profile.compliance?.pending_liabilities?.amount,
                      profile.compliance?.pending_liabilities?.currency
                    )}
                  />

                  <Detail
                    label="Information checked on"
                    value={formatDate(
                      profile.compliance?.pending_liabilities?.checked_at
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Additional compliance */}

            <div className="mt-4 rounded-xl border border-slate-200 p-5">
              <h4 className="font-semibold text-[#0B2540]">
                Additional Compliance Information
              </h4>

              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <Detail
                  label="Overall compliance status"
                  value={profile.compliance?.status}
                  status
                />

                <Detail
                  label="Pending returns"
                  value={
                    profile.compliance?.pending_returns == null
                      ? "—"
                      : String(profile.compliance.pending_returns)
                  }
                />

                <Detail
                  label="Next return due date"
                  value={formatDate(profile.compliance?.next_due_date)}
                />
              </div>
            </div>
          </ReportSection>

          {/* 05. Profile review */}

          <ReportSection
            number="05"
            title="Tax Profile Review"
            description="The status of your profile verification and approval by TaxFlow."
            icon={BadgeCheck}
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                label="Review status"
                value={profile.profile_review?.status}
                status
              />

              <Detail
                label="Reviewed by"
                value={profile.profile_review?.reviewed_by}
              />

              <Detail
                label="Review date"
                value={formatDate(profile.profile_review?.reviewed_on)}
              />
            </div>

            {profile.profile_review?.notes && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-[#F5F7FA] p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Review remarks
                </p>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                  {profile.profile_review.notes}
                </p>
              </div>
            )}

            {profile.profile_review?.rejection_reason && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-red-700">
                  <XCircle size={17} />
                  Reason for rejection
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-red-700">
                  {profile.profile_review.rejection_reason}
                </p>
              </div>
            )}
          </ReportSection>

          {/* Report disclaimer */}

          <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex gap-3">
              <ShieldCheck
                className="mt-0.5 shrink-0 text-[#2864F0]"
                size={20}
              />

              <div>
                <h4 className="text-sm font-bold text-[#0B2540]">
                  About this report
                </h4>

                <p className="mt-1 text-xs leading-6 text-slate-700">
                  This report summarizes taxpayer information retrieved
                  through available KRA integrations and configuration
                  and review records maintained by TaxFlow Africa.
                  It is not a KRA-issued certificate, Tax Compliance
                  Certificate or official statement of account.
                </p>
              </div>
            </div>
          </section>

          {/* Report footer */}

          <footer className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-bold text-[#0B2540]">
                TaxFlow Africa
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Your tax information, organized in one place.
              </p>
            </div>

            <button
              type="button"
              onClick={handlePrint}
              className="no-print inline-flex items-center justify-center gap-2 rounded-xl bg-[#2864F0] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1F50C8] focus:outline-none focus:ring-2 focus:ring-[#2864F0] focus:ring-offset-2"
            >
              <Printer size={16} />
              Print / Save as PDF
            </button>
          </footer>
        </div>
      )}

      {/* Print styles */}

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body {
            background: white !important;
            color: #0f172a !important;
          }

          .no-print {
            display: none !important;
          }

          aside,
          nav {
            display: none !important;
          }

          #tax-profile-report {
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          #tax-profile-report section {
            break-inside: avoid;
            box-shadow: none !important;
          }

          #tax-profile-report table {
            width: 100% !important;
          }

          #tax-profile-report {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
}

// ==================================================
// Reusable components
// ==================================================

function ReportSection({
  number,
  title,
  description,
  icon: Icon,
  children,
}: ReportSectionProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2864F0]">
          <Icon size={20} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#2864F0]">
              {number}
            </span>

            <h3 className="font-bold text-[#0B2540]">
              {title}
            </h3>
          </div>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

function Detail({
  label,
  value,
  status = false,
}: DetailProps) {
  const displayValue = value?.trim() || "—";

  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-slate-500">
        {label}
      </dt>

      <dd className="mt-1.5 break-words text-sm font-semibold text-slate-800">
        {status ? (
          <StatusBadge status={value} fallback="—" />
        ) : (
          displayValue
        )}
      </dd>
    </div>
  );
}

function StatusBadge({
  status,
  fallback = "Unknown",
}: {
  status?: string | null;
  fallback?: string;
}) {
  const value = status?.trim() || fallback;
  const normalized = normalizeStatus(status);

  const isSuccess = SUCCESS_STATUSES.includes(normalized);
  const isError = ERROR_STATUSES.includes(normalized);

  const Icon = isSuccess
    ? CheckCircle2
    : isError
      ? XCircle
      : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle(status)}`}
    >
      <Icon size={13} />
      {formatStatus(value)}
    </span>
  );
}

function LiabilityStatus({
  hasPending,
}: {
  hasPending?: boolean | null;
}) {
  if (hasPending === true) {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
        <ShieldAlert size={18} />
        Pending liabilities reported
      </div>
    );
  }

  if (hasPending === false) {
    return (
      <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
        <CheckCircle2 size={18} />
        No pending liabilities reported
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
      <AlertCircle size={18} />
      Information unavailable
    </div>
  );
}

function ReportMeta({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function EmptySection({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-5 py-8 text-center">
      <FileText size={24} className="text-slate-400" />

      <p className="mt-3 text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}
