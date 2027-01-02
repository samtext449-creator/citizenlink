"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const metrics = [
  { value: "30,000+", label: "Learners and taxpayers reached", note: "Through guides and tools" },
  { value: "1.5%", label: "Turnover tax automated", note: "Sales records to PRN" },
  { value: "5", label: "KRA PINs per account", note: "Each with owner consent" },
  { value: "24/7", label: "Filing runs and alerts", note: "Receipts by WhatsApp & email" },
];

const values = [
  {
    num: "01",
    title: "Clarity over jargon",
    text: "Kenyan tax rules are complicated enough. We explain what to do in plain language, show the steps, and tell you the deadline.",
  },
  {
    num: "02",
    title: "Automation with control",
    text: "Taxflow prepares and files returns, but you always review anything flagged before it is sent to KRA.",
  },
  {
    num: "03",
    title: "Permission first",
    text: "A KRA PIN is linked only with the owner's permission. You can unlink a PIN at any time, from any screen.",
  },
  {
    num: "04",
    title: "Data handled with care",
    text: "We collect only what we need to run the service and meet legal duties, in line with the Kenya Data Protection Act, 2019.",
  },
];

const steps = [
  { label: "Connect", text: "Link a KRA PIN with consent, or connect your sales system, eTIMS data, or a CSV/Excel upload." },
  { label: "Check", text: "We verify the PIN, obligations, totals, and records. Duplicates and mismatches are flagged before filing." },
  { label: "Calculate", text: "Turnover tax is calculated at 1.5% of validated sales. Nil returns are prepared only when the taxpayer qualifies." },
  { label: "File", text: "Returns are filed with KRA iTax. Receipts and PRNs are delivered on WhatsApp and email." },
];

