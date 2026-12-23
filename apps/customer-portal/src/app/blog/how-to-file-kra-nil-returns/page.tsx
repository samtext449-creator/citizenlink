import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "KRA Nil Returns in Kenya: A Guide for Taxpayers | TaxFlow",
  description:
    "Understand what nil returns are, when they may apply, the information you need and the general process of submitting a return through official KRA channels.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function KraNilReturnsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white text-[#102943]">
        {/* HERO */}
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
              <span>KRA Returns</span>
              <span>·</span>
              <span>30 Nov 2026</span>
              <span>·</span>
              <span>7 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              KRA Nil Returns in Kenya: A Guide for Taxpayers
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Understand what nil returns are, when they may apply, the
              information you need and the general process of submitting a
              return through official KRA channels.
            </p>
          </div>
        </section>

        {/* BODY */}
        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  A nil return is a tax return filed to declare that you had no
                  taxable income during a given period. In Kenya, individual
                  taxpayers with a KRA PIN are generally expected to file annual
                  returns, even when no income was earned during the year.
                </p>
                <p>
                  This guide explains when a nil return may apply, what
                  information you should have ready, and how the filing process
                  works through official Kenya Revenue Authority channels.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Who may need to file a nil return?
                  </h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                    <p>
                      A nil return is commonly relevant for individuals who are
                      registered for tax but did not receive any taxable income
                      during the year of income. Examples include students,
                      unemployed individuals, or people whose only income was
                      non-taxable or below the taxable threshold.
                    </p>
                    <p>
                      Even if you did not earn income, failing to file when
                      required can lead to compliance issues, penalties, or
                      difficulties when applying for a Tax Compliance
                      Certificate.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Information to have ready
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Your KRA PIN and iTax portal login credentials.",
                      "Your full name and contact details as registered with KRA.",
                      "The relevant year of income you are filing for.",
                      "Any prior return acknowledgements if you are correcting or checking previous filings.",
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
                    General filing process
                  </h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                    <p>
                      Nil returns are filed through the official iTax portal.
                      After logging in, select the return filing option for the
                      relevant year, choose the applicable return type, confirm
                      that no income was earned, and submit the return.
                    </p>
                    <p>
                      Once submitted, download and keep the acknowledgement
                      receipt. This receipt is proof that your return was
                      received and is useful when applying for compliance
                      certificates or responding to KRA queries.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Avoid third-party credential sharing
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Only use official KRA channels to file returns. Avoid
                    sharing your iTax password or KRA PIN with unauthorised
                    third parties. If you use a technology platform to assist
                    with the process, ensure you understand how your credentials
                    and data are handled.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "A nil return declares that you had no taxable income for the year.",
                    "Filing on time helps avoid penalties and compliance complications.",
                    "Always download and keep your KRA acknowledgement receipt.",
                    "Use official KRA channels and protect your iTax credentials.",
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