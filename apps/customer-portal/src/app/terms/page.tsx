"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useEffect, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const sections = [
  { id: "acceptance", label: "1. Acceptance of these terms" },
  { id: "not-kra", label: "2. Taxflow is not KRA" },
  { id: "eligibility", label: "3. Eligibility" },
  { id: "account", label: "4. Your account and credentials" },
  { id: "services", label: "5. Our services" },
  { id: "consent", label: "6. Linking KRA PINs and consent" },
  { id: "fees", label: "7. Fees, billing and payment" },
  { id: "your-obligations", label: "8. Your responsibilities" },
  { id: "acceptable-use", label: "9. Acceptable use" },
  { id: "third-party", label: "10. Third-party systems and KRA iTax" },
  { id: "data", label: "11. Data protection" },
  { id: "ip", label: "12. Intellectual property" },
  { id: "availability", label: "13. Availability and changes" },
  { id: "liability", label: "14. Limitation of liability" },
  { id: "termination", label: "15. Suspension and termination" },
  { id: "disputes", label: "16. Governing law and disputes" },
  { id: "changes", label: "17. Changes to these terms" },
  { id: "contact", label: "18. Contact us" },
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

export default function TermsPage() {
  const [active, setActive] = useState("acceptance");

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
      <title>Terms and Conditions – Taxflow</title>
      <meta
        name="description"
        content="Taxflow Terms and Conditions: eligibility, account use, linking KRA PINs with consent, fees, data protection, and governing law."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Legal</span>
          <h1>Terms and Conditions.</h1>
          <p className="hero-lead">
            These terms govern your use of Taxflow, including the free KRA tools and paid
            automation. Please read them carefully.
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
            <section id="acceptance">
              <h2>1. Acceptance of these terms</h2>
              <p>
                By accessing or using Taxflow (including taxflow.co.ke, our APIs, and any related
                tools), you agree to be bound by these Terms and Conditions. If you do not agree,
                do not use the service.
              </p>
              <p>
                If you use Taxflow on behalf of an organisation, you confirm that you have the
                authority to accept these terms on its behalf.
              </p>
            </section>

            <section id="not-kra">
              <h2>2. Taxflow is not KRA</h2>
              <p>
                Taxflow is an independent technology platform. We are not the Kenya Revenue
                Authority (&ldquo;KRA&rdquo;), we are not a government agency, and we are not
                affiliated with or endorsed by KRA or the Government of Kenya.
              </p>
              <p>
                Official KRA services — including PIN registration, final tax records, and
                iTax support — are provided by KRA at{" "}
                <a
                  className="inline"
                  href="https://itax.kra.go.ke"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  itax.kra.go.ke
                </a>
                . Taxflow helps you prepare, check, and submit filings to KRA with your
                permission.
              </p>
            </section>

            <section id="eligibility">
              <h2>3. Eligibility</h2>
              <p>To use Taxflow, you must:</p>
              <ul>
                <li>be at least 18 years old, or have the consent of a parent or guardian;</li>
                <li>have the legal capacity to enter into a binding agreement;</li>
                <li>use the service in compliance with Kenyan law and applicable KRA rules; and</li>
                <li>provide accurate information when creating an account or submitting forms.</li>
              </ul>
            </section>

            <section id="account">
              <h2>4. Your account and credentials</h2>
              <p>
                You are responsible for keeping your account credentials confidential and for all
                activity under your account. Notify us immediately at{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                if you suspect unauthorised access.
              </p>
              <p>
                Taxflow will never ask for your KRA iTax password or one-time codes. Do not share
                them with anyone, including support.
              </p>
            </section>

            <section id="services">
              <h2>5. Our services</h2>
              <p>Taxflow provides tools and automation that may include:</p>
              <ul>
                <li>free KRA tools such as PIN lookup, PIN verification, obligation checks, exemption status, and invoice verification;</li>
                <li>automation for turnover tax and nil return filings;</li>
                <li>APIs, webhooks, and developer integrations;</li>
                <li>notifications by WhatsApp and email; and</li>
                <li>related documentation and support.</li>
              </ul>
              <p>
                We may add, change, or remove features over time. We will not materially reduce
                paid features during an active billing period without notice.
              </p>
            </section>

            <section id="consent">
              <h2>6. Linking KRA PINs and consent</h2>
              <p>
                A KRA PIN may only be linked to a Taxflow account with the explicit permission of
                the person it belongs to. When you link a PIN, you confirm that you are the owner
                or have the owner&apos;s authorisation to submit information for that PIN.
              </p>
              <p>
                We record consent confirmations for linked PINs. The PIN owner may ask us to
                unlink the PIN at any time by contacting{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </section>

            <section id="fees">
              <h2>7. Fees, billing and payment</h2>
              <p>
                Some parts of Taxflow are free. Paid plans are billed in advance according to the
                plan you choose, and fees are shown on the pricing page at the time of purchase.
              </p>
              <ul>
                <li>Taxes due to KRA are not included in our fees and are paid by you to KRA.</li>
                <li>Subscription fees are separate from any KRA charges or levies.</li>
                <li>Late or failed payments may result in suspension of paid features.</li>
                <li>Billing questions can be sent to{" "}
                  <a className="inline" href="mailto:billing@taxflow.co.ke">
                    billing@taxflow.co.ke
                  </a>.
                </li>
              </ul>
            </section>

            <section id="your-obligations">
              <h2>8. Your responsibilities</h2>
              <p>You agree to:</p>
              <ul>
                <li>provide accurate and complete information;</li>
                <li>review returns and filings before submission where the service asks you to;</li>
                <li>keep your records and supporting documents;</li>
                <li>pay any tax due to KRA using the PRN generated for you; and</li>
                <li>comply with applicable laws, including the Kenya Data Protection Act, 2019.</li>
              </ul>
            </section>

            <section id="acceptable-use">
              <h2>9. Acceptable use</h2>
              <p>You must not:</p>
              <ul>
                <li>submit information for a PIN without the owner&apos;s permission;</li>
                <li>attempt to access another user&apos;s account or data;</li>
                <li>use the service to submit false, misleading, or fraudulent information;</li>
                <li>interfere with or disrupt the service or its security; or</li>
                <li>reverse engineer, scrape, or resell the service without written permission.</li>
              </ul>
            </section>

            <section id="third-party">
              <h2>10. Third-party systems and KRA iTax</h2>
              <p>
                Taxflow interacts with third-party systems, including KRA iTax and eTIMS. We do
                not control those systems. Their availability, rules, and errors may affect our
                service, and we are not responsible for outages or decisions made by KRA.
              </p>
            </section>

            <section id="data">
              <h2>11. Data protection</h2>
              <p>
                We process personal data in line with the Kenya Data Protection Act, 2019. See our{" "}
                <Link className="inline" href="/privacy">
                  Privacy Policy
                </Link>{" "}
                for what we collect, why we use it, who can see it, and how long we keep it.
              </p>
              <p>
                For data access, correction, deletion, or to unlink a KRA PIN, contact{" "}
                <a className="inline" href="mailto:privacy@taxflow.co.ke">
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </section>

            <section id="ip">
              <h2>12. Intellectual property</h2>
              <p>
                Taxflow and its licensors own the service, including software, design, text, and
                documentation. You may not copy, modify, or distribute our intellectual property
                except as permitted by law or with our written permission.
              </p>
              <p>
                You retain ownership of the data you submit. You grant us a limited licence to
                process that data to provide the service.
              </p>
            </section>

            <section id="availability">
              <h2>13. Availability and changes</h2>
              <p>
                We work to keep Taxflow available and reliable, but we do not guarantee
                uninterrupted access. Scheduled maintenance, third-party outages, or events beyond
                our control may affect availability.
              </p>
              <p>
                We may modify, suspend, or discontinue features. Where changes materially affect
                paid services, we will give reasonable notice.
              </p>
            </section>

            <section id="liability">
              <h2>14. Limitation of liability</h2>
              <p>
                To the maximum extent permitted by law, Taxflow is not liable for indirect,
                incidental, special, or consequential damages, or for lost profits, data, or
                business opportunities, arising from your use of the service.
              </p>
              <p>
                We are not responsible for penalties, interest, or other consequences resulting
                from inaccurate information you provide, late payment, or KRA decisions.
              </p>
              <p>
                Nothing in these terms limits liability that cannot be limited under Kenyan law.
              </p>
            </section>

            <section id="termination">
              <h2>15. Suspension and termination</h2>
              <p>
                You may stop using Taxflow at any time and may request account closure by
                contacting{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>
                .
              </p>
              <p>
                We may suspend or terminate access if you breach these terms, if required by law,
                or if we reasonably believe your use presents a security or legal risk.
              </p>
            </section>

            <section id="disputes">
              <h2>16. Governing law and disputes</h2>
              <p>
                These terms are governed by the laws of Kenya. Any dispute will first be raised
                with us at{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>{" "}
                so we can try to resolve it. If unresolved, disputes will be subject to the
                jurisdiction of the courts of Kenya.
              </p>
            </section>

            <section id="changes">
              <h2>17. Changes to these terms</h2>
              <p>
                We may update these terms from time to time. When we do, we will change the
                &ldquo;Last updated&rdquo; date and, if the changes are material, notify you by
                email or in the product. Continued use after changes take effect means you accept
                the updated terms.
              </p>
            </section>

            <section id="contact">
              <h2>18. Contact us</h2>
              <p>
                Questions about these terms can be sent to{" "}
                <a className="inline" href="mailto:support@taxflow.co.ke">
                  support@taxflow.co.ke
                </a>
                , or by WhatsApp on{" "}
                <a className="inline" href="https://wa.me/254184790476" target="_blank" rel="noopener noreferrer">
                  +254 184 790476
                </a>
                .
              </p>
              <a className="back" href="#acceptance">
                ↑ Back to top
              </a>
            </section>
          </div>
        </div>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Need the Privacy Policy too?</h2>
            <p>See how we collect, use, and protect your data.</p>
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