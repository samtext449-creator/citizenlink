"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import Navbar from "@/components/Navbar";

/* ------------------------------------------------------------------ */
/* DATA                                                               */
/* ------------------------------------------------------------------ */

type CategorySlug =
  | "kra-returns"
  | "tax-education"
  | "business-taxes"
  | "individual-taxes"
  | "tax-compliance";

const categories: {
  title: string;
  slug: CategorySlug;
}[] = [
  { title: "KRA Returns", slug: "kra-returns" },
  { title: "Tax Education", slug: "tax-education" },
  { title: "Business Taxes", slug: "business-taxes" },
  { title: "Individual Taxes", slug: "individual-taxes" },
  { title: "Tax Compliance", slug: "tax-compliance" },
];

const articles: {
  title: string;
  description: string;
  category: string;
  categorySlug: CategorySlug;
  date: string;
  readTime: string;
  href: string;
}[] = [
  {
    title: "KRA Nil Returns in Kenya: A Guide for Taxpayers",
    description:
      "Understand what nil returns are, when they may apply, the information you need and the general process of submitting a return through official KRA channels.",
    category: "KRA Returns",
    categorySlug: "kra-returns",
    date: "30 Nov 2026",
    readTime: "7 min read",
    href: "/blog/how-to-file-kra-nil-returns",
  },
  {
    title: "Understanding Your KRA Tax Obligations",
    description:
      "Learn what tax obligations mean, how they relate to your taxpayer profile and why understanding your registered obligations is important.",
    category: "Tax Education",
    categorySlug: "tax-education",
    date: "4 Nov 2026",
    readTime: "6 min read",
    href: "/blog/understanding-kra-tax-obligations",
  },
  {
    title: "KRA PIN Certificate: How to Access Your Certificate",
    description:
      "Discover what a KRA PIN certificate is, why it matters and how taxpayers can access their certificates through official channels.",
    category: "Tax Compliance",
    categorySlug: "tax-compliance",
    date: "3 Nov 2026",
    readTime: "5 min read",
    href: "/blog/how-to-download-kra-pin-certificate",
  },
  {
    title: "PAYE in Kenya: What Employees and Employers Should Know",
    description:
      "Explore how Pay As You Earn works, the responsibilities of employers and the role of PAYE in employment income taxation.",
    category: "Business Taxes",
    categorySlug: "business-taxes",
    date: "28 Oct 2026",
    readTime: "8 min read",
    href: "/blog/understanding-paye-in-kenya",
  },
  {
    title: "Turnover Tax in Kenya: Understanding the Basics",
    description:
      "An introduction to turnover tax, including its purpose, eligibility considerations and the compliance responsibilities of businesses.",
    category: "Business Taxes",
    categorySlug: "business-taxes",
    date: "21 Oct 2026",
    readTime: "7 min read",
    href: "/blog/turnover-tax-in-kenya",
  },
  {
    title: "Why Proper Tax Records Matter for Individuals and Businesses",
    description:
      "Understand the importance of maintaining accurate financial records and how organised documentation supports tax compliance.",
    category: "Individual Taxes",
    categorySlug: "individual-taxes",
    date: "14 Oct 2026",
    readTime: "5 min read",
    href: "/blog/importance-of-tax-records",
  },
];

/* ------------------------------------------------------------------ */
/* HELPERS                                                            */
/* ------------------------------------------------------------------ */

const container = "mx-auto max-w-7xl px-6 sm:px-10 lg:px-12";

const HEADING_LINES = [
  { text: "Understand taxation.", tone: "text-[#102943]" },
  { text: "Make informed", tone: "text-slate-400" },
  { text: "decisions for your business and life.", tone: "text-slate-400" },
];

