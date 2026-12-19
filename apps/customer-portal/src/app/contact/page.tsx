
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Headset,
  CreditCard,
  ShieldCheck,
  MessageCircle,
  Ticket,
  MapPin,
} from "lucide-react";

const contacts = [
  {
    icon: Mail,
    title: "General Enquiries",
    email: "support@taxflow.co.ke",
    description:
      "For general questions about TaxFlow, our services, partnerships, pricing and other business enquiries.",
  },
  {
    icon: Headset,
    title: "Technical Support",
    email: "support@taxflow.co.ke",
    description:
      "Help with your account, KRA PIN services, certificate requests, technical issues and using the platform.",
  },
  {
    icon: CreditCard,
    title: "Billing & Payments",
    email: "billing@taxflow.co.ke",
    description:
      "For payment confirmations, transaction enquiries, token balances, invoices and billing concerns.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy & Data Protection",
    email: "privacy@taxflow.co.ke",
    description:
      "For privacy enquiries, personal data requests and concerns about how information is handled.",
  },
];

const categories = [
  "Account & Login",
  "KRA PIN Services",
  "Certificate Requests",
  "Technical Support",
  "Billing & Payments",
  "Privacy & Data Protection",
  "General Enquiry",
  "Other",
];

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

const eyebrow =
  "text-xs font-bold uppercase tracking-[0.15em] text-[#2864F0]";

const body = "text-sm leading-7 text-slate-600";

function ContactCard({
  icon: Icon,
  title,
  email,
  description,
}: {
  icon: typeof Mail;
  title: string;
  email: string;
  description: string;
}) {
  return (
    <article className="border-t border-slate-200 pt-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#2864F0]">
        <Icon size={21} strokeWidth={1.8} />
      </div>

      <h3 className="mt-5 text-base font-bold text-[#102943]">
        {title}
      </h3>

      <p className="mt-3 min-h-[84px] text-sm leading-6 text-slate-600">
        {description}
      </p>

      <a
        href={`mailto:${email}?subject=${encodeURIComponent(title)}`}
        className="mt-4 inline-flex items-center gap-2 break-all text-sm font-semibold text-[#2864F0] transition hover:text-blue-800"
      >
        {email}
        <ArrowUpRight size={15} />
      </a>
    </article>
  );
}

function SupportForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "",
    reference: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body = `
SUPPORT REQUEST

Name: ${form.name}
Email: ${form.email}
Category: ${form.category}
Transaction / Request ID: ${form.reference || "Not provided"}

Subject: ${form.subject}

Message:
${form.message}
`;

    const mailto = `mailto:support@taxflow.co.ke?subject=${encodeURIComponent(
      `[TaxFlow Support] ${form.subject}`
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    setSubmitted(true);
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#102943] outline-none transition placeholder:text-slate-400 focus:border-[#2864F0] focus:ring-2 focus:ring-blue-100";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#102943]";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_35px_-20px_rgba(16,41,67,0.2)] sm:p-8">
      <div className="border-b border-slate-100 pb-6">
        <h3 className="text-xl font-bold text-[#102943]">
          Send us a message
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Complete the form below and tell us how we can assist you.
        </p>
      </div>

      {submitted && (
        <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
          Your email application should open with your message prepared.
          Please send the email to complete your enquiry.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>
              Full name *
            </label>
            <input
              id="name"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Your full name"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email address *
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="category" className={labelClass}>
            Enquiry type *
          </label>
          <select
            id="category"
            required
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
            className={inputClass}
          >
            <option value="">Select an enquiry type</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reference" className={labelClass}>
            Transaction or request ID{" "}
            <span className="font-normal text-slate-400">
              (Optional)
            </span>
          </label>
          <input
            id="reference"
            value={form.reference}
            onChange={(e) =>
              setForm({ ...form, reference: e.target.value })
            }
            placeholder="Enter your reference ID if available"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="subject" className={labelClass}>
            Subject *
          </label>
          <input
            id="subject"
            required
            value={form.subject}
            onChange={(e) =>
              setForm({ ...form, subject: e.target.value })
            }
            placeholder="Briefly describe your enquiry"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Your message *
          </label>
          <textarea
            id="message"
            required
            rows={5}
            value={form.message}
            onChange={(e) =>
              setForm({ ...form, message: e.target.value })
            }
            placeholder="Tell us how we can help..."
            className={`${inputClass} resize-y`}
          />
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2864F0] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2864F0] focus-visible:ring-offset-2"
        >
          Submit enquiry
          <ArrowRight size={16} />
        </button>

        <p className="text-xs leading-5 text-slate-400">
          Please do not include passwords, OTPs, M-Pesa PINs or other
          confidential authentication details.
        </p>
      </form>
    </div>
  );
}

export default function ContactPage() {
  return (
    <main className="bg-white text-[#102943]">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-[#FAFBFD]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#2864F0]/[0.06] blur-3xl"
        />

        <div className={`${container} relative py-14 lg:py-20`}>
          <div className="max-w-3xl">
            <p className={eyebrow}>Contact Us</p>

            <h1 className="mt-4 text-4xl font-bold leading-[1.1] tracking-tight text-[#102943] sm:text-5xl lg:text-[58px]">
              We're here to{" "}
              <span className="text-[#2864F0]">help.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              Have a question, need assistance or want to learn more
              about TaxFlow? Get in touch with our team. We'll be glad
              to hear from you.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT CHANNELS */}
      <section id="contact-options" className="py-12 sm:py-16">
        <div className={container}>
          <div className="mb-10 max-w-2xl">
            <p className={eyebrow}>Get in Touch</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102943]">
              Contact the right team.
            </h2>
            <p className={`mt-3 ${body}`}>
              Choose the contact that best matches your enquiry so
              we can direct it appropriately.
            </p>
          </div>

          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {contacts.map((contact) => (
              <ContactCard key={contact.title} {...contact} />
            ))}
          </div>
        </div>
      </section>

      {/* WHATSAPP */}
      <section className="pb-12 sm:pb-16">
        <div className={container}>
          <div className="relative overflow-hidden rounded-2xl bg-[#0B2540] p-7 sm:p-10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#2864F0]/20 blur-3xl"
            />

            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-3 text-[#20CF72]">
                  <MessageCircle size={21} />
                  <p className="text-xs font-bold uppercase tracking-[0.14em]">
                    WhatsApp & Instant Feedback
                  </p>
                </div>

                <h2 className="mt-5 text-2xl font-bold text-white sm:text-3xl">
                  Prefer to speak with us directly?
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Reach our team on WhatsApp for assistance, questions
                  or feedback about TaxFlow.
                </p>

                <p className="mt-5 text-2xl font-bold tracking-tight text-white">
                  +254 184 790476
                </p>
              </div>

              <a
                href="https://wa.me/254184790476"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#20CF72] px-6 py-3.5 text-sm font-bold text-[#0B2540] transition hover:bg-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2540]"
              >
                <MessageCircle size={18} />
                Chat on WhatsApp
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SUPPORT TICKET */}
      <section
        id="support-ticket"
        className="scroll-mt-20 border-t border-slate-100 bg-[#FAFBFD] py-14 sm:py-20"
      >
        <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className={eyebrow}>Customer Support</p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#102943] sm:text-4xl">
              How can we assist you?
            </h2>

            <p className={`mt-5 ${body}`}>
              If you need help with a TaxFlow service or have
              encountered a problem, send us a message with the
              relevant details.
            </p>

            <p className={`mt-4 ${body}`}>
              For payment or service-related enquiries, including
              your transaction or request reference will help us
              identify the issue.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#2864F0]">
                  <Ticket size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102943]">
                    Support enquiries
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Provide clear details so our team can understand
                    your request.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#2864F0]">
                  <ShieldCheck size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102943]">
                    Information security
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Never share passwords, OTPs or payment PINs
                    through support messages.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <p className="text-sm font-semibold text-[#102943]">
                Prefer email?
              </p>
              <a
                href="mailto:support@taxflow.co.ke"
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#2864F0] hover:underline"
              >
                support@taxflow.co.ke
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <SupportForm />
        </div>
      </section>

      {/* FINAL CONTACT CTA */}
      <section className="py-12 sm:py-16">
        <div className={`${container} text-center`}>
          <p className={eyebrow}>We're Listening</p>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#102943] sm:text-3xl">
            We would love to hear from you.
          </h2>

          <p className={`mx-auto mt-3 max-w-xl ${body}`}>
            Your questions and feedback help us continue improving
            the TaxFlow experience.
          </p>

          <a
            href="mailto:support@taxflow.co.ke"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#0B2540] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173B60]"
          >
            Email our team
            <ArrowRight size={16} />
          </a>
        </div>
      </section>

      {/* PROFESSIONAL FOOTER */}
      <footer className="bg-[#0B2540] text-white">
        <div className={`${container} py-12 lg:py-14`}>
          <div className="grid gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] lg:gap-12">

            {/* BRAND */}
            <div>
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2864F0] text-lg font-bold text-white">
                  T
                </span>
                <span className="text-xl font-bold tracking-tight text-white">
                  TaxFlow
                </span>
              </Link>

              <p className="mt-5 max-w-xs text-sm leading-7 text-slate-300">
                Simplifying tax-related processes through technology,
                automation and accessible digital services.
              </p>

              <a
                href="https://xecodevelopers.co.ke"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-300 transition hover:text-white"
              >
                Developed by Xeco Developers
                <ArrowUpRight size={14} />
              </a>
            </div>

            {/* QUICK LINKS */}
            <div>
              <h3 className="text-sm font-bold text-white">
                Quick Links
              </h3>

              <ul className="mt-5 space-y-3 text-sm text-slate-300">
                <li>
                  <Link href="/" className="transition hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="transition hover:text-white">
                    About TaxFlow
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="transition hover:text-white">
                    Our Services
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition hover:text-white">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* SUPPORT */}
            <div>
              <h3 className="text-sm font-bold text-white">
                Support
              </h3>

              <ul className="mt-5 space-y-3 text-sm text-slate-300">
                <li>
                  <a href="mailto:support@taxflow.co.ke" className="transition hover:text-white">
                    General Support
                  </a>
                </li>
                <li>
                  <a href="mailto:billing@taxflow.co.ke" className="transition hover:text-white">
                    Billing Enquiries
                  </a>
                </li>
                <li>
                  <a href="mailto:privacy@taxflow.co.ke" className="transition hover:text-white">
                    Privacy & Data
                  </a>
                </li>
                <li>
                  <a href="https://wa.me/254184790476" target="_blank" rel="noopener noreferrer" className="transition hover:text-white">
                    WhatsApp Support
                  </a>
                </li>
              </ul>
            </div>

            {/* CONTACT */}
            <div>
              <h3 className="text-sm font-bold text-white">
                Get in Touch
              </h3>

              <div className="mt-5 space-y-4 text-sm text-slate-300">
                <a
                  href="mailto:support@taxflow.co.ke"
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <Mail size={17} className="mt-0.5 shrink-0 text-blue-300" />
                  support@taxflow.co.ke
                </a>

                <a
                  href="mailto:billing@taxflow.co.ke"
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <CreditCard size={17} className="mt-0.5 shrink-0 text-blue-300" />
                  billing@taxflow.co.ke
                </a>

                <a
                  href="https://wa.me/254184790476"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition hover:text-white"
                >
                  <MessageCircle size={17} className="mt-0.5 shrink-0 text-[#20CF72]" />
                  +254 184 790476
                </a>

                <div className="flex items-start gap-3">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-blue-300" />
                  Kenya
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER BOTTOM */}
          <div className="flex flex-col gap-5 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-6 text-slate-400">
              © {new Date().getFullYear()} TaxFlow. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-400">
              <Link href="/privacy" className="transition hover:text-white">
                Privacy Policy
              </Link>

              <Link href="/terms" className="transition hover:text-white">
                Terms of Service
              </Link>

              <Link href="/contact" className="transition hover:text-white">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}