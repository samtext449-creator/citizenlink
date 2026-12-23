import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Turnover Tax in Kenya: Understanding the Basics | TaxFlow",
  description:
    "An introduction to turnover tax, including its purpose, eligibility considerations and the compliance responsibilities of businesses.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function TurnoverTaxPage() {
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
              <span>Business Taxes</span>
              <span>·</span>
              <span>21 Oct 2026</span>
              <span>·</span>
              <span>7 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              Turnover Tax in Kenya: Understanding the Basics
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              An introduction to turnover tax, including its purpose,
              eligibility considerations and the compliance responsibilities of
              businesses.
            </p>
          </div>
        </section>

        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  Turnover tax is a tax on gross business sales rather than net
                  profit. It is designed to bring smaller businesses into the
                  tax system in a simpler way than full income tax accounting.
                </p>
                <p>
                  Rules around eligibility, rates, and filing can change, so
                  businesses should always verify the current requirements with
                  official KRA guidance.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Who is turnover tax for?
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Turnover tax generally applies to businesses whose annual
                    turnover falls within a specified range set by tax law.
                    Businesses above or below the threshold may have different
                    obligations, such as standard income tax or exemption.
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Record keeping
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Keep daily sales records and invoices.",
                      "Track business expenses separately for your own records.",
                      "Reconcile monthly sales before filing.",
                      "Retain records for the period required by tax law.",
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
                    Filing and payment
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Turnover tax returns are filed through official KRA channels
                    according to the required schedule. Late filing or
                    non-payment can attract penalties, so set reminders for your
                    filing dates.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "Turnover tax is based on gross sales, not net profit.",
                    "Eligibility depends on annual turnover thresholds.",
                    "Simple, consistent sales records make filing easier.",
                    "Verify current rates and deadlines on official KRA channels.",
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