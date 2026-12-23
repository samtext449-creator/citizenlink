import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Understanding Your KRA Tax Obligations | TaxFlow",
  description:
    "Learn what tax obligations mean, how they relate to your taxpayer profile and why understanding your registered obligations is important.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function KraTaxObligationsPage() {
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
              <span>Tax Education</span>
              <span>·</span>
              <span>4 Nov 2026</span>
              <span>·</span>
              <span>6 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              Understanding Your KRA Tax Obligations
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Learn what tax obligations mean, how they relate to your taxpayer
              profile and why understanding your registered obligations is
              important.
            </p>
          </div>
        </section>

        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  Your KRA tax obligations are the specific filing and payment
                  responsibilities linked to your taxpayer profile. These
                  obligations depend on factors such as whether you are an
                  individual employee, a business owner, or registered for VAT
                  or PAYE.
                </p>
                <p>
                  Understanding your obligations helps you know what returns are
                  due, when they are due, and what records you need to keep.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Why obligations matter
                  </h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                    <p>
                      Your obligations determine which returns you are expected
                      to file on iTax. Missing a filing deadline or filing the
                      wrong return type can result in penalties, interest, or
                      compliance flags.
                    </p>
                    <p>
                      Checking your obligations periodically is useful if your
                      circumstances change—for example, if you register a
                      business, become an employer, or start charging VAT.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Common obligation types
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Individual income tax returns (annual returns).",
                      "PAYE returns for employers deducting tax from employees.",
                      "VAT returns for registered businesses.",
                      "Turnover tax or installment tax obligations depending on business registration.",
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
                    How to check your obligations
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    You can view your registered obligations by logging into the
                    official iTax portal and reviewing your taxpayer profile. If
                    an obligation appears incorrectly or is missing, contact KRA
                    directly to have it reviewed.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "Tax obligations are tied to your taxpayer profile and registrations.",
                    "Different obligations have different filing frequencies and deadlines.",
                    "Review your obligations whenever your income or business status changes.",
                    "Use the official iTax portal to confirm what is registered against your PIN.",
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