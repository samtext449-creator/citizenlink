import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "KRA PIN Certificate: How to Access Your Certificate | TaxFlow",
  description:
    "Discover what a KRA PIN certificate is, why it matters and how taxpayers can access their certificates through official channels.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function KraPinCertificatePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white text-[#102943]">
        <section className="border-b border-slate-100 bg-[#FAFBFD]">
          <div className={`${container} py-8 sm:py-10`}>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#2864F0]"
            >
              <ArrowLeft size={14} />
              Back to guides
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#102943]">
                Guide
              </span>
              <span>Tax Compliance</span>
              <span>·</span>
              <span>3 Nov 2026</span>
              <span>·</span>
              <span>5 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              KRA PIN Certificate: How to Access Your Certificate
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Discover what a KRA PIN certificate is, why it matters and how
              taxpayers can access their certificates through official channels.
            </p>
          </div>
        </section>

        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  A KRA PIN certificate is an official document that shows your
                  Personal Identification Number and the details registered
                  against your taxpayer profile. It is commonly requested by
                  employers, banks, schools, and service providers.
                </p>
                <p>
                  Because it contains personal and tax information, your PIN
                  certificate should be obtained through official KRA channels
                  and stored securely.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    What information is on a PIN certificate?
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Your name or registered business name.",
                      "Your KRA PIN.",
                      "Taxpayer type and registered obligations where shown.",
                      "The date the certificate was generated.",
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

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    How to access your certificate
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Taxpayers can generate and download their PIN certificate
                    from the official iTax portal after logging in. If you have
                    forgotten your credentials or your registered details need
                    updating, follow KRA&apos;s official recovery or amendment
                    process.
                  </p>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Once downloaded, verify that your name, PIN, and other
                    details match your identification documents before submitting
                    the certificate to any institution.
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Keeping your certificate secure
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    A KRA PIN certificate contains sensitive personal
                    information. Avoid posting it publicly on social media or
                    sending it to unverified parties. Only share it with
                    organisations that genuinely need it for a legitimate
                    purpose.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "A KRA PIN certificate is an official proof of your taxpayer registration.",
                    "Download it directly from the official iTax portal.",
                    "Check that all details match your ID before sharing it.",
                    "Keep your certificate secure and avoid public sharing.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-6 text-slate-700"
                    >
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#2864F0]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-lg border border-slate-800/15 bg-white p-6">
                <p className="text-xs font-medium text-slate-500">Written by</p>
                <p className="mt-1.5 text-sm font-semibold text-[#102943]">
                  TaxFlow Engineering Team
                </p>
                <p className="mt-3 text-xs leading-6 text-slate-600">
                  Practical tax guides and explanations designed to make Kenyan
                  tax processes clearer.
                </p>
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <Link
                    href="/blog"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102943] transition-colors hover:text-[#2864F0]"
                  >
                    All guides
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}