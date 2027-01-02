"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

type Plan = {
  name: string;
  description: string;
  price: string;
  priceSuffix: string;
  usageNote?: string;
  cta: string;
  ctaHref: string;
  featured?: boolean;
  featuresHeading: string;
  features: string[];
};

const plans: Plan[] = [
  {
    name: "Starter",
    description: "For individuals and small businesses handling everyday KRA tasks.",
    price: "Free",
    priceSuffix: "",
    cta: "Start for free",
    ctaHref: "/signup",
    featuresHeading: "Core tools included",
    features: [
      "Free KRA PIN lookup & verification",
      "Check tax obligations & exemption status",
      "Verify TCCs and eTIMS invoices",
      "Find your assigned tax station",
      "Connect up to 2 KRA PINs",
      "WhatsApp & email notifications",
    ],
  },
  {
    name: "Automate",
    description: "For businesses automating turnover tax and nil return filings.",
    price: "KES 1,500",
    priceSuffix: "/mo",
    usageNote: "per KRA PIN + filing fees",
    cta: "Start automating",
    ctaHref: "/signup?plan=automate",
    featured: true,
    featuresHeading: "All Starter tools, plus:",
    features: [
      "Automatic turnover tax filing (1.5%)",
      "Nil returns for up to 5 KRA PINs",
      "Connect sales systems, eTIMS or Excel upload",
      "Automatic PRN delivery on WhatsApp & email",
      "Smart review & duplicate sales checks",
      "Filing receipts and audit log",
    ],
  },
  {
    name: "Practice",
    description: "For accountants and tax agents managing multiple client PINs.",
    price: "KES 6,500",
    priceSuffix: "/mo",
    usageNote: "up to 25 clients",
    cta: "Start with Practice",
    ctaHref: "/signup?plan=practice",
    featuresHeading: "All Automate features, plus:",
    features: [
      "Manage up to 25 client KRA PINs",
      "Client permissions & consent records",
      "Bulk nil return runs",
      "Multi-user workspace access",
      "Extended filing & sales history",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    description: "For organisations and groups needing dedicated onboarding and SLAs.",
    price: "Custom",
    priceSuffix: "",
    cta: "Talk to sales",
    ctaHref: "/contact",
    featuresHeading: "All Practice features, plus:",
    features: [
      "Unlimited client workspaces",
      "Dedicated technical account manager",
      "Contractual uptime & response SLAs",
      "Custom integrations for POS / ERP / eTIMS",
      "Data processing agreement & compliance review",
      "Support Slack channel",
    ],
  },
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible{outline:2px solid #71717a;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15px;line-height:1.65}
.muted{color:#62626a}

.hero{position:relative;isolation:isolate;padding:56px 0 44px;border-bottom:1px solid #e6e6ea}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent);mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent)}
.hero h1{margin:0;max-width:1050px;font-size:clamp(34px,4.8vw,58px);font-weight:500;line-height:1.08;letter-spacing:-.035em;text-wrap:balance}
.hero p{margin-top:12px;font-size:16px;color:#62626a}
.hero a.filing{color:#5b35e8;font-weight:500}
.hero a.filing:hover{text-decoration:underline}

.plans{margin-top:36px;border:1px solid #e6e6ea;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.plan{display:flex;flex-direction:column;padding:28px 24px 32px;border-right:1px solid #e6e6ea;background:#fff}
.plan:last-child{border-right:0}
.plan h2{margin:0;font-size:22px;font-weight:500;letter-spacing:-.02em;line-height:1.2}
.plan .desc{margin-top:10px;min-height:66px;font-size:14px;line-height:1.55;color:#62626a}
.price-row{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px;margin:26px 0 6px}
.price{font-size:40px;font-weight:500;letter-spacing:-.04em;line-height:1}
.price-custom{font-size:34px}
.price-suffix{font-size:14px;color:#62626a}
.usage-note{min-height:20px;margin-bottom:18px;font-size:12.5px;color:#62626a}
.plan .cta{display:grid;place-items:center;height:44px;padding:0 14px;border:1px solid #111114;background:#fff;color:#111114;font-size:14px;font-weight:500;text-align:center;transition:background .15s,color .15s,border-color .15s}
.plan .cta:hover{background:#f4f4f6}
.plan.featured .cta{background:#111114;border-color:#111114;color:#fff}
.plan.featured .cta:hover{background:#27272e}

.features-wrap{margin-top:26px;padding-top:22px;border-top:1px solid #ececef;flex:1}
.features-heading{margin:0 0 14px;font-size:14px;color:#62626a}
.features{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.features li{display:flex;align-items:flex-start;gap:10px;font-size:14px;line-height:1.45;color:#111114}
.features svg{flex:none;width:15px;height:15px;margin-top:3px;fill:none;stroke:#111114;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}

.sec{margin-top:56px;padding-top:32px;border-top:1px solid #e6e6ea}
.sec h2{margin:0 0 10px;font-size:26px;font-weight:500;letter-spacing:-.025em}
.sec p{max-width:760px;color:#62626a}
.faq{margin-top:24px;border-top:1px solid #e6e6ea}
.faq details{border-bottom:1px solid #e6e6ea;padding:16px 0}
.faq summary{cursor:pointer;font-size:15px;font-weight:600;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-size:18px;font-weight:400;color:#62626a}
.faq details[open] summary::after{content:"−"}
.faq details p{margin-top:10px;font-size:14px;color:#62626a}

.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:64px 0 24px;padding:28px 32px;border-radius:0;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 8px;font-size:26px;font-weight:500;letter-spacing:-.02em}
.cta-band p{margin:0;color:#d6d1f0;font-size:15px}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:12px 20px;border:1px solid transparent;border-radius:0;background:#fff;color:#15122b;font-size:14px;font-weight:500}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .sec,html[data-theme="dark"] .faq,html[data-theme="dark"] .faq details{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .plans{border-color:#2c2c33}
html[data-theme="dark"] .plan{background:#0f0f12;border-color:#2c2c33}
html[data-theme="dark"] .plan .cta{border-color:#f2f2f4;background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .plan .cta:hover{background:#1a1a20}
html[data-theme="dark"] .plan.featured .cta{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .plan.featured .cta:hover{background:#fff}
html[data-theme="dark"] .features-wrap{border-color:#2c2c33}
html[data-theme="dark"] .features li{color:#f2f2f4}
html[data-theme="dark"] .features svg{stroke:#f2f2f4}
html[data-theme="dark"] .muted,html[data-theme="dark"] .plan .desc,html[data-theme="dark"] .features-heading,html[data-theme="dark"] .price-suffix,html[data-theme="dark"] .usage-note,html[data-theme="dark"] .sec p,html[data-theme="dark"] .faq details p,html[data-theme="dark"] .hero p{color:#a5a5b0}
html[data-theme="dark"] .hero a.filing{color:#b7a6ff}
html[data-theme="dark"] .faq summary::after{color:#a5a5b0}

@media(max-width:1080px){
  .plans{grid-template-columns:repeat(2,minmax(0,1fr))}
  .plan:nth-child(2){border-right:0}
  .plan:nth-child(-n+2){border-bottom:1px solid #e6e6ea}
  html[data-theme="dark"] .plan:nth-child(-n+2){border-bottom-color:#2c2c33}
}
@media(max-width:680px){
  .plans{grid-template-columns:1fr}
  .plan{border-right:0;border-bottom:1px solid #e6e6ea}
  .plan:last-child{border-bottom:0}
  .plan .desc{min-height:0}
  .usage-note{min-height:0}
  html[data-theme="dark"] .plan{border-bottom-color:#2c2c33}
}
`;

export default function PricingPage() {
  return (
    <div className={`tf ${inter.className}`}>
      <title>Pricing – Taxflow</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        <section className="hero">
          <h1>Simple pricing for every KRA filing need.</h1>
          <p>
            One flat monthly price for your workspace.{" "}
            <a href="#filing-fees" className="filing">
              Filing fees
            </a>{" "}
            and KRA levies are billed separately per return.
          </p>
        </section>

        <section aria-label="Plans">
          <div className="plans">
            {plans.map((plan) => (
              <article key={plan.name} className={`plan ${plan.featured ? "featured" : ""}`}>
                <h2>{plan.name}</h2>
                <p className="desc">{plan.description}</p>

                <div className="price-row">
                  <span className={`price ${plan.price === "Custom" ? "price-custom" : ""}`}>
                    {plan.price}
                  </span>
                  {plan.priceSuffix && <span className="price-suffix">{plan.priceSuffix}</span>}
                </div>
                <div className="usage-note">{plan.usageNote ?? ""}</div>

                <Link href={plan.ctaHref} className="cta">
                  {plan.cta}
                </Link>

                <div className="features-wrap">
                  <p className="features-heading">{plan.featuresHeading}</p>
                  <ul className="features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sec" id="filing-fees">
          <h2>Filing fees and KRA levies</h2>
          <p>
            Taxflow charges a flat monthly fee for the workspace. Where a KRA filing
            incurs a government fee or a service charge per return, it is shown
            clearly before you submit. Free tools such as PIN verification and
            document checks do not incur filing fees.
          </p>
        </section>

        <section className="sec" aria-label="Frequently asked questions">
          <h2>Common questions</h2>
          <div className="faq">
            <details>
              <summary>Do I pay per KRA PIN or per workspace?</summary>
              <p>
                Both apply depending on your plan. Starter includes up to 2 KRA PINs.
                Automate is billed per KRA PIN. Practice covers up to 25 clients per
                workspace.
              </p>
            </details>
            <details>
              <summary>Are KRA taxes included in the price?</summary>
              <p>
                No. Your Taxflow subscription covers the software and automation.
                Any tax due to KRA, such as turnover tax, is paid to KRA using the
                PRN generated for you.
              </p>
            </details>
            <details>
              <summary>Can I link someone else&apos;s KRA PIN?</summary>
              <p>
                Yes, only with the PIN owner&apos;s explicit permission. Every linked
                PIN records a consent confirmation, and you can unlink it at any time.
              </p>
            </details>
            <details>
              <summary>What happens if I downgrade?</summary>
              <p>
                You keep access until the end of your billing period. Linked PINs
                above your new plan limit become read-only until you upgrade or
                unlink them.
              </p>
            </details>
          </div>
        </section>

        <div className="cta-band">
          <div>
            <h2>Start with a free KRA tool today</h2>
            <p>Verify a PIN, check obligations or automate your first filing.</p>
          </div>
          <div className="row">
            <Link href="/signup" className="btn">
              Get started
            </Link>
            <Link href="/contact" className="btn ghost">
              Talk to us
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}