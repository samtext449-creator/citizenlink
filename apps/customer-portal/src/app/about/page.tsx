import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  Code2,
  Globe2,
  Layers3,
  Network,
  ShieldCheck,
  Workflow,
  Lightbulb,
  LockKeyhole,
  Target,
  Plug,
  X,
  Mail,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | TaxFlow",
  description:
    "TaxFlow is an independent Kenyan technology company developing software and digital solutions for individuals, businesses and corporate organizations within the tax ecosystem.",
  openGraph: {
    title: "About TaxFlow",
    description:
      "Independent Kenyan technology company building software, automation and AI for the tax ecosystem.",
    type: "website",
  },
};

const capabilities = [
  {
    icon: Code2,
    title: "Software Development",
    description:
      "Digital platforms and applications that address practical challenges and improve access to tax-related services.",
  },
  {
    icon: Workflow,
    title: "Process Automation",
    description:
      "Automated workflows that cut repetitive work, simplify processes and improve operational efficiency.",
  },
  {
    icon: BrainCircuit,
    title: "Artificial Intelligence",
    description:
      "Intelligent assistants and AI tools that make information easier to find and digital experiences easier to use.",
  },
  {
    icon: Network,
    title: "API & Systems Integration",
    description:
      "Connections to existing digital systems through available and authorized APIs for efficient information exchange.",
  },
  {
    icon: Layers3,
    title: "Digital Infrastructure",
    description:
      "The technical foundations needed to run reliable, scalable and secure digital applications and services.",
  },
  {
    icon: Lightbulb,
    title: "Research & Innovation",
    description:
      "Ongoing research into emerging technologies and new approaches to challenges in tax and digital services.",
  },
];

const principles = [
  {
    icon: ShieldCheck,
    title: "Reliability",
    description:
      "Systems that perform consistently and deliver dependable digital services.",
  },
  {
    icon: LockKeyhole,
    title: "Security & Privacy",
    description:
      "Information security, responsible data handling and privacy considered throughout product development.",
  },
  {
    icon: Target,
    title: "Purposeful Innovation",
    description:
      "Technology that solves actual problems and provides practical value.",
  },
  {
    icon: Network,
    title: "Interoperability",
    description:
      "Solutions that connect and work with existing digital platforms and infrastructure.",
  },
];

const weDo = [
  "Build software, platforms and automation",
  "Integrate through available, authorized APIs",
  "Design with security and privacy in mind",
  "Complement existing tax infrastructure",
];

const weDoNot = [
  "Replace iTax or other KRA systems",
  "Act as tax agents or represent taxpayers before KRA",
  "Make statutory tax decisions",
  "Hold any government or tax administration authority",
];

const faqs = [
  {
    q: "Is TaxFlow part of KRA?",
    a: "No. TaxFlow is an independent Kenyan technology company. We are not the Kenya Revenue Authority, and we are not owned or operated by KRA.",
  },
  {
    q: "Does TaxFlow replace iTax?",
    a: "No. We build complementary technology that integrates with existing systems through available and authorized interfaces, including KRA APIs where applicable.",
  },
  {
    q: "Can TaxFlow represent me before KRA?",
    a: "No. We are a technology provider, not a tax agency, consultancy or representation firm. Official tax administration and statutory decisions remain with KRA.",
  },
  {
    q: "Who builds TaxFlow?",
    a: "TaxFlow is developed by Xeco Developers, a Kenyan software development company that provides the engineering and product foundation behind it.",
  },
];

const eyebrow =
  "text-xs font-bold uppercase tracking-[0.15em] text-[#2864F0]";
const h2 =
  "mt-4 text-3xl font-bold leading-tight tracking-tight text-[#102943] sm:text-4xl";
const body = "text-sm leading-7 text-slate-600";
const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