function TypingHeading() {
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;

    const current = HEADING_LINES[lineIndex].text;

    if (charIndex < current.length) {
      const timeout = setTimeout(() => {
        setCharIndex((c) => c + 1);
      }, 45);
      return () => clearTimeout(timeout);
    }

    if (lineIndex < HEADING_LINES.length - 1) {
      const timeout = setTimeout(() => {
        setLineIndex((l) => l + 1);
        setCharIndex(0);
      }, 220);
      return () => clearTimeout(timeout);
    }

    setDone(true);
  }, [charIndex, lineIndex, done]);

  return (
    <h1
      aria-label="Understand taxation. Make informed decisions for your business and life."
      className="max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
    >
      {HEADING_LINES.map((line, i) => {
        const isCompleted = i < lineIndex || done;
        const isCurrent = i === lineIndex && !done;
        const visibleText = isCompleted
          ? line.text
          : isCurrent
          ? line.text.slice(0, charIndex)
          : "";

        return (
          <span key={line.text} className={`block ${line.tone}`}>
            {visibleText}
            {isCurrent && (
              <span
                aria-hidden
                className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.1em] animate-pulse bg-current align-middle"
              />
            )}
            {!isCompleted && !isCurrent && (
              <span aria-hidden className="invisible">
                {line.text}
              </span>
            )}
            {isCurrent && (
              <span aria-hidden className="invisible">
                {line.text.slice(charIndex)}
              </span>
            )}
          </span>
        );
      })}
    </h1>
  );
}

function ArticleCard({
  article,
}: {
  article: (typeof articles)[number];
}) {
  return (
    <article className="group flex h-full flex-col rounded-lg border border-slate-800/15 bg-white p-6 sm:p-8 transition-colors hover:border-slate-800/40">
      {/* Meta row */}
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#102943]">
          Guide
        </span>

        <span>{article.date}</span>
        <span>·</span>
        <span>{article.readTime}</span>
      </div>

      {/* Title */}
      <Link href={article.href} className="mt-5">
        <h3 className="text-xl font-semibold leading-snug tracking-tight text-[#102943] transition-colors group-hover:text-[#2864F0] sm:text-2xl">
          {article.title}
        </h3>
      </Link>

      {/* Description */}
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
        {article.description}
      </p>

      {/* Bottom link */}
      <div className="mt-8">
        <Link
          href={article.href}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#102943] transition-colors group-hover:text-[#2864F0]"
        >
          Read
          <ArrowRight
            size={15}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function BlogPage() {
  const [q, setQ] = useState("");
  const [activeSlug, setActiveSlug] = useState<CategorySlug | null>(null);

  const isFiltering = Boolean(q.trim()) || Boolean(activeSlug);

  const results = articles.filter((a) => {
    const inCategory = !activeSlug || a.categorySlug === activeSlug;
    const inSearch =
      !q.trim() ||
      `${a.title} ${a.description} ${a.category}`
        .toLowerCase()
        .includes(q.trim().toLowerCase());
    return inCategory && inSearch;
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "TaxFlow Tax Knowledge Centre",
    url: "https://taxflow.co.ke/blog",
    description:
      "Practical guides and education on taxation in Kenya from TaxFlow Africa.",
    publisher: {
      "@type": "Organization",
      name: "TaxFlow Africa",
    },
    hasPart: articles.map((a) => ({
      "@type": "Article",
      headline: a.title,
      description: a.description,
      url: `https://taxflow.co.ke${a.href}`,
    })),
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white text-[#102943]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />

        {/* HERO */}
        <section className="border-b border-slate-100 bg-[#FAFBFD]">
          <div className={`${container} py-8 sm:py-10`}>
            <TypingHeading />
          </div>
        </section>

        {/* ARTICLE GRID */}
        <section
          id="guides"
          className="scroll-mt-24 pt-6 pb-12 sm:pt-8 sm:pb-16"
        >
          <div className={container}>
            {/* Filter bar */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex max-w-md flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                <Search size={15} className="shrink-0 text-slate-400" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search guides..."
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-[#102943] placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSlug(null)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    !activeSlug
                      ? "bg-[#102943] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() =>
                      setActiveSlug(activeSlug === c.slug ? null : c.slug)
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      activeSlug === c.slug
                        ? "bg-[#102943] text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </div>

            {isFiltering && (
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm text-slate-600">
                  Showing {results.length}{" "}
                  {results.length === 1 ? "guide" : "guides"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setActiveSlug(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2864F0] hover:underline"
                >
                  <X size={13} />
                  Clear filters
                </button>
              </div>
            )}

            {results.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {results.map((article) => (
                  <ArticleCard
                    key={article.href}
                    article={article}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-[#FAFBFD] px-6 py-16 text-center">
                <h3 className="text-lg font-semibold text-[#102943]">
                  No matching articles found
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  Try another keyword or explore our available tax topics.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setActiveSlug(null);
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded bg-[#102943] px-4 py-2 text-sm font-medium text-white"
                >
                  Browse all articles
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}