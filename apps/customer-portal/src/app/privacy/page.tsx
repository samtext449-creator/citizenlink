import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Privacy Policy | TaxFlow Africa",
  description:
    "How TaxFlow Africa collects, uses, and protects your personal data under the Kenya Data Protection Act, 2019.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function PrivacyPage() {
  const lastUpdated = "October 2026";

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white text-[#102943]">
        {/* HERO — matched to blog/about format */}
        <section className="border-b border-slate-100 bg-[#FAFBFD]">
          <div className={`${container} py-8 sm:py-10`}>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#2864F0]"
            >
              <ArrowLeft size={14} />
              Back to TaxFlow
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#102943]">
                Legal
              </span>
              <span>TaxFlow Africa</span>
              <span>·</span>
              <span>Last updated: {lastUpdated}</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="block text-[#102943]">Privacy Policy.</span>
              <span className="block text-slate-400">
                How we collect, use, and protect
              </span>
              <span className="block text-slate-400">
                your personal data in Kenya.
              </span>
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              How TaxFlow Africa collects, uses, and protects your personal
              data under the Kenya Data Protection Act, 2019.
            </p>
          </div>
        </section>

        {/* DOCUMENT BODY */}
        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            {/* Main Content */}
            <article className="max-w-3xl">
              {/* Intro */}
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  TaxFlow Africa (operated by Xeco Developers under the Ushuru
                  Mashinani initiative) is committed to protecting your personal
                  data. This policy explains what we collect, why we collect
                  it, how we keep it safe, and the rights you have under the
                  Kenya Data Protection Act, 2019.
                </p>
                <p>
                  We keep this simple because our service is simple: we retrieve
                  your KRA PIN using your National ID or Passport Number, and —
                  only if you opt in — we send you email updates about new
                  services.
                </p>
              </div>

              {/* 1. Information We Collect */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  1. Information we collect
                </h2>

                <h3 className="mt-5 text-base font-semibold text-[#102943]">
                  Identification data
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                  When you use our KRA PIN retrieval service, we collect your
                  National ID or Passport Number. This is required to look up
                  your KRA PIN from the Kenya Revenue Authority on your behalf.
                  It is used solely for that purpose and is not stored on our
                  servers after your request is complete.
                </p>

                <h3 className="mt-5 text-base font-semibold text-[#102943]">
                  Email address (optional)
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                  If — and only if — you tick the &ldquo;Update me when other
                  services are live&rdquo; box, we collect your email address to
                  send you occasional service updates. This is completely
                  optional. If you do not opt in, we do not collect or store
                  your email.
                </p>

                <h3 className="mt-5 text-base font-semibold text-[#102943]">
                  Technical data
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                  We automatically log your IP address, browser type, and basic
                  request metadata for security, fraud prevention, and debugging
                  purposes. This data is retained for a limited period and is
                  not linked to your identity.
                </p>

                <h3 className="mt-5 text-base font-semibold text-[#102943]">
                  What we do not collect:
                </h3>
                <ul className="mt-3 space-y-2">
                  {[
                    "KYC photos, selfies, or biometric data.",
                    "Business registration or KYB documents.",
                    "Your iTax password or any KRA account credentials.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. How We Use Your Data */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  2. How we use your data
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      label: "Service delivery",
                      text: "to retrieve your KRA PIN from the Kenya Revenue Authority using your ID or Passport Number.",
                    },
                    {
                      label: "Service updates (opt-in only)",
                      text: "to email you when new services are launched, if you have chosen to receive them.",
                    },
                    {
                      label: "Security and fraud prevention",
                      text: "to detect abuse, suspicious activity, or unauthorized access to our platform.",
                    },
                    {
                      label: "Legal compliance",
                      text: "to meet our obligations under the Kenya Data Protection Act, 2019 and other applicable Kenyan law.",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      <span>
                        <span className="font-semibold text-[#102943]">
                          {item.label}
                        </span>{" "}
                        — {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3. Data Sharing */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  3. Data sharing and third parties
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  We share the minimum data necessary to deliver the service.
                  Specifically:
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      label: "Kenya Revenue Authority (KRA)",
                      text: "your ID or Passport Number is transmitted to KRA to retrieve your PIN. This is inherent to the service.",
                    },
                    {
                      label: "Xeco Group",
                      text: "our parent infrastructure, which provides the notification engine used for service updates (opt-in only).",
                    },
                    {
                      label: "Legal disclosures",
                      text: "we may disclose data if required by law, court order, or a competent regulatory authority acting under lawful authority.",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      <span>
                        <span className="font-semibold text-[#102943]">
                          {item.label}
                        </span>{" "}
                        — {item.text}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-sm font-semibold text-[#102943] sm:text-base">
                  We never sell your data.
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                  We do not sell, rent, or trade your personal data to
                  advertisers, data brokers, or any third party for commercial
                  purposes.
                </p>
              </div>

              {/* 4. Data Retention */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  4. Data retention
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      label: "Your ID / Passport Number",
                      text: "discarded immediately after your KRA PIN request is processed. Not stored.",
                    },
                    {
                      label: "Your email address",
                      text: "retained only while you remain subscribed to service updates. Deleted upon your request or if you unsubscribe.",
                    },
                    {
                      label: "Technical logs",
                      text: "retained for a limited period (typically up to 90 days) for security and debugging, then automatically purged.",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      <span>
                        <span className="font-semibold text-[#102943]">
                          {item.label}
                        </span>{" "}
                        — {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 5. Your Rights */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  5. Your rights
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  Under the Data Protection Act, 2019, you have the right to:
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      label: "Access",
                      text: "know what personal data we hold about you.",
                    },
                    {
                      label: "Correction",
                      text: "request that inaccurate data be corrected.",
                    },
                    {
                      label: "Deletion",
                      text: "request deletion of your personal data.",
                    },
                    {
                      label: "Withdraw consent",
                      text: "unsubscribe from service updates at any time.",
                    },
                    {
                      label: "Complain",
                      text: "lodge a complaint with the Office of the Data Protection Commissioner (ODPC).",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      <span>
                        <span className="font-semibold text-[#102943]">
                          {item.label}
                        </span>{" "}
                        — {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  To exercise any of these rights, email our Data Protection
                  Officer at{" "}
                  <a
                    href="mailto:dpo@taxflow.africa"
                    className="font-medium text-[#2864F0] hover:underline"
                  >
                    dpo@taxflow.africa
                  </a>
                  . We respond to all requests within 30 days.
                </p>
              </div>

              {/* 6. How We Protect */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  6. How we protect your data
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    {
                      label: "Encryption in transit",
                      text: "all data is transmitted over HTTPS (TLS 1.2 or higher).",
                    },
                    {
                      label: "Restricted access",
                      text: "access to production systems is limited to authorized personnel under role-based controls.",
                    },
                    {
                      label: "Breach notification",
                      text: "in the event of a data breach that poses a risk to your rights, we will notify affected users and the ODPC within 72 hours of discovery, in line with the Act.",
                    },
                    {
                      label: "No third-party tracking",
                      text: "we do not use advertising trackers, fingerprinting, or analytics that profile you across other websites.",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start gap-2.5 text-sm leading-7 text-slate-600 sm:text-base"
                    >
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2864F0]" />
                      <span>
                        <span className="font-semibold text-[#102943]">
                          {item.label}
                        </span>{" "}
                        — {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 7. Contact */}
              <div className="mt-10 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  7. Contact us
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  For privacy-related queries or to exercise your rights:
                </p>
                <div className="mt-4 space-y-2 text-sm leading-7 text-slate-600 sm:text-base">
                  <div>
                    <span className="font-semibold text-[#102943]">
                      Data Protection Officer:{" "}
                    </span>
                    <a
                      href="mailto:dpo@taxflow.africa"
                      className="font-medium text-[#2864F0] hover:underline"
                    >
                      dpo@taxflow.africa
                    </a>
                  </div>
                  <div>
                    <span className="font-semibold text-[#102943]">
                      General support:{" "}
                    </span>
                    <a
                      href="mailto:support@taxflow.africa"
                      className="font-medium text-[#2864F0] hover:underline"
                    >
                      support@taxflow.africa
                    </a>
                  </div>
                  <div>
                    <span className="font-semibold text-[#102943]">
                      Operator:{" "}
                    </span>
                    Xeco Developers, Kenya
                  </div>
                </div>
              </div>

              {/* Footer note */}
              <div className="mt-10 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <p className="text-sm leading-7 text-slate-600">
                  If you are not satisfied with how we have handled your data,
                  you have the right to lodge a complaint with the{" "}
                  <span className="font-semibold text-[#102943]">
                    Office of the Data Protection Commissioner (ODPC)
                  </span>
                  , Kenya. Visit{" "}
                  <a
                    href="https://www.odpc.go.ke"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#2864F0] hover:underline"
                  >
                    odpc.go.ke
                  </a>{" "}
                  for more information.
                </p>
                <p className="mt-3 text-xs leading-6 text-slate-500">
                  This policy may be updated from time to time. The &ldquo;Last
                  updated&rdquo; date at the top reflects the most recent
                  revision.
                </p>
              </div>

              {/* Back link */}
              <div className="mt-8">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#102943] transition-colors hover:text-[#2864F0]"
                >
                  <ArrowLeft size={15} />
                  Back to TaxFlow Africa
                </Link>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <nav className="rounded-lg border border-slate-800/15 bg-white p-6">
                <p className="text-xs font-medium text-slate-500">Contents</p>
                <ol className="mt-4 space-y-3 text-sm">
                  {[
                    { id: "collect", label: "1. Information we collect" },
                    { id: "use", label: "2. How we use your data" },
                    { id: "sharing", label: "3. Data sharing and third parties" },
                    { id: "retention", label: "4. Data retention" },
                    { id: "rights", label: "5. Your rights" },
                    { id: "protect", label: "6. How we protect your data" },
                    { id: "contact", label: "7. Contact us" },
                  ].map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block text-slate-600 transition-colors hover:text-[#2864F0]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}