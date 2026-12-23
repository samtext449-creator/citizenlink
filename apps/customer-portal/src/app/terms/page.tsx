import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Terms & Conditions | TaxFlow Africa",
  description:
    "The terms governing your use of TaxFlow Africa's KRA service platform.",
};

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function TermsPage() {
  const lastUpdated = "October 2026";

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white text-[#102943]">
        {/* HERO — matched to blog/about/privacy format */}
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
              <span className="block text-[#102943]">Terms &amp; Conditions.</span>
              <span className="block text-slate-400">
                The terms governing your use
              </span>
              <span className="block text-slate-400">
                of TaxFlow Africa&apos;s KRA platform.
              </span>
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-600">
              The terms governing your use of TaxFlow Africa&apos;s KRA service
              platform.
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
                  Welcome to TaxFlow Africa. These Terms &amp; Conditions
                  (&ldquo;Terms&rdquo;) govern your access to and use of our
                  website, services, and any related tools (collectively, the
                  &ldquo;Service&rdquo;) provided by Xeco Developers
                  (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;)
                  under the Ushuru Mashinani initiative.
                </p>
                <p>
                  By accessing or using the Service, you agree to be bound by
                  these Terms. If you do not agree, please do not use the
                  Service.
                </p>
              </div>

              {/* 1. The Service */}
              <div id="service" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  1. The Service
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    TaxFlow Africa provides digital assistance for Kenyan
                    taxpayers to access KRA services, including but not limited
                    to retrieving KRA PINs, filing tax returns, and applying for
                    Tax Compliance Certificates. Certain services are offered
                    free of charge; others require payment.
                  </p>
                  <p>
                    We are an independent service provider. We are not the Kenya
                    Revenue Authority (KRA), and we do not represent KRA in any
                    official capacity. All tax filings and submissions are
                    ultimately subject to KRA&apos;s review and approval.
                  </p>
                </div>
              </div>

              {/* 2. Eligibility */}
              <div id="eligibility" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  2. Eligibility
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  To use the Service, you must:
                </p>
                <ul className="mt-3 space-y-2">
                  {[
                    "Be at least 18 years of age.",
                    "Be a Kenyan citizen, resident, or a person with a legitimate tax obligation in Kenya.",
                    "Provide accurate and truthful information, including your valid National ID or Passport Number.",
                    "Use the Service only for lawful, personal, or legitimate business purposes.",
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

              {/* 3. Your Responsibilities & Consent */}
              <div id="responsibilities" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  3. Your responsibilities &amp; data consent
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  When using the Service, you agree to:
                </p>
                <ul className="mt-3 space-y-2">
                  {[
                    "Provide only your own personal information, or information you are legally authorized to submit on behalf of another person.",
                    "Not use the Service for fraud, identity theft, or any unlawful activity.",
                    "Not attempt to interfere with, reverse engineer, or disrupt the Service.",
                    "Not resell, sublicense, or commercially exploit the Service without our prior written consent.",
                    "Keep any account credentials (if applicable) confidential and secure.",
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
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <span className="font-semibold text-[#102943]">
                    Data Consent:
                  </span>{" "}
                  By checking the consent box on our service forms (e.g., when
                  finding a KRA PIN), you explicitly authorize TaxFlow Africa
                  (Xeco Developers) to submit the provided information to the
                  Kenya Revenue Authority (KRA) and other necessary third
                  parties to facilitate the requested service.
                </p>
              </div>

              {/* 4. Accuracy of Information */}
              <div id="accuracy" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  4. Accuracy of information
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    You are solely responsible for the accuracy of the
                    information you provide through the Service. We are not
                    liable for any consequences — including failed submissions,
                    rejected filings, or penalties — that arise from incorrect
                    or incomplete information you have supplied.
                  </p>
                  <p>
                    Where the Service displays information retrieved from KRA or
                    other third parties, that information is provided &ldquo;as
                    is&rdquo; and may be subject to delays, errors, or
                    availability limitations outside our control.
                  </p>
                </div>
              </div>

              {/* 5. Payments and Refunds */}
              <div id="payment" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  5. Payments and refunds
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  Paid services are billed in Kenyan Shillings (KES) through our
                  integrated M-Pesa payment gateway. By completing a payment,
                  you confirm that:
                </p>
                <ul className="mt-3 space-y-2">
                  {[
                    "You are the authorized holder of the M-Pesa number used for the transaction, or have permission to use it.",
                    "The payment amount is correct as shown at the time of checkout.",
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
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <span className="font-semibold text-[#102943]">
                    Refund policy:
                  </span>{" "}
                  Because our services involve digital processing and
                  third-party fees, payments are generally non-refundable once
                  a request has been submitted. If a service fails due to a
                  fault on our side, or if an M-Pesa payment is successfully
                  deducted but the request fails to initiate due to a network
                  error, we will re-attempt the service or, where re-attempt is
                  not possible, issue a refund at our discretion.
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  Refund requests should be sent to{" "}
                  <a
                    href="mailto:support@taxflow.africa"
                    className="font-medium text-[#2864F0] hover:underline"
                  >
                    support@taxflow.africa
                  </a>{" "}
                  within 14 days of the transaction.
                </p>
              </div>

              {/* 6. Intellectual Property */}
              <div id="ip" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  6. Intellectual property
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    All content, trademarks, logos, software, and design elements
                    that make up the Service are the property of Xeco Developers
                    or its licensors and are protected under applicable Kenyan
                    and international intellectual property law.
                  </p>
                  <p>
                    You may not copy, modify, distribute, or create derivative
                    works from any part of the Service without our prior written
                    permission.
                  </p>
                </div>
              </div>

              {/* 7. Third-Party Services & Data Protection */}
              <div id="thirdparty" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  7. Third-party services &amp; data protection
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    The Service relies on integrations with third-party
                    platforms, including the Kenya Revenue Authority (KRA),
                    Safaricom M-Pesa, and identity verification providers. Your
                    use of those integrations is also subject to the terms and
                    policies of those third parties.
                  </p>
                  <p>
                    We process your personal data in accordance with the{" "}
                    <span className="font-semibold text-[#102943]">
                      Kenya Data Protection Act, 2019
                    </span>
                    . By using the Service, you consent to the collection, use,
                    and processing of your data as necessary to provide the
                    Service (e.g., verifying your identity with KRA or
                    processing payments via M-Pesa). For more details on how we
                    handle your information, please refer to our{" "}
                    <Link
                      href="/privacy"
                      className="font-medium text-[#2864F0] hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                  <p>
                    We are not responsible for the availability, accuracy, or
                    actions of any third-party service.
                  </p>
                </div>
              </div>

              {/* 8. Limitation of Liability */}
              <div id="liability" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  8. Limitation of liability
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    The Service is provided on an &ldquo;as is&rdquo; and
                    &ldquo;as available&rdquo; basis. To the maximum extent
                    permitted by Kenyan law, we disclaim all warranties, express
                    or implied, including warranties of merchantability, fitness
                    for a particular purpose, and non-infringement.
                  </p>
                  <p>We are not liable for:</p>
                  <ul className="space-y-2">
                    {[
                      "Any indirect, incidental, or consequential damages arising from your use of the Service.",
                      "Any interruption, delay, or unavailability of KRA systems, M-Pesa, or other third-party platforms.",
                      "Loss of data, revenue, or opportunity arising from use of the Service.",
                      "Any penalties, interest, or liability imposed by KRA arising from incorrect information supplied by you.",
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
                  <p>
                    Where liability cannot be excluded, our total aggregate
                    liability shall not exceed the amount you paid us for the
                    specific service in question.
                  </p>
                </div>
              </div>

              {/* 9. Termination */}
              <div id="termination" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  9. Termination
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    We may suspend or terminate your access to the Service at
                    any time, without notice, if we reasonably believe you have
                    violated these Terms, engaged in fraudulent or unlawful
                    activity, or pose a risk to the Service or other users.
                  </p>
                  <p>You may stop using the Service at any time.</p>
                </div>
              </div>

              {/* 10. Changes to These Terms */}
              <div id="changes" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  10. Changes to these Terms
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                  <p>
                    We may update these Terms from time to time to reflect
                    changes in our services, legal requirements, or business
                    practices. When we make material changes, we will update the
                    &ldquo;Last updated&rdquo; date at the top of this page.
                  </p>
                  <p>
                    Your continued use of the Service after changes are posted
                    constitutes your acceptance of the revised Terms.
                  </p>
                </div>
              </div>

              {/* 11. Governing Law */}
              <div id="law" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  11. Governing law
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  These Terms are governed by and construed in accordance with
                  the laws of the Republic of Kenya. Any dispute arising from or
                  relating to these Terms or the Service shall be subject to the
                  exclusive jurisdiction of the courts of Kenya.
                </p>
              </div>

              {/* 12. Contact */}
              <div id="contact" className="mt-10 scroll-mt-24 border-t border-slate-100 pt-8">
                <h2 className="text-xl font-semibold tracking-tight text-[#102943] sm:text-2xl">
                  12. Contact
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                  For questions about these Terms, or to raise a concern,
                  contact us at:
                </p>
                <div className="mt-4 space-y-2 text-sm leading-7 text-slate-600 sm:text-base">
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
                  By using TaxFlow Africa, you acknowledge that you have read,
                  understood, and agree to be bound by these Terms &amp;
                  Conditions. If you have any questions, please contact us
                  before using the Service.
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
                    { id: "service", label: "1. The Service" },
                    { id: "eligibility", label: "2. Eligibility" },
                    { id: "responsibilities", label: "3. Responsibilities & consent" },
                    { id: "accuracy", label: "4. Accuracy of information" },
                    { id: "payment", label: "5. Payments and refunds" },
                    { id: "ip", label: "6. Intellectual property" },
                    { id: "thirdparty", label: "7. Third-party services" },
                    { id: "liability", label: "8. Limitation of liability" },
                    { id: "termination", label: "9. Termination" },
                    { id: "changes", label: "10. Changes to Terms" },
                    { id: "law", label: "11. Governing law" },
                    { id: "contact", label: "12. Contact" },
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