const team = [
  { name: "Leadership", role: "Strategy and operations", initials: "TL" },
  { name: "Engineering", role: "Platform and integrations", initials: "EN" },
  { name: "Tax and compliance", role: "KRA rules and filing checks", initials: "TC" },
  { name: "Customer success", role: "Onboarding and support", initials: "CS" },
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:16px;line-height:1.75}
.muted{color:#62626a}

/* Hero */
.hero{position:relative;isolation:isolate;padding:96px 0 64px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:22px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:980px;font-size:clamp(40px,5.6vw,72px);font-weight:500;line-height:1.04;letter-spacing:-.04em;text-wrap:balance}
.hero h1 em{font-style:normal;background:linear-gradient(120deg,#4b2fd1 0%,#6d4aff 60%,#8f7bff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-lead{margin-top:22px;font-size:19px;color:#4b4b55;max-width:660px;line-height:1.65}

/* Not KRA banner */
.notice{display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px;margin-top:32px;padding:18px 20px;border:1px solid #e6e6ea;background:#fbfbfd;max-width:760px}
.notice-icon{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#eeeaff}
.notice-icon svg{width:15px;height:15px;fill:none;stroke:#4b2fd1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.notice-body{font-size:14px;line-height:1.65;color:#3c3c47}
.notice-body b{font-weight:700;color:#111114}
.notice-body a{color:#4b2fd1;font-weight:600;text-decoration:underline}

/* Metrics */
.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #e6e6ea;border-top:0}
.metric{padding:30px 26px;border-right:1px solid #e6e6ea;position:relative}
.metric:last-child{border-right:0}
.metric b{display:block;font-size:38px;font-weight:600;letter-spacing:-.045em;line-height:1;color:#111114}
.metric span{display:block;margin-top:12px;font-size:13.5px;font-weight:600;color:#26262e;line-height:1.4}
.metric small{display:block;margin-top:4px;font-size:12.5px;color:#86868f;line-height:1.45}

/* Sections */
.sec{padding:88px 0;border-bottom:1px solid #e6e6ea}
.sec:last-of-type{border-bottom:0}
.sec-grid{display:grid;grid-template-columns:240px minmax(0,1fr);gap:64px;align-items:start}
.sec h2{margin:0;font-size:clamp(26px,2.4vw,34px);font-weight:500;letter-spacing:-.03em;line-height:1.15}
.sec-label{display:block;margin-bottom:12px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#86868f}
.sec-lead{max-width:720px;font-size:16.5px;color:#26262e;line-height:1.75}
.sec-lead p+p{margin-top:16px}

/* Values */
.value-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border:1px solid #e6e6ea;margin-top:24px}
.value{padding:28px 28px 30px;border-right:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea;position:relative;transition:background .2s}
.value:hover{background:#fafafd}
.value:nth-child(2n){border-right:0}
.value:nth-last-child(-n+2){border-bottom:0}
.value-num{display:block;font-size:12px;font-weight:700;color:#4b2fd1;letter-spacing:.06em;margin-bottom:14px}
.value h3{margin:0 0 10px;font-size:17px;font-weight:600;letter-spacing:-.01em}
.value p{font-size:14.5px;color:#5c5c66;line-height:1.65}

/* Steps */
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.step{padding:28px 24px;border-right:1px solid #e6e6ea;position:relative}
.step:last-child{border-right:0}
.step::before{content:"";position:absolute;left:24px;top:0;width:24px;height:2px;background:#4b2fd1}
.step-num{display:block;font-size:12px;font-weight:700;letter-spacing:.1em;color:#86868f;margin-bottom:14px}
.step b{display:block;font-size:16px;font-weight:600;margin-bottom:8px;letter-spacing:-.01em}
.step p{font-size:14px;color:#5c5c66;line-height:1.6}

/* Team */
.team-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.member{padding:32px 24px;border-right:1px solid #e6e6ea;text-align:center}
.member:last-child{border-right:0}
.avatar{width:64px;height:64px;margin:0 auto 16px;display:grid;place-items:center;border-radius:50%;background:#eeeaff;color:#4b2fd1;font-size:16px;font-weight:700;letter-spacing:.02em}
.member b{display:block;font-size:15px;font-weight:600}
.member span{display:block;margin-top:6px;font-size:13px;color:#86868f;line-height:1.45}

/* Quote */
.quote{padding:88px 0;border-bottom:1px solid #e6e6ea;text-align:center}
.quote-mark{display:block;margin:0 auto 22px;width:36px;height:36px;fill:none;stroke:#4b2fd1;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.quote blockquote{margin:0 auto;max-width:780px;font-size:clamp(22px,2.6vw,30px);font-weight:500;letter-spacing:-.025em;line-height:1.35;color:#111114;text-wrap:balance}
.quote cite{display:block;margin-top:22px;font-style:normal;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#86868f}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:40px 44px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 10px;font-size:clamp(22px,2.4vw,28px);font-weight:500;letter-spacing:-.025em}
.cta-band p{margin:0;color:#d6d1f0;font-size:15px;max-width:520px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:13px 22px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* Dark */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .metrics,html[data-theme="dark"] .metric,html[data-theme="dark"] .sec,html[data-theme="dark"] .value-grid,html[data-theme="dark"] .value,html[data-theme="dark"] .steps,html[data-theme="dark"] .step,html[data-theme="dark"] .team-grid,html[data-theme="dark"] .member,html[data-theme="dark"] .notice,html[data-theme="dark"] .quote{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .hero h1 em{background:linear-gradient(120deg,#b7a6ff 0%,#d6c8ff 60%,#f2f2f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme="dark"] .notice{background:#17171c}
html[data-theme="dark"] .notice-icon{background:#1e1a35}
html[data-theme="dark"] .notice-icon svg{stroke:#b7a6ff}
html[data-theme="dark"] .notice-body{color:#c8c8d2}
html[data-theme="dark"] .notice-body b{color:#f2f2f4}
html[data-theme="dark"] .notice-body a{color:#b7a6ff}
html[data-theme="dark"] .metric b{color:#f2f2f4}
html[data-theme="dark"] .metric span{color:#e4e4ec}
html[data-theme="dark"] .metric small{color:#a5a5b0}
html[data-theme="dark"] .sec-label,html[data-theme="dark"] .value-num{color:#b7a6ff}
html[data-theme="dark"] .sec-lead{color:#e4e4ec}
html[data-theme="dark"] .value:hover{background:#15151a}
html[data-theme="dark"] .value p,html[data-theme="dark"] .step p,html[data-theme="dark"] .member span{color:#a5a5b0}
html[data-theme="dark"] .step-num{color:#a5a5b0}
html[data-theme="dark"] .step::before{background:#b7a6ff}
html[data-theme="dark"] .avatar{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .quote-mark{stroke:#b7a6ff}
html[data-theme="dark"] .quote blockquote{color:#f2f2f4}
html[data-theme="dark"] .quote cite{color:#a5a5b0}

/* Responsive */
@media(max-width:900px){
  .hero{padding:64px 0 48px}
  .metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
  .metric:nth-child(2){border-right:0}
  .metric:nth-child(-n+2){border-bottom:1px solid #e6e6ea}
  .sec{padding:64px 0}
  .sec-grid{grid-template-columns:1fr;gap:20px}
  .steps{grid-template-columns:repeat(2,minmax(0,1fr))}
  .step:nth-child(2){border-right:0}
  .step:nth-child(-n+2){border-bottom:1px solid #e6e6ea}
  .team-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .member:nth-child(2){border-right:0}
  .member:nth-child(-n+2){border-bottom:1px solid #e6e6ea}
  html[data-theme="dark"] .metric:nth-child(-n+2),
  html[data-theme="dark"] .step:nth-child(-n+2),
  html[data-theme="dark"] .member:nth-child(-n+2){border-bottom-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 40px}
  .metrics{grid-template-columns:1fr}
  .metric{border-right:0;border-bottom:1px solid #e6e6ea}
  .metric:last-child{border-bottom:0}
  .value-grid,.steps,.team-grid{grid-template-columns:1fr}
  .value,.step,.member{border-right:0!important;border-bottom:1px solid #e6e6ea!important}
  .value:last-child,.step:last-child,.member:last-child{border-bottom:0!important}
  .cta-band{padding:32px 24px}
  .quote{padding:64px 0}
}
`;

export default function AboutPage() {
  return (
    <div className={`tf ${inter.className}`}>
      <title>About – Taxflow | Making everyday tax tasks easier</title>
      <meta
        name="description"
        content="Taxflow is an independent Kenyan tax automation platform (not KRA) helping taxpayers and small businesses file turnover tax and nil returns, with consent and care."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">About Taxflow</span>
          <h1>
            Kenyan tax tasks,{" "}
            <em>made simple.</em>
          </h1>
          <p className="hero-lead">
            We give taxpayers and small businesses free tools to check KRA details and automation
            to file turnover tax and nil returns — without logging in to iTax every month.
          </p>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>Taxflow is not KRA.</b> We are an independent technology company, not the Kenya
              Revenue Authority and not affiliated with the Government of Kenya. Official KRA
              services live at <a href="https://itax.kra.go.ke" target="_blank" rel="noopener noreferrer">itax.kra.go.ke</a>.
              We help you prepare, check and submit filings with your permission.
            </div>
          </div>
        </section>

        {/* METRICS */}
        <section className="metrics" aria-label="Taxflow by the numbers">
          {metrics.map((m) => (
            <div key={m.label} className="metric">
              <b>{m.value}</b>
              <span>{m.label}</span>
              <small>{m.note}</small>
            </div>
          ))}
        </section>

        {/* MISSION */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Mission</span>
              <h2>Built for the people who file, not just the firms that advise.</h2>
            </div>
            <div className="sec-lead">
              <p>
                Kenyan tax compliance is getting more digital, but the tools are still built for
                accountants. For a student filing a nil return, a shop owner calculating 1.5%
                turnover tax, or a small team managing PINs for family or clients, the process
                takes too long and breaks too easily.
              </p>
              <p>
                Taxflow closes that gap. Free KRA tools give you the answer in seconds. Automation
                handles the monthly work: collecting sales, checking obligations, preparing
                returns, filing, and delivering your PRN. Where a human decision matters, Taxflow
                pauses and shows you what to review.
              </p>
            </div>
          </div>
        </section>

        {/* VALUES */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Principles</span>
              <h2>What we stand for.</h2>
            </div>
            <div>
              <div className="value-grid">
                {values.map((v) => (
                  <div key={v.title} className="value">
                    <span className="value-num">{v.num}</span>
                    <h3>{v.title}</h3>
                    <p>{v.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">How it works</span>
              <h2>From records to receipt, in four steps.</h2>
            </div>
            <div>
              <div className="steps" aria-label="How Taxflow works">
                {steps.map((s, i) => (
                  <div key={s.label} className="step">
                    <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                    <b>{s.label}</b>
                    <p>{s.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* QUOTE */}
        <section className="quote">
          <svg className="quote-mark" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 7h4v6H7a2 2 0 01-2-2V9a2 2 0 012-2zM15 7h4v6h-4a2 2 0 01-2-2V9a2 2 0 012-2z" />
          </svg>
          <blockquote>
            “Make tax feel like a checklist, not a maze. Show what was filed, flag what needs a
            human, and never submit anything the user didn’t approve.”
          </blockquote>
          <cite>How we build Taxflow</cite>
        </section>

        {/* TEAM */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Team</span>
              <h2>Small team. Kenya-based.</h2>
            </div>
            <div>
              <p className="sec-lead">
                Taxflow is built by a small team of engineers, tax specialists and customer
                success people. We are based in Kenya, we work with KRA systems every day, and we
                build for the taxpayers we serve. We are independent of KRA and do not represent
                the government.
              </p>
              <div className="team-grid">
                {team.map((t) => (
                  <div key={t.name} className="member">
                    <div className="avatar" aria-hidden="true">
                      {t.initials}
                    </div>
                    <b>{t.name}</b>
                    <span>{t.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* COMMITMENT */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Commitment</span>
              <h2>Trust is the product.</h2>
            </div>
            <div className="sec-lead">
              <p>
                We only link a KRA PIN with the owner&apos;s permission. We never ask for your iTax
                password. We process data in line with the Kenya Data Protection Act, 2019, and you
                can ask to see, correct, or delete your data, or unlink a KRA PIN, at any time.
              </p>
              <p>
                When we automate a filing, we still show you what was filed and what was flagged.
                If a check fails, nothing is submitted. That is how we make tax automation
                trustworthy.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Try Taxflow for free</h2>
            <p>Use the free KRA tools or automate your first filing at taxflow.co.ke.</p>
          </div>
          <div className="row">
            <a href="https://taxflow.co.ke" className="btn">
              Go to Taxflow
            </a>
            <Link href="/contact" className="btn ghost">
              Contact us
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}