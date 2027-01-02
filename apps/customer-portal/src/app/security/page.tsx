"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const pillars = [
  {
    title: "Consent-first PIN linking",
    text: "A KRA PIN is linked only with the owner's permission. We record consent confirmations, and the PIN owner can unlink at any time.",
  },
  {
    title: "No iTax credentials",
    text: "We never ask for your KRA iTax password or one-time codes. If anyone asks for them, it is not us.",
  },
  {
    title: "Least-privilege access",
    text: "Staff and systems access only the data they need to run the service. Access is role-based and reviewed regularly.",
  },
  {
    title: "Encrypted in transit and at rest",
    text: "We use HTTPS/TLS for all traffic, and encrypt sensitive data at rest, including API keys and integration credentials.",
  },
  {
    title: "Audit logging",
    text: "Filing runs, PIN links, API calls and admin actions are logged so we can trace what happened and when.",
  },
  {
    title: "Always review before filing",
    text: "If a check fails — duplicate sales, mismatched totals, inactive obligation — Taxflow pauses and shows you what to review.",
  },
];

const practices = [
  ["Application security", "Input validation, CSRF protection on forms, rate limiting, and secure session handling."],
  ["API security", "Scoped API keys per workspace, signed webhooks, and strict token rotation."],
  ["Infrastructure", "Hosted on AWS with network segmentation, private subnets, and encrypted backups."],
  ["Monitoring", "Health checks, error tracking, and alerting on filing failures and suspicious activity."],
  ["Data protection", "Processed in line with the Kenya Data Protection Act, 2019, with clear retention rules."],
  ["Incident response", "A documented process to investigate, contain, notify, and learn from incidents."],
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1080px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15.5px;line-height:1.75;color:#26262e}
.muted{color:#62626a}

/* HERO */
.hero{position:relative;isolation:isolate;padding:88px 0 56px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:20px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:900px;font-size:clamp(36px,5vw,62px);font-weight:500;line-height:1.06;letter-spacing:-.04em;text-wrap:balance}
.hero-lead{margin-top:18px;font-size:17px;color:#4b4b55;max-width:640px;line-height:1.65}

/* NOTICE */
.notice{display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px;margin-top:24px;padding:16px 18px;border:1px solid #e6e6ea;background:#fbfbfd;max-width:760px}
.notice-icon{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#eeeaff}
.notice-icon svg{width:14px;height:14px;fill:none;stroke:#4b2fd1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.notice-body{font-size:13.5px;line-height:1.6;color:#3c3c47}
.notice-body b{font-weight:700;color:#111114}

/* PILLARS */
.pillars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea;border-top:0}
.pillar{padding:28px 26px;border-right:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea}
.pillar:nth-child(3n){border-right:0}
.pillar:nth-last-child(-n+3){border-bottom:0}
.pillar h3{margin:0 0 8px;font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.3}
.pillar p{font-size:14.5px;color:#5c5c66;line-height:1.65}

/* SECTION */
.sec{padding:64px 0;border-bottom:1px solid #e6e6ea}
.sec:last-of-type{border-bottom:0}
.sec-grid{display:grid;grid-template-columns:240px minmax(0,1fr);gap:56px;align-items:start}
.sec-label{display:block;margin-bottom:12px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#86868f}
.sec h2{margin:0;font-size:clamp(24px,2.4vw,32px);font-weight:500;letter-spacing:-.03em;line-height:1.2}
.sec-lead{max-width:680px;font-size:15.5px;color:#26262e;line-height:1.75}

/* PRACTICE LIST */
.practice-list{border:1px solid #e6e6ea;margin-top:20px}
.practice{display:grid;grid-template-columns:220px minmax(0,1fr);gap:24px;padding:20px 24px;border-bottom:1px solid #e6e6ea}
.practice:last-child{border-bottom:0}
.practice b{font-size:15px;font-weight:600;letter-spacing:-.01em}
.practice span{font-size:14.5px;color:#5c5c66;line-height:1.65}

/* REPORT BOX */
.report-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 40px;padding:28px 32px;border:1px solid #e6e6ea;background:#fbfbfd;margin-top:24px}
.report-box h3{margin:0 0 6px;font-size:18px;font-weight:600;letter-spacing:-.01em}
.report-box p{margin:0;font-size:14.5px;color:#5c5c66;line-height:1.6;max-width:560px}
.report-box a{display:inline-block;padding:12px 20px;border:1px solid #111114;background:#111114;color:#fff;font-size:14px;font-weight:600;white-space:nowrap}
.report-box a:hover{background:#27272e}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:36px 40px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 8px;font-size:clamp(20px,2.2vw,26px);font-weight:500;letter-spacing:-.02em}
.cta-band p{margin:0;color:#d6d1f0;font-size:14.5px;max-width:500px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:12px 20px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .pillars,html[data-theme="dark"] .pillar,html[data-theme="dark"] .sec,html[data-theme="dark"] .notice,html[data-theme="dark"] .practice-list,html[data-theme="dark"] .practice,html[data-theme="dark"] .report-box{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .notice{background:#17171c}
html[data-theme="dark"] .notice-icon{background:#1e1a35}
html[data-theme="dark"] .notice-icon svg{stroke:#b7a6ff}
html[data-theme="dark"] .notice-body{color:#c8c8d2}
html[data-theme="dark"] .notice-body b{color:#f2f2f4}
html[data-theme="dark"] .pillar p,html[data-theme="dark"] .practice span,html[data-theme="dark"] .report-box p{color:#a5a5b0}
html[data-theme="dark"] .sec-label{color:#b7a6ff}
html[data-theme="dark"] .sec-lead{color:#e4e4ec}
html[data-theme="dark"] .report-box{background:#17171c}
html[data-theme="dark"] .report-box a{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .report-box a:hover{background:#fff}

/* RESPONSIVE */
@media(max-width:900px){
  .hero{padding:64px 0 44px}
  .pillars{grid-template-columns:1fr}
  .pillar{border-right:0!important;border-bottom:1px solid #e6e6ea!important}
  .pillar:last-child{border-bottom:0!important}
  .sec{padding:52px 0}
  .sec-grid{grid-template-columns:1fr;gap:16px}
  .practice{grid-template-columns:1fr;gap:8px}
  html[data-theme="dark"] .pillar{border-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 36px}
  .report-box{padding:22px 20px}
  .cta-band{padding:28px 22px}
}
`;

export default function SecurityPage() {
  return (
    <div className={`tf ${inter.className}`}>
      <title>Security – Taxflow | How we protect your data and filings</title>
      <meta
        name="description"
        content="Taxflow security: consent-first KRA PIN linking, no iTax credentials, least-privilege access, encryption, audit logging, and how to report a vulnerability."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Security</span>
          <h1>Trust is the product. Security is how we keep it.</h1>
          <p className="hero-lead">
            Taxflow handles KRA PINs, sales records, and filings. Here is how we protect them —
            and what we will never ask for.
          </p>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>We never ask for your iTax password or one-time codes.</b> Taxflow is an
              independent platform and is not KRA. If anyone contacts you asking for your iTax
              credentials, it is not us — report it to{" "}
              <a
                href="mailto:security@taxflow.co.ke"
                style={{ fontWeight: 600, textDecoration: "underline" }}
              >
                security@taxflow.co.ke
              </a>
              .
            </div>
          </div>
        </section>

        {/* PILLARS */}
        <section className="pillars" aria-label="Security principles">
          {pillars.map((p) => (
            <div key={p.title} className="pillar">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </section>

        {/* PRACTICES */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Practices</span>
              <h2>How we protect the platform.</h2>
            </div>
            <div>
              <p className="sec-lead">
                Security is built into how we design, run, and monitor Taxflow. Below is a summary
                of the controls we apply across the platform.
              </p>
              <div className="practice-list">
                {practices.map(([label, text]) => (
                  <div key={label} className="practice">
                    <b>{label}</b>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* RESPONSIBLE DISCLOSURE */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Report a vulnerability</span>
              <h2>Responsible disclosure.</h2>
            </div>
            <div>
              <p className="sec-lead">
                If you believe you have found a security issue in Taxflow, please tell us before
                disclosing it publicly. We investigate every report and will work with you on a
                coordinated disclosure.
              </p>
              <div className="report-box">
                <div>
                  <h3>Security contact</h3>
                  <p>
                    Email <strong>security@taxflow.co.ke</strong> with a description, steps to
                    reproduce, and any supporting evidence. We acknowledge reports within 2
                    business days.
                  </p>
                </div>
                <a href="mailto:security@taxflow.co.ke">Email security@taxflow.co.ke</a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>See how we handle personal data</h2>
            <p>Our Privacy Policy explains what we collect, why, and your rights.</p>
          </div>
          <div className="row">
            <Link href="/privacy" className="btn">
              Read Privacy Policy
            </Link>
            <Link href="/status" className="btn ghost">
              System Status
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}