export default function AboutPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "TaxFlow",
    description:
      "Independent Kenyan technology company building software and digital solutions for the tax ecosystem.",
    areaServed: "KE",
    parentOrganization: {
      "@type": "Organization",
      name: "Xeco Developers",
      url: "https://xecodevelopers.co.ke",
    },
  };

  return (
    <main className="bg-white text-[#102943]">
      <Navbar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([orgSchema, faqSchema]),
        }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-[#FAFBFD]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#2864F0]/[0.06] blur-3xl"
        />
        <div className={`${container} relative py-10 lg:py-16`}>
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.1] tracking-tight text-[#102943] sm:text-5xl lg:text-[58px]">
                Innovating the tax ecosystem through{" "}
                <span className="text-[#2864F0]">technology.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
                TaxFlow develops software, digital platforms and intelligent
                systems that improve how individuals, businesses and
                organizations interact with the tax ecosystem.
              </p>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
                We build technology that complements existing tax
                infrastructure, connects with available digital systems and
                makes tax-related processes more accessible and efficient.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#who-we-are"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B2540] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173B60] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2864F0] focus-visible:ring-offset-2"
                >
                  Discover TaxFlow
                  <ArrowRight size={16} />
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#2864F0] hover:text-blue-800 focus:outline-none focus-visible:underline"
                >
                  Contact us
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-20px_rgba(16,41,67,0.18)] sm:p-7">
              <p className="text-xs font-bold uppercase tracking-[0.13em] text-slate-400">
                Our technology focus
              </p>
              <h2 className="mt-3 text-xl font-bold text-[#102943]">
                Connecting technology with real-world tax needs.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                We develop solutions around the existing tax ecosystem,
                making digital processes easier to access and use.
              </p>

              <ul className="mt-6 space-y-4 border-t border-slate-100 pt-5">
                {[
                  { icon: Code2, t: "Software and digital platforms" },
                  { icon: BrainCircuit, t: "Automation and artificial intelligence" },
                  { icon: Plug, t: "Existing system integrations" },
                  { icon: Layers3, t: "Digital infrastructure and innovation" },
                ].map(({ icon: Icon, t }) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#2864F0]">
                      <Icon size={16} />
                    </span>
                    <span className="text-sm font-medium text-[#102943]">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section id="who-we-are" className="scroll-mt-20 py-10 sm:py-14">
        <div className={`${container} grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className={eyebrow}>Who We Are</p>
            <h2 className={h2}>
              An independent technology company focused on the tax ecosystem.
            </h2>
          </div>

          <div className={`space-y-4 ${body}`}>
            <p>
              TaxFlow is a Kenyan technology company focused on developing
              software systems, digital services and innovative technology
              solutions within the tax ecosystem.
            </p>
            <p>
              Our work is driven by the belief that technology can simplify
              processes, improve access to services and create better
              experiences for individuals and organizations.
            </p>
            <p>
              We research, design, develop and maintain digital products that
              address practical challenges in tax-related services, spanning
              software engineering, automation, artificial intelligence, API
              integration and digital infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* OUR ROLE */}
      <section className="bg-[#FAFBFD] py-10 sm:py-14">
        <div className={`${container} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <p className={eyebrow}>Our Role</p>
            <h2 className={h2}>
              We build technology. We do not act as tax agents.
            </h2>
            <p className={`mt-4 ${body}`}>
              TaxFlow is a technology provider, not a tax agency, tax
              consultancy or tax representation firm. Our role is to develop
              and provide digital tools that help users interact with
              tax-related systems and services.
            </p>
            <p className={`mt-3 ${body}`}>
              We do not represent taxpayers before KRA, provide professional
              tax representation or make statutory tax decisions on behalf of
              the authority.
            </p>

            <div className="mt-6 flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2864F0]">
                <ShieldCheck size={19} />
              </span>
              <div>
                <p className="text-sm font-bold text-[#102943]">
                  What remains with KRA
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Official tax administration, statutory decisions and the
                  authority&apos;s taxpayer systems.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-white p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#102943]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check size={16} />
                </span>
                What we do
              </h3>
              <ul className="mt-4 space-y-3">
                {weDo.map((t) => (
                  <li key={t} className="flex gap-2.5 text-sm leading-6 text-slate-600">
                    <Check size={16} className="mt-1 shrink-0 text-emerald-600" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#102943]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <X size={16} />
                </span>
                What we don&apos;t do
              </h3>
              <ul className="mt-4 space-y-3">
                {weDoNot.map((t) => (
                  <li key={t} className="flex gap-2.5 text-sm leading-6 text-slate-600">
                    <X size={16} className="mt-1 shrink-0 text-slate-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section id="our-work" className="scroll-mt-20 py-10 sm:py-14">
        <div className={container}>
          <div className="mb-8 max-w-2xl">
            <p className={eyebrow}>Our Capabilities</p>
            <h2 className={h2}>What we do.</h2>
            <p className={`mt-3 ${body}`}>
              Our technology development focuses on the following areas.
            </p>
          </div>

          <div className="grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="bg-white p-7 transition-colors hover:bg-[#FAFBFD]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#2864F0]">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#102943]">
                    {item.title}
                  </h3>
                  <p className={`mt-2 ${body}`}>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="bg-[#F5F7FA] py-10 sm:py-14">
        <div className={container}>
          <div className="mb-8">
            <p className={eyebrow}>Our Direction</p>
            <h2 className={h2}>Our mission and vision.</h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                icon: Target,
                title: "Our Mission",
                text: "To transform the tax ecosystem through innovative technology by developing reliable software systems, intelligent solutions and accessible digital platforms that simplify processes and improve efficiency.",
              },
              {
                icon: Globe2,
                title: "Our Vision",
                text: "To become a leading African tax technology innovator, building interconnected digital solutions that contribute to a more accessible, efficient and technologically advanced tax ecosystem.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-[#2864F0]">
                  <Icon size={22} />
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#102943]">
                  {title}
                </h3>
                <p className={`mt-3 ${body}`}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="py-10 sm:py-14">
        <div className={container}>
          <div className="mb-8 max-w-2xl">
            <p className={eyebrow}>Our Principles</p>
            <h2 className={h2}>What matters in the technology we build.</h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 p-6 transition-colors hover:border-blue-200"
                >
                  <Icon size={24} className="text-[#2864F0]" />
                  <h3 className="mt-4 font-bold text-[#102943]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10 sm:py-14">
        <div className={`${container} grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
          <div>
            <p className={eyebrow}>Good to Know</p>
            <h2 className={h2}>Frequently asked questions.</h2>
            <p className={`mt-3 ${body}`}>
              Clear answers about who we are and how we relate to KRA.
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5 sm:p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#102943] focus:outline-none focus-visible:text-[#2864F0] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EEF3FF] text-[#2864F0] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className={`mt-3 ${body}`}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* DEVELOPER */}
      <section className="pb-10 sm:pb-14">
        <div className={container}>
          <div className="flex flex-col justify-between gap-7 rounded-2xl border border-slate-200 bg-[#FAFBFD] p-7 sm:p-9 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <p className={eyebrow}>Developed By</p>
              <h2 className="mt-4 text-2xl font-bold text-[#102943] sm:text-3xl">
                Xeco Developers
              </h2>
              <p className={`mt-4 ${body}`}>
                TaxFlow is a technology product developed by Xeco Developers,
                a Kenyan software development company focused on building
                digital products, software systems and innovative technology
                solutions.
              </p>
              <p className={`mt-3 ${body}`}>
                Xeco Developers provides the software engineering, product
                development and technical foundation behind TaxFlow.
              </p>
              <a
                href="https://xecodevelopers.co.ke"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#2864F0] hover:text-blue-800 focus:outline-none focus-visible:underline"
              >
                Learn about Xeco Developers
                <ArrowUpRight size={16} />
              </a>
            </div>

            <div
              aria-hidden
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-[#0B2540] text-white"
            >
              <div className="text-center">
                <Code2 size={27} className="mx-auto text-blue-400" />
                <p className="mt-2 text-sm font-black tracking-wide">XECO</p>
                <p className="text-[8px] font-semibold tracking-[0.16em] text-blue-300">
                  DEVELOPERS
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#0B2540] py-12 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-[#2864F0]/20 blur-3xl"
        />
        <div className="relative mx-auto max-w-4xl px-6 text-center sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-300">
            Moving Forward
          </p>
          <h2 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-4xl">
            Building better technology for the tax ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300">
            We believe the future of the tax ecosystem will be shaped by
            innovation, connected systems and accessible digital services.
            TaxFlow is committed to contributing to that future through
            technology.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2864F0] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2540]"
            >
              <Mail size={16} />
              Contact TaxFlow
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Explore TaxFlow
              <ArrowRight size={16} />
            </Link>
          </div>

          <p className="mt-8 text-xs text-slate-400">
            TaxFlow: Innovating the Tax Ecosystem Through Technology.
          </p>
        </div>
      </section>
    </main>
  );
}