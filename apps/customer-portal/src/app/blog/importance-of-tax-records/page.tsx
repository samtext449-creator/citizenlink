import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Why Proper Tax Records Matter for Individuals and Businesses | TaxFlow",
  description:
    "Understand the importance of maintaining accurate financial records and how organised documentation supports tax compliance.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function TaxRecordsPage() {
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
              <span>Individual Taxes</span>
              <span>·</span>
              <span>14 Oct 2026</span>
              <span>·</span>
              <span>5 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              Why Proper Tax Records Matter for Individuals and Businesses
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Understand the importance of maintaining accurate financial records
              and how organised documentation supports tax compliance.
            </p>
          </div>
        </section>

        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  Good record keeping is one of the simplest ways to stay tax
                  compliant. Accurate records help you file correct returns,
                  respond to KRA queries, and understand the financial health of
                  your business or personal finances.
                </p>
                <p>
                  Without organised records, it is easy to miss deductions,
                  misreport income, or struggle during an audit.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    What records should you keep?
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Invoices, receipts, and proof of sales or income.",
                      "Bank statements and mobile money transaction records.",
                      "Payroll records if you employ staff.",
                      "Previous tax returns and acknowledgement receipts.",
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
                    How long should records be kept?
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Tax law generally requires records to be kept for a
                    specified number of years. As a practical rule, keep your
                    records for at least the period required by KRA and longer
                    if they relate to ongoing assets or disputes.
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Practical tips
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Use digital folders organised by month and year, back up
                    important documents, and reconcile your records regularly.
                    If you use accounting software, ensure it produces reports
                    that match your filed returns.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "Accurate records make tax filing faster and more reliable.",
                    "Keep receipts, invoices, bank statements, and prior returns.",
                    "Retain records for at least the period required by tax law.",
                    "Back up digital records and reconcile them regularly.",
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