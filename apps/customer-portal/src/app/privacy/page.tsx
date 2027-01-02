"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useEffect, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const sections = [
  { id: "overview", label: "1. Overview" },
  { id: "controller", label: "2. Who we are" },
  { id: "collect", label: "3. What we collect" },
  { id: "why", label: "4. Why we use it" },
  { id: "legal-basis", label: "5. Legal basis" },
  { id: "sharing", label: "6. Who can see it" },
  { id: "pin-linking", label: "7. KRA PIN linking and consent" },
  { id: "retention", label: "8. How long we keep it" },
  { id: "security", label: "9. How we protect it" },
  { id: "rights", label: "10. Your rights and control" },
  { id: "cookies", label: "11. Cookies and analytics" },
  { id: "transfers", label: "12. International transfers" },
  { id: "children", label: "13. Children" },
  { id: "changes", label: "14. Changes to this policy" },
  { id: "contact", label: "15. Contact us" },
];

const dataTable: [string, string, string, string][] = [
  ["Account details", "Name, email, phone, workspace details", "To create and secure your account", "Until account deletion"],
  ["KRA PINs", "PIN, taxpayer name, obligation status", "To verify, link and file on your behalf", "Until you unlink or delete"],
  ["Sales records", "Sales you connect or upload (POS, eTIMS, CSV/Excel)", "To calculate and file turnover tax", "Until you delete or account closes"],
  ["Filing records", "Returns, receipts, PRNs, audit logs", "To show what was filed and meet legal duties", "As required by law"],
  ["Support messages", "Messages you send us by email or WhatsApp", "To answer your questions", "Up to 24 months"],
  ["Technical data", "IP address, device, browser, usage events", "To keep the service secure and reliable", "Up to 12 months"],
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

export default function PrivacyPage() {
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
      <title>Privacy Policy – Taxflow</title>
      <meta
        name="description"
        content="Taxflow Privacy Policy: what we collect, why we use it, who can see it, how long we keep it, and your rights under the Kenya Data Protection Act, 2019."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Legal</span>
          <h1>Privacy Policy.</h1>
          <p className="hero-lead">
            Your data, handled with care. This policy explains what we collect, why we use it,
            who can see it, and how you stay in control.
          </p>
          <span className="updated">Last updated: 12 January 2027</span>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>Taxflow is not KRA.</b> We are an independent technology company. We process data
              in line with the Kenya Data Protection Act, 2019, and we never ask for your KRA
              iTax password or one-time codes.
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
                This Privacy Policy explains how Taxflow (&ldquo;we&rdquo;, &ldquo;us&rdquo;,
                &ldquo;our&rdquo;) collects, uses, shares, and protects personal data when you use
                taxflow.co.ke, our free KRA tools, and our filing automation.
              </p>
              <p>
                We process personal data in accordance with the Kenya Data Protection Act, 2019
                (&ldquo;DPA 2019&rdquo;). If you have questions, contact{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </section>

            <section id="controller">
              <h2>2. Who we are</h2>
              <p>
                Taxflow is the data controller for personal data processed through the platform.
                Taxflow is an independent technology company and is not the Kenya Revenue
                Authority (KRA) or a government agency.
              </p>
              <p>
                Official KRA services, including final tax records and PIN registration, are
                provided by KRA at{" "}
                <a
                  className="inline"
                  href="https://itax.kra.go.ke"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  itax.kra.go.ke
                </a>
                .
              </p>
            </section>

            <section id="collect">
              <h2>3. What we collect</h2>
              <p>We collect the following categories of data:</p>
              <ul>
                <li>Account details such as name, email address, and phone number.</li>
                <li>KRA PINs you link, along with the taxpayer name and obligation status.</li>
                <li>Sales records you connect or upload, including from a POS, eTIMS, or a CSV/Excel file.</li>
                <li>Filing records, receipts, PRNs, and audit logs.</li>
                <li>Support messages you send us by email or WhatsApp.</li>
                <li>Technical data such as IP address, device, browser, and usage events.</li>
              </ul>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Examples</th>
                      <th>Why we use it</th>
                      <th>How long we keep it</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataTable.map(([data, examples, purpose, retention]) => (
                      <tr key={data}>
                        <td>{data}</td>
                        <td>{examples}</td>
                        <td>{purpose}</td>
                        <td>{retention}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="why">
              <h2>4. Why we use it</h2>
              <p>We use personal data to:</p>
              <ul>
                <li>run the tax services you ask for, such as checks, filing, and receipts;</li>
                <li>verify PINs, obligations, and records before filing;</li>
                <li>link KRA PINs only with the owner&apos;s permission;</li>
                <li>send you receipts and alerts by WhatsApp or email;</li>
                <li>keep the service secure, prevent abuse, and fix issues; and</li>
                <li>meet legal, accounting, and compliance duties.</li>
              </ul>
            </section>

            <section id="legal-basis">
              <h2>5. Legal basis</h2>
              <p>Under the DPA 2019, we rely on:</p>
              <ul>
                <li>your consent when you link a KRA PIN or submit a tool form;</li>
                <li>performance of a contract when we provide a service you requested;</li>
                <li>legal obligations, such as tax and record-keeping requirements; and</li>
                <li>legitimate interests, such as securing the platform and preventing abuse.</li>
              </ul>
            </section>

            <section id="sharing">
              <h2>6. Who can see it</h2>
              <p>
                We do not sell personal data. Access is limited to:
              </p>
              <ul>
                <li>you, and the people you choose to give access, such as your accountant;</li>
                <li>our staff and contractors who need access to run and support the service;</li>
                <li>service providers who process data on our behalf, under contract; and</li>
                <li>KRA, when we submit a filing or check you requested.</li>
              </ul>
              <p>
                We may also disclose data where required by law, court order, or a lawful request
                from a competent authority.
              </p>
            </section>

            <section id="pin-linking">
              <h2>7. KRA PIN linking and consent</h2>
              <p>
                A KRA PIN is linked only with the permission of the person it belongs to. When you
                link a PIN, we record that consent. You or the PIN owner can ask us to unlink the
                PIN at any time by contacting{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
              <p>
                Where a PIN is linked for a family member or client, the account holder confirms
                they have the owner&apos;s explicit authorisation.
              </p>
            </section>

            <section id="retention">
              <h2>8. How long we keep it</h2>
              <p>
                We keep personal data only as long as needed to provide the service and meet legal
                duties. When you unlink a PIN or close your account, we delete or anonymise data
                that is no longer needed, while retaining records we must keep by law.
              </p>
            </section>

            <section id="security">
              <h2>9. How we protect it</h2>
              <p>
                We use administrative, technical, and physical safeguards to protect personal data.
                This includes access controls, encryption where appropriate, logging, and secure
                handling of API credentials.
              </p>
              <p>
                We never ask for your KRA iTax password or one-time codes. Do not share them with
                anyone, including support.
              </p>
            </section>

            <section id="rights">
              <h2>10. Your rights and control</h2>
              <p>Under the DPA 2019, you may:</p>
              <ul>
                <li>ask to see the personal data we hold about you;</li>
                <li>ask us to correct inaccurate or incomplete data;</li>
                <li>ask us to delete data that is no longer needed;</li>
                <li>ask us to restrict or object to certain processing;</li>
                <li>withdraw consent, for example by unlinking a KRA PIN; and</li>
                <li>lodge a complaint with the Office of the Data Protection Commissioner.</li>
              </ul>
              <p>
                To exercise any of these rights, email{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                . We respond within the timelines required by law.
              </p>
            </section>

            <section id="cookies">
              <h2>11. Cookies and analytics</h2>
              <p>
                We use cookies and similar technologies to keep you signed in, remember
                preferences, and understand how the service is used. You can control cookies
                through your browser. See our{" "}
                <Link className="inline" href="/cookies">
                  Cookie Policy
                </Link>{" "}
                for details.
              </p>
            </section>

            <section id="transfers">
              <h2>12. International transfers</h2>
              <p>
                Where personal data is processed outside Kenya, we put safeguards in place
                consistent with the DPA 2019, including contractual protections with our service
                providers.
              </p>
            </section>

            <section id="children">
              <h2>13. Children</h2>
              <p>
                Taxflow is intended for taxpayers and businesses. We do not knowingly collect
                personal data from children except where a parent or guardian uses the service on
                their behalf with consent.
              </p>
            </section>

            <section id="changes">
              <h2>14. Changes to this policy</h2>
              <p>
                We may update this Privacy Policy from time to time. When we do, we will change
                the &ldquo;Last updated&rdquo; date and, if the changes are material, notify you
                by email or in the product.
              </p>
            </section>

            <section id="contact">
              <h2>15. Contact us</h2>
              <p>
                For privacy questions or data requests, email{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                . For general support, email{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                or WhatsApp{" "}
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
            <h2>Need to make a data request?</h2>
            <p>Email privacy@taxflow.co.ke and we will respond within the timelines required by law.</p>
          </div>
          <div className="row">
            <a href="mailto:privacy@taxflow.co.ke" className="btn">
              Email privacy@taxflow.co.ke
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