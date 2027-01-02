"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useEffect, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const sections = [
  { id: "overview", label: "1. What cookies are" },
  { id: "how-we-use", label: "2. How we use cookies" },
  { id: "categories", label: "3. Cookie categories" },
  { id: "analytics", label: "4. Analytics and similar tools" },
  { id: "control", label: "5. How to control cookies" },
  { id: "third-party", label: "6. Third-party cookies" },
  { id: "changes", label: "7. Changes to this policy" },
  { id: "contact", label: "8. Contact us" },
];

const cookieTable: [string, string, string, string][] = [
  [
    "Strictly necessary",
    "taxflow_session, csrf_token",
    "Keep you signed in, protect forms from cross-site request forgery, and balance traffic.",
    "Session to 30 days",
  ],
  [
    "Preferences",
    "tf_theme, tf_workspace",
    "Remember your dark-mode choice, workspace, and recently used tools.",
    "Up to 12 months",
  ],
  [
    "Analytics",
    "tf_analytics_id",
    "Understand which pages and tools are used so we can improve them. Aggregated and not used for advertising.",
    "Up to 12 months",
  ],
  [
    "Security & fraud prevention",
    "tf_device, tf_risk",
    "Detect unusual logins, rate-limit abusive requests, and protect KRA PIN submissions.",
    "Session to 90 days",
  ],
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

/* TABLE */
.table-wrap{margin:20px 0 8px;border:1px solid #e6e6ea;overflow-x:auto}
.table{width:100%;border-collapse:collapse;min-width:640px}
.table th{text-align:left;padding:12px 16px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#62626a;border-bottom:1px solid #e6e6ea;background:#fbfbfd;white-space:nowrap}
.table td{padding:14px 16px;font-size:14px;line-height:1.6;color:#26262e;border-bottom:1px solid #f0f0f3;vertical-align:top}
.table tr:last-child td{border-bottom:0}
.table td:first-child{font-weight:600}
.table code{font:12.5px ui-monospace,Menlo,Consolas,monospace;background:#f3f0ff;color:#4b2fd1;padding:1px 6px;border-radius:3px}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:36px 40px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 8px;font-size:clamp(20px,2.2vw,26px);font-weight:500;letter-spacing:-.02em}
.cta-band p{margin:0;color:#d6d1f0;font-size:14.5px;max-width:500px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:12px 20px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .layout,html[data-theme="dark"] .notice,html[data-theme="dark"] .updated,html[data-theme="dark"] .table-wrap,html[data-theme="dark"] .table th{border-color:#2c2c33}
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
html[data-theme="dark"] .table th{background:#17171c;color:#a5a5b0}
html[data-theme="dark"] .table td{color:#e4e4ec;border-color:#1e1e26}
html[data-theme="dark"] .table code{background:#1e1a35;color:#b7a6ff}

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

export default function CookiePolicyPage() {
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
      <title>Cookie Policy – Taxflow</title>
      <meta
        name="description"
        content="Taxflow Cookie Policy: the cookies we use, why we use them, and how to control them in your browser."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Legal</span>
          <h1>Cookie Policy.</h1>
          <p className="hero-lead">
            This policy explains which cookies Taxflow uses, why we use them, and how you can
            control them.
          </p>
          <span className="updated">Last updated: 12 January 2027</span>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>Taxflow is not KRA.</b> We use cookies to run and secure our platform. We do not
              use cookies to collect your KRA iTax password or one-time codes.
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
              <h2>1. What cookies are</h2>
              <p>
                Cookies are small text files placed on your device when you visit a website. They
                help websites remember your actions and preferences over time. Similar
                technologies, such as local storage and pixels, work in a similar way; we refer to
                all of them as &ldquo;cookies&rdquo; in this policy.
              </p>
            </section>

            <section id="how-we-use">
              <h2>2. How we use cookies</h2>
              <p>We use cookies to:</p>
              <ul>
                <li>keep you signed in and remember your session;</li>
                <li>protect forms and requests against cross-site request forgery;</li>
                <li>remember preferences like dark mode and your last workspace;</li>
                <li>understand how the site and free tools are used, in aggregate; and</li>
                <li>detect and rate-limit abusive traffic.</li>
              </ul>
              <p>
                We do not use cookies to serve targeted advertising.
              </p>
            </section>

            <section id="categories">
              <h2>3. Cookie categories</h2>
              <p>The table below lists the categories of cookies we use.</p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Examples</th>
                      <th>Purpose</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cookieTable.map(([category, examples, purpose, duration]) => (
                      <tr key={category}>
                        <td>{category}</td>
                        <td>
                          {examples.split(", ").map((ex) => (
                            <span key={ex} style={{ display: "block", marginBottom: 4 }}>
                              <code>{ex}</code>
                            </span>
                          ))}
                        </td>
                        <td>{purpose}</td>
                        <td>{duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="analytics">
              <h2>4. Analytics and similar tools</h2>
              <p>
                We may use privacy-respecting analytics to measure page views, tool usage, and
                performance. Analytics data is aggregated and is not used for advertising. You can
                block analytics cookies in your browser without breaking the core features of
                Taxflow.
              </p>
            </section>

            <section id="control">
              <h2>5. How to control cookies</h2>
              <p>You can control or delete cookies through your browser settings:</p>
              <ul>
                <li>
                  <strong>Chrome:</strong> Settings → Privacy and security → Cookies and other
                  site data.
                </li>
                <li>
                  <strong>Safari:</strong> Settings → Privacy → Manage Website Data.
                </li>
                <li>
                  <strong>Firefox:</strong> Settings → Privacy &amp; Security → Cookies and Site
                  Data.
                </li>
                <li>
                  <strong>Microsoft Edge:</strong> Settings → Cookies and site permissions →
                  Manage and delete cookies.
                </li>
              </ul>
              <p>
                If you block strictly necessary cookies, some parts of Taxflow — such as staying
                signed in or submitting forms — may not work.
              </p>
            </section>

            <section id="third-party">
              <h2>6. Third-party cookies</h2>
              <p>
                Some third-party services we use, such as payment processors or support tools,
                may set cookies when you interact with their features. We do not control those
                cookies; their use is governed by the third party&apos;s own policies. Where we
                integrate with KRA iTax or eTIMS, those systems are operated by KRA and are not
                covered by this policy.
              </p>
            </section>

            <section id="changes">
              <h2>7. Changes to this policy</h2>
              <p>
                We may update this Cookie Policy from time to time. When we do, we will change the
                &ldquo;Last updated&rdquo; date and, if the changes are material, notify you in
                the product or by email.
              </p>
            </section>

            <section id="contact">
              <h2>8. Contact us</h2>
              <p>
                Questions about this Cookie Policy can be sent to{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                . For general support, email{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                or WhatsApp{" "}
                <a
                  className="inline"
                  href="https://wa.me/254184790476"
                  target="_blank"
                  rel="noopener noreferrer"
                >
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
            <h2>See how we handle personal data</h2>
            <p>Our Privacy Policy explains what we collect, why, and your rights.</p>
          </div>
          <div className="row">
            <Link href="/privacy" className="btn">
              Read Privacy Policy
            </Link>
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