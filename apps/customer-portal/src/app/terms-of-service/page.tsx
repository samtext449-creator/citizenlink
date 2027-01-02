"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useEffect, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const sections = [
  { id: "overview", label: "1. Overview" },
  { id: "accounts", label: "2. Accounts and access" },
  { id: "platform", label: "3. Use of the Taxflow platform" },
  { id: "filings", label: "4. Filing and automation" },
  { id: "api", label: "5. APIs, webhooks and MCP" },
  { id: "consent", label: "6. KRA PIN linking and consent" },
  { id: "acceptable", label: "7. Acceptable use" },
  { id: "fees", label: "8. Subscriptions and billing" },
  { id: "data", label: "9. Data and privacy" },
  { id: "third-party", label: "10. Third-party systems" },
  { id: "ip", label: "11. Intellectual property" },
  { id: "availability", label: "12. Availability and support" },
  { id: "liability", label: "13. Disclaimers and liability" },
  { id: "termination", label: "14. Suspension and termination" },
  { id: "law", label: "15. Governing law" },
  { id: "contact", label: "16. Contact" },
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0 0 14px;font-size:15.5px;line-height:1.75;color:#26262e}
.tf ul,.tf ol{margin:0 0 16px;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:15.5px;line-height:1.7;color:#26262e}
.muted{color:#62626a}

/* HERO */
.hero{position:relative;isolation:isolate;padding:88px 0 56px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:20px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:900px;font-size:clamp(36px,5vw,62px);font-weight:500;line-height:1.06;letter-spacing:-.04em;text-wrap:balance}
.hero-lead{margin-top:18px;font-size:17px;color:#4b4b55;max-width:640px;line-height:1.65}
.updated{display:inline-block;margin-top:18px;padding:4px 10px;border:1px solid #e6e6ea;background:#fbfbfd;font-size:12.5px;font-weight:600;color:#62626a}

/* NOTICE */
.notice{display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px;margin-top:24px;padding:16px 18px;border:1px solid #e6e6ea;background:#fbfbfd;max-width:760px}
.notice-icon{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#eeeaff}
.notice-icon svg{width:14px;height:14px;fill:none;stroke:#4b2fd1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.notice-body{font-size:13.5px;line-height:1.6;color:#3c3c47}
.notice-body b{font-weight:700;color:#111114}

/* LAYOUT */
.layout{display:grid;grid-template-columns:260px minmax(0,1fr);gap:64px;align-items:start;padding:56px 0 64px}
.toc{position:sticky;top:96px}
.toc strong{display:block;margin-bottom:14px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#86868f}
.toc a{display:block;padding:6px 0 6px 12px;border-left:2px solid #e6e6ea;font-size:13.5px;line-height:1.45;color:#62626a}
.toc a:hover{color:#111114}
.toc a.active{border-color:#4b2fd1;color:#111114;font-weight:600}

.legal{max-width:760px}
.legal section{scroll-margin-top:110px;margin-bottom:44px}
.legal h2{margin:0 0 14px;font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.25}
.legal h3{margin:20px 0 10px;font-size:16px;font-weight:600}
.legal p{font-size:15.5px;color:#26262e}
.legal a.inline{color:#4b2fd1;font-weight:600;text-decoration:underline}
.legal .back{display:inline-block;margin-top:4px;font-size:13px;font-weight:600;color:#4b2fd1}
.legal .back:hover{text-decoration:underline}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:36px 40px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 8px;font-size:clamp(20px,2.2vw,26px);font-weight:500;letter-spacing:-.02em}
.cta-band p{margin:0;color:#d6d1f0;font-size:14.5px;max-width:500px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:12px 20px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .layout,html[data-theme="dark"] .notice,html[data-theme="dark"] .updated{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .updated{background:#17171c;color:#a5a5b0}
html[data-theme="dark"] .notice{background:#17171c}
html[data-theme="dark"] .notice-icon{background:#1e1a35}
html[data-theme="dark"] .notice-icon svg{stroke:#b7a6ff}
html[data-theme="dark"] .notice-body{color:#c8c8d2}
html[data-theme="dark"] .notice-body b{color:#f2f2f4}
html[data-theme="dark"] .toc strong{color:#b7a6ff}
html[data-theme="dark"] .toc a{border-color:#2c2c33;color:#a5a5b0}
html[data-theme="dark"] .toc a:hover{color:#f2f2f4}
html[data-theme="dark"] .toc a.active{border-color:#b7a6ff;color:#f2f2f4}
html[data-theme="dark"] .legal p,html[data-theme="dark"] .legal ul,html[data-theme="dark"] .legal ol{color:#e4e4ec}
html[data-theme="dark"] .legal a.inline{color:#b7a6ff}
html[data-theme="dark"] .legal .back{color:#b7a6ff}

/* RESPONSIVE */
@media(max-width:900px){
  .hero{padding:64px 0 44px}
  .layout{grid-template-columns:1fr;gap:32px;padding:40px 0 56px}
  .toc{position:static;order:-1;padding-bottom:16px;border-bottom:1px solid #e6e6ea}
  .toc a{display:inline-block;border-left:0;padding:6px 10px;border:1px solid #e6e6ea;margin:0 6px 6px 0}
  .toc a.active{border-color:#4b2fd1}
  html[data-theme="dark"] .toc{border-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 36px}
  .cta-band{padding:28px 22px}
}
`;

export default function TermsOfServicePage() {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    document.querySelectorAll(".legal section").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`tf ${inter.className}`}>
      <title>Terms of Service – Taxflow</title>
      <meta
        name="description"
        content="Taxflow Terms of Service: use of the platform, accounts, filing automation, APIs, consent, billing, data protection and governing law."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Legal</span>
          <h1>Terms of Service.</h1>
          <p className="hero-lead">
            These terms explain how you may use the Taxflow platform — from the free KRA tools to
            filing automation, APIs, and developer integrations.
          </p>
          <span className="updated">Last updated: 12 January 2027</span>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>Taxflow is not KRA.</b> We are an independent technology company. We are not the
              Kenya Revenue Authority and we are not affiliated with the Government of Kenya.
              Official KRA services live at{" "}
              <a
                href="https://itax.kra.go.ke"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontWeight: 600, textDecoration: "underline" }}
              >
                itax.kra.go.ke
              </a>
              .
            </div>
          </div>
        </section>

        {/* LAYOUT */}
        <div className="layout">
          <nav className="toc" aria-label="Table of contents">
            <strong>On this page</strong>
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={active === s.id ? "active" : ""}
                aria-current={active === s.id ? "true" : undefined}
              >
                {s.label}
              </a>
            ))}
          </nav>

          <div className="legal">
            <section id="overview">
              <h2>1. Overview</h2>
              <p>
                These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the
                Taxflow platform, including taxflow.co.ke, our dashboard, free KRA tools,
                filing automation, APIs, webhooks, and developer integrations.
              </p>
              <p>
                By using Taxflow, you agree to these Terms. If you use Taxflow on behalf of a
                business or organisation, you confirm you have authority to accept these Terms on
                its behalf.
              </p>
            </section>

            <section id="accounts">
              <h2>2. Accounts and access</h2>
              <p>
                You can use some free tools without creating an account. To save results, link
                KRA PINs, automate filings, or use APIs, you need a Taxflow account.
              </p>
              <ul>
                <li>Provide accurate account and contact information.</li>
                <li>Keep your login credentials confidential.</li>
                <li>Notify us immediately at{" "}
                  <a className="inline" href="mailto:support@taxflow.co.ke">
                    support@taxflow.co.ke
                  </a>{" "}
                  if you suspect unauthorised access.
                </li>
                <li>We never ask for your KRA iTax password or one-time codes.</li>
              </ul>
            </section>

            <section id="platform">
              <h2>3. Use of the Taxflow platform</h2>
              <p>
                Subject to these Terms, we grant you a limited, non-exclusive, non-transferable
                right to use Taxflow for your internal or professional tax activities.
              </p>
              <p>
                You may use the free KRA tools to check and verify taxpayer details, provided you
                have the owner&apos;s permission where required. You may not resell, sublicense,
                or expose the platform to third parties except as permitted by a separate written
                agreement.
              </p>
            </section>

            <section id="filings">
              <h2>4. Filing and automation</h2>
              <p>
                Taxflow can prepare and file returns with KRA on your behalf when you enable
                automation. Before filing:
              </p>
              <ul>
                <li>Taxflow checks the PIN, obligations, totals, and records.</li>
                <li>Where a check fails or an issue is flagged, filing is paused until you resolve it.</li>
                <li>You are responsible for the accuracy of the sales records and details you provide.</li>
              </ul>
              <p>
                When a return is filed, Taxflow may deliver receipts and PRNs by WhatsApp and
                email. You are responsible for paying any tax due to KRA using the PRN.
              </p>
            </section>

            <section id="api">
              <h2>5. APIs, webhooks and MCP</h2>
              <p>
                Developer features — including REST APIs, webhooks, and Model Context Protocol
                (MCP) tools — are provided for integration with your own systems.
              </p>
              <ul>
                <li>API credentials are scoped per workspace and must be kept secure on your server.</li>
                <li>Do not expose credentials in client-side code.</li>
                <li>Webhook signatures must be verified before acting on payloads.</li>
                <li>We may rate limit or modify API endpoints with reasonable notice.</li>
              </ul>
            </section>

            <section id="consent">
              <h2>6. KRA PIN linking and consent</h2>
              <p>
                You may only link a KRA PIN if you are the owner or have the owner&apos;s explicit
                permission. When you link a PIN, you confirm this.
              </p>
              <p>
                We record consent confirmations and allow the PIN owner to request unlinking at
                any time by contacting{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </section>

            <section id="acceptable">
              <h2>7. Acceptable use</h2>
              <p>You agree not to:</p>
              <ul>
                <li>submit information for a PIN without permission;</li>
                <li>access another user&apos;s account or data;</li>
                <li>submit false or misleading information to KRA;</li>
                <li>interfere with the platform, its security, or other users;</li>
                <li>scrape, reverse engineer, or resell the service without written permission.</li>
              </ul>
            </section>

            <section id="fees">
              <h2>8. Subscriptions and billing</h2>
              <p>
                Paid plans are billed in advance according to the plan you choose. Fees are shown
                on the pricing page at the time of purchase.
              </p>
              <ul>
                <li>Taxes due to KRA are paid by you to KRA, not to Taxflow.</li>
                <li>Subscription fees are separate from KRA taxes or levies.</li>
                <li>Billing questions can be sent to{" "}
                  <a className="inline" href="mailto:billing@taxflow.co.ke">
                    billing@taxflow.co.ke
                  </a>.
                </li>
                <li>We may suspend paid features for late or failed payments.</li>
              </ul>
            </section>

            <section id="data">
              <h2>9. Data and privacy</h2>
              <p>
                We process personal data in line with the Kenya Data Protection Act, 2019. See our{" "}
                <Link className="inline" href="/privacy">
                  Privacy Policy
                </Link>{" "}
                for details on what we collect, why, who can see it, and how long we keep it.
              </p>
              <p>
                For data access, correction, deletion, or unlinking a PIN, contact{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </section>

            <section id="third-party">
              <h2>10. Third-party systems</h2>
              <p>
                Taxflow connects to third-party systems, including KRA iTax and eTIMS, and may
                connect to partner systems such as POS, ERP, or accounting platforms. We do not
                control those systems and are not responsible for their availability, rules, or
                decisions.
              </p>
            </section>

            <section id="ip">
              <h2>11. Intellectual property</h2>
              <p>
                Taxflow and its licensors own the platform, including software, design, text, and
                documentation. You may not copy, modify, or distribute our intellectual property
                except as permitted by law or with our written permission.
              </p>
              <p>
                You retain ownership of the data you submit. You grant us a limited licence to
                process that data to provide the service.
              </p>
            </section>

            <section id="availability">
              <h2>12. Availability and support</h2>
              <p>
                We work to keep Taxflow available and reliable, but we do not guarantee
                uninterrupted access. Scheduled maintenance, third-party outages, or events beyond
                our control may affect availability.
              </p>
              <p>
                Support is available at{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                and by WhatsApp on{" "}
                <a className="inline" href="https://wa.me/254184790476" target="_blank" rel="noopener noreferrer">
                  +254 184 790476
                </a>
                .
              </p>
            </section>

            <section id="liability">
              <h2>13. Disclaimers and liability</h2>
              <p>
                Taxflow is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; to the
                extent permitted by law. We do not provide tax, legal, or accounting advice; you
                remain responsible for your tax obligations and filings.
              </p>
              <p>
                To the maximum extent permitted by law, Taxflow is not liable for indirect,
                incidental, special, or consequential damages, or for lost profits, data, or
                business opportunities.
              </p>
              <p>
                We are not responsible for penalties, interest, or other consequences resulting
                from inaccurate information you provide, late payment, or KRA decisions.
              </p>
            </section>

            <section id="termination">
              <h2>14. Suspension and termination</h2>
              <p>
                You may stop using Taxflow at any time and request account closure by contacting{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>
                .
              </p>
              <p>
                We may suspend or terminate access if you breach these Terms, if required by law,
                or if we reasonably believe your use presents a security or legal risk.
              </p>
            </section>

            <section id="law">
              <h2>15. Governing law</h2>
              <p>
                These Terms are governed by the laws of Kenya. Any dispute will first be raised
                with us at{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                so we can try to resolve it. If unresolved, disputes will be subject to the
                jurisdiction of the courts of Kenya.
              </p>
            </section>

            <section id="contact">
              <h2>16. Contact</h2>
              <p>
                Questions about these Terms can be sent to{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>
                , or by WhatsApp on{" "}
                <a className="inline" href="https://wa.me/254184790476" target="_blank" rel="noopener noreferrer">
                  +254 184 790476
                </a>
                .
              </p>
              <a className="back" href="#overview">
                ↑ Back to top
              </a>
            </section>
          </div>
        </div>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>See also</h2>
            <p>Terms and Conditions, Privacy Policy, and our contact channels.</p>
          </div>
          <div className="row">
            <Link href="/terms" className="btn">
              Terms and Conditions
            </Link>
            <Link href="/privacy" className="btn ghost">
              Privacy Policy
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}