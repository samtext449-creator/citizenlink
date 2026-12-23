import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "PAYE in Kenya: What Employees and Employers Should Know | TaxFlow",
  description:
    "Explore how Pay As You Earn works, the responsibilities of employers and the role of PAYE in employment income taxation.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function PayeKenyaPage() {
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
              <span>28 Oct 2026</span>
              <span>·</span>
              <span>8 min read</span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl">
              PAYE in Kenya: What Employees and Employers Should Know
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              Explore how Pay As You Earn works, the responsibilities of
              employers and the role of PAYE in employment income taxation.
            </p>
          </div>
        </section>

        <section className="pt-8 pb-12 sm:pt-10 sm:pb-16">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-16`}>
            <article className="max-w-3xl">
              <div className="space-y-4 text-base leading-7 text-slate-700">
                <p>
                  Pay As You Earn (PAYE) is the system through which tax is
                  deducted from employment income at source. Employers deduct
                  PAYE from employees&apos; salaries and remit it to KRA on
                  their behalf.
                </p>
                <p>
                  Understanding PAYE helps both employees and employers meet
                  their obligations and avoid compliance penalties.
                </p>
              </div>

              <div className="mt-10 space-y-10">
                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    How PAYE works
                  </h2>
                  <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                    <p>
                      Employers calculate taxable employment income after
                      allowable deductions and reliefs, apply the applicable tax
                      rates, and deduct PAYE from the employee&apos;s pay. The
                      deducted amount is then remitted to KRA by the statutory
                      deadline.
                    </p>
                    <p>
                      Employees should receive payslips showing gross pay,
                      deductions, and net pay, and employers should provide the
                      required annual tax documentation.
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-8">
                  <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                    Employer responsibilities
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {[
                      "Register as an employer for PAYE where required.",
                      "Deduct and remit PAYE accurately and on time.",
                      "File monthly PAYE returns through official KRA systems.",
                      "Issue employees with the required tax records and certificates.",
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
                    Employee responsibilities
                  </h2>
                  <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                    Employees should provide accurate personal and tax
                    information to their employer, review payslips, and confirm
                    that their income details are reflected correctly when
                    filing their individual annual returns.
                  </p>
                </div>
              </div>

              <div className="mt-12 rounded-lg border border-slate-800/15 bg-[#FAFBFD] p-6 sm:p-8">
                <h2 className="text-lg font-semibold tracking-tight text-[#102943]">
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {[
                    "PAYE is deducted from employment income at source by the employer.",
                    "Employers must file and remit PAYE by the statutory deadlines.",
                    "Employees should review payslips and verify their tax details.",
                    "Keeping accurate payroll records supports compliance for both parties.",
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