"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useMemo, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

type FAQ = {
  question: string;
  answer: string;
  category: string;
  tags?: string[];
};

const categories = [
  "All",
  "Getting started",
  "KRA PIN",
  "Nil returns",
  "Turnover tax",
  "eTIMS",
  "VAT",
  "Account & billing",
  "Data & security",
];

const faqs: FAQ[] = [
  // Getting started
  {
    question: "What is Taxflow?",
    answer:
      "Taxflow is a Kenyan tax automation platform at taxflow.co.ke. It gives you free KRA tools (PIN lookup, PIN verification, obligation checks, invoice verification) and automates filing for turnover tax and nil returns. You can also connect your sales system or upload sales data so returns are prepared automatically.",
    category: "Getting started",
    tags: ["what is Taxflow", "about Taxflow"],
  },
  {
    question: "Do I need an account to use the free tools?",
    answer:
      "No. Free tools like Find my KRA PIN, Verify a KRA PIN, My tax obligations, Tax exemption status, and eTIMS invoice verification can be used without an account. You only need an account if you want to save results, link PINs, or automate filings.",
    category: "Getting started",
  },
  {
    question: "How do I get started with automation?",
    answer:
      "Create an account at taxflow.co.ke, link your KRA PIN with consent, then connect your sales system or upload a sales file. Taxflow validates the records, calculates the tax, files the return with KRA, and delivers your PRN by WhatsApp and email.",
    category: "Getting started",
  },

  // KRA PIN
  {
    question: "How can I find my KRA PIN online?",
    answer:
      "You can retrieve your KRA PIN using your national ID or passport number. Use the free Find my KRA PIN tool on Taxflow (taxflow.co.ke), or recover it through the KRA iTax portal at itax.kra.go.ke. Only run a lookup with your own ID, or with the owner's explicit permission.",
    category: "KRA PIN",
    tags: ["find KRA PIN", "lost KRA PIN"],
  },
  {
    question: "How do I verify that a KRA PIN is active?",
    answer:
      "Use the Verify a KRA PIN tool. It checks that the PIN is registered, valid, and active, and returns the taxpayer name. Use it before hiring a supplier, signing a contract, or paying an invoice.",
    category: "KRA PIN",
  },
  {
    question: "How do I download my KRA PIN certificate?",
    answer:
      "Use the Get a PIN certificate tool on Taxflow, enter your KRA PIN, and request the certificate. You can download the PDF for banks, tenders, employment, or business registration.",
    category: "KRA PIN",
  },
  {
    question: "Can I register a KRA PIN on Taxflow?",
    answer:
      "PIN registration is done on the KRA iTax portal. Taxflow helps you after registration: verify the PIN, check obligations, download a certificate, and link the PIN for automation.",
    category: "KRA PIN",
  },

  // Nil returns
  {
    question: "What is a nil return?",
    answer:
      "A nil return declares that you had no taxable income for the year. If you hold a KRA PIN with an active income tax obligation and earned no income, you still need to file a nil return for the period.",
    category: "Nil returns",
  },
  {
    question: "When is the nil return deadline?",
    answer:
      "Nil returns for the 2026 tax year are due by 30 April 2027. Filing late can attract penalties and affect your compliance status.",
    category: "Nil returns",
    tags: ["nil return deadline", "30 April 2027"],
  },
  {
    question: "Who qualifies to file a nil return?",
    answer:
      "You qualify if your KRA PIN is active, the income tax obligation is active, and you earned no taxable income (no salary, no business income, no rental income) during the year. Taxflow checks these conditions before filing.",
    category: "Nil returns",
  },
  {
    question: "Can I manage multiple KRA PINs on one account?",
    answer:
      "Yes. Taxflow lets you link up to 5 KRA PINs to one account, each with the owner's permission. Every linked PIN records a consent confirmation, and you can unlink it at any time.",
    category: "Nil returns",
  },

  // Turnover tax
  {
    question: "What is turnover tax?",
    answer:
      "Turnover tax is a simplified tax for small businesses in Kenya. It is charged at 1.5% of gross sales and applies to resident businesses below the VAT registration threshold.",
    category: "Turnover tax",
  },
  {
    question: "When is turnover tax due?",
    answer:
      "Turnover tax returns are due by the 20th of the following month. When you file, KRA issues a Payment Registration Number (PRN), which you use to pay through M-Pesa or your bank.",
    category: "Turnover tax",
  },
  {
    question: "Does Taxflow pay the tax for me?",
    answer:
      "No. Taxflow calculates the tax, files the return, and delivers the PRN. You pay the tax to KRA using the PRN through your bank or M-Pesa.",
    category: "Turnover tax",
  },
  {
    question: "Can I upload sales from Excel?",
    answer:
      "Yes. You can upload a CSV or Excel file of sales records, or connect a POS/eTIMS system. Taxflow validates records, checks for duplicates, and prepares the return.",
    category: "Turnover tax",
  },

  // eTIMS
  {
    question: "What is eTIMS?",
    answer:
      "eTIMS stands for electronic Tax Invoice Management System. It is KRA's platform for issuing and validating electronic tax invoices. Businesses use eTIMS to issue invoices that match their tax returns.",
    category: "eTIMS",
  },
  {
    question: "How do I verify an eTIMS invoice?",
    answer:
      "Use the Verify certificates and invoices tool on Taxflow. Choose eTIMS invoice as the document type, enter the invoice number, and submit. Confirm the seller's PIN, the invoice number, and the amounts before approving payment.",
    category: "eTIMS",
  },
  {
    question: "Do I have to use eTIMS?",
    answer:
      "If you are required to use eTIMS, invoices should be issued through an approved eTIMS option (online portal, mobile app, or system integration). Check KRA's current rules and thresholds to see whether this applies to your business.",
    category: "eTIMS",
  },

  // VAT
  {
    question: "Is VAT the same as sales tax?",
    answer:
      "No. Sales tax is usually charged once at the final point of sale. VAT is charged at each stage of the supply chain, and registered businesses can deduct the VAT paid on purchases (input VAT) from the VAT collected on sales (output VAT).",
    category: "VAT",
  },
  {
    question: "Who actually pays VAT?",
    answer:
      "VAT is ultimately paid by the final consumer, because it is included in the price of goods and services. Registered businesses act as collection agents: they charge VAT on sales, claim credit for VAT on purchases, and remit the difference to KRA.",
    category: "VAT",
  },
  {
    question: "Does every business need to register for VAT?",
    answer:
      "No. VAT registration is required once taxable sales exceed the threshold set by KRA. Businesses below the threshold usually fall under turnover tax instead. Always check the current threshold on the KRA website.",
    category: "VAT",
  },
  {
    question: "What is the difference between input VAT and output VAT?",
    answer:
      "Output VAT is the VAT a business charges on sales and collects from customers. Input VAT is the VAT paid on purchases and expenses. When filing, subtract input VAT from output VAT and pay the difference to KRA.",
    category: "VAT",
  },

  // Account & billing
  {
    question: "How much does Taxflow cost?",
    answer:
      "The free KRA tools cost nothing. Paid plans cover automation such as turnover tax filing and nil returns. Check the Pricing page for current plans and prices.",
    category: "Account & billing",
  },
  {
    question: "Is my KRA tax included in the subscription?",
    answer:
      "No. Your subscription covers the software and automation. Any tax due to KRA is paid to KRA using the PRN generated for you.",
    category: "Account & billing",
  },
  {
    question: "What happens if I downgrade or cancel?",
    answer:
      "You keep access until the end of your billing period. Linked PINs above your new plan limit become read-only until you upgrade or unlink them.",
    category: "Account & billing",
  },

  // Data & security
  {
    question: "Who can see my data?",
    answer:
      "You, and the people you choose to give access, such as your accountant. Your KRA PIN is linked only with the permission of the person it belongs to.",
    category: "Data & security",
  },
  {
    question: "Do you store my KRA iTax password?",
    answer:
      "No. Taxflow never asks for your iTax password. Never share your iTax password or one-time codes with anyone, including support.",
    category: "Data & security",
    tags: ["iTax password", "KRA credentials"],
  },
  {
    question: "How long do you keep my data?",
    answer:
      "Only as long as needed to provide the service and meet legal duties. You can ask to see, correct, or delete your data, or unlink a KRA PIN at any time.",
    category: "Data & security",
  },
  {
    question: "How is my data protected?",
    answer:
      "Taxflow processes data in line with the Kenya Data Protection Act, 2019. API keys and integration credentials are stored securely and are never exposed in client code.",
    category: "Data & security",
  },
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible,.tf input:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1000px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15px;line-height:1.65}
.muted{color:#62626a}

.hero{position:relative;isolation:isolate;padding:56px 0 44px;border-bottom:1px solid #e6e6ea}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent);mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent)}
.hero h1{margin:0;max-width:820px;font-size:clamp(34px,4.6vw,54px);font-weight:500;line-height:1.1;letter-spacing:-.035em;text-wrap:balance}
.hero p{margin-top:12px;font-size:17px;color:#62626a;max-width:640px}

.toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:16px 0;border-bottom:1px solid #e6e6ea}
.filters{display:flex;flex-wrap:wrap;gap:6px}
.filter{padding:7px 12px;border:1px solid #e6e6ea;background:#fff;color:#26262e;font:inherit;font-size:13px;font-weight:500;cursor:pointer;border-radius:0;transition:background .15s,border-color .15s,color .15s}
.filter:hover{background:#f4f4f6}
.filter[aria-pressed="true"]{background:#111114;border-color:#111114;color:#fff}
.search{width:260px;max-width:100%;height:36px;padding:0 12px;border:1px solid #e6e6ea;background:#fff;color:#111114;font:inherit;font-size:13.5px;border-radius:0}
.count{padding:14px 0 0;font-size:13px;color:#62626a}

.list{margin-top:20px;border-top:1px solid #e6e6ea}
.group{padding:28px 0 0}
.group h2{margin:0 0 14px;font-size:20px;font-weight:600;letter-spacing:-.01em}
.item{border-bottom:1px solid #e6e6ea}
.item summary{cursor:pointer;font-size:16px;font-weight:600;line-height:1.4;list-style:none;display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding:18px 0}
.item summary::-webkit-details-marker{display:none}
.item summary::after{content:"+";font-size:20px;font-weight:400;color:#62626a;flex:none;line-height:1}
.item[open] summary::after{content:"−"}
.item .answer{padding:0 0 20px;font-size:15px;line-height:1.7;color:#26262e;max-width:760px}
.item .answer a{color:#5b35e8;font-weight:600;text-decoration:underline}

.empty{padding:48px 24px;border:1px solid #e6e6ea;text-align:center;color:#62626a;font-size:14px}

.help{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin:48px 0 24px;padding:24px 28px;border:1px solid #e6e6ea;background:#f7f7f9}
.help strong{font-size:16px;font-weight:600}
.help p{margin:4px 0 0;font-size:14px;color:#62626a}
.help a{font-size:14px;font-weight:600;color:#4b2fd1}
.help a:hover{text-decoration:underline}

html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .toolbar,html[data-theme="dark"] .list,html[data-theme="dark"] .item,html[data-theme="dark"] .help,html[data-theme="dark"] .empty{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .filter{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .filter:hover{background:#1a1a20}
html[data-theme="dark"] .filter[aria-pressed="true"]{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .search{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .hero p,html[data-theme="dark"] .count,html[data-theme="dark"] .item .answer,html[data-theme="dark"] .empty,html[data-theme="dark"] .help p{color:#a5a5b0}
html[data-theme="dark"] .help{background:#17171c}
html[data-theme="dark"] .help a,html[data-theme="dark"] .item .answer a{color:#b7a6ff}

@media(max-width:600px){
  .hero{padding:40px 0 28px}
  .toolbar{flex-direction:column;align-items:stretch}
  .search{width:100%}
  .help{padding:20px}
}
`;

export default function FaqPage() {
  const [active, setActive] = useState("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return faqs.filter((f) => {
      const inCat = active === "All" || f.category === active;
      const words = `${f.question} ${f.answer} ${f.category} ${(f.tags ?? []).join(" ")}`.toLowerCase();
      return inCat && words.includes(q);
    });
  }, [active, q]);

  // Group filtered FAQs by category, preserving order
  const grouped = useMemo(() => {
    const map = new Map<string, FAQ[]>();
    for (const f of filtered) {
      if (!map.has(f.category)) map.set(f.category, []);
      map.get(f.category)!.push(f);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className={`tf ${inter.className}`}>
      <title>FAQs – Taxflow | KRA PIN, nil returns, turnover tax, eTIMS & VAT</title>
      <meta
        name="description"
        content="Answers to common questions about Taxflow and KRA tax tasks: KRA PIN, nil returns, turnover tax, eTIMS, VAT, billing and data protection."
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        <section className="hero">
          <h1>Frequently asked questions.</h1>
          <p>
            Answers about Taxflow and KRA tax tasks — from finding your PIN to filing a nil
            return, automating turnover tax, or verifying an eTIMS invoice.
          </p>
        </section>

        <section className="toolbar" aria-label="Filter FAQs">
          <div className="filters" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="filter"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="search"
            placeholder="Search questions"
            aria-label="Search questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </section>

        <p className="count" aria-live="polite">
          Showing {filtered.length} of {faqs.length} questions
          {q ? ` matching “${query.trim()}”` : ""}
        </p>

        {grouped.length === 0 ? (
          <div className="empty">No questions match your search. Try another term.</div>
        ) : (
          <div className="list">
            {grouped.map(([cat, items]) => (
              <section key={cat} className="group" aria-label={cat}>
                <h2>{cat}</h2>
                {items.map((f) => (
                  <details key={f.question} className="item">
                    <summary>{f.question}</summary>
                    <div className="answer">{f.answer}</div>
                  </details>
                ))}
              </section>
            ))}
          </div>
        )}

        <div className="help">
          <div>
            <strong>Still have a question?</strong>
            <p>Reach out and our team will get back to you.</p>
          </div>
          <Link href="mailto:support@taxflow.co.ke">Contact support →</Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}