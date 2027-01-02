"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const channels = [
  {
    label: "General support",
    email: "support@taxflow.co.ke",
    text: "Questions about the free KRA tools, filing, PIN linking, or your account.",
    href: "mailto:support@taxflow.co.ke",
    response: "Within 1 business day",
  },
  {
    label: "Billing",
    email: "billing@taxflow.co.ke",
    text: "Invoices, plan changes, receipts, and payment issues.",
    href: "mailto:billing@taxflow.co.ke",
    response: "Within 1 business day",
  },
  {
    label: "Data protection & privacy",
    email: "privacy@taxflow.co.ke",
    text: "Data access, correction, deletion requests, or unlinking a KRA PIN.",
    href: "mailto:privacy@taxflow.co.ke",
    response: "Within 3 business days",
  },
];

const topics = [
  "General support",
  "Billing",
  "Data protection & privacy",
  "Partnerships",
  "Press & media",
  "Something else",
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible,.tf input:focus-visible,.tf select:focus-visible,.tf textarea:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:16px;line-height:1.75}
.muted{color:#62626a}

/* HERO */
.hero{position:relative;isolation:isolate;padding:96px 0 56px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:22px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:980px;font-size:clamp(38px,5.4vw,68px);font-weight:500;line-height:1.05;letter-spacing:-.04em;text-wrap:balance}
.hero h1 em{font-style:normal;background:linear-gradient(120deg,#4b2fd1 0%,#6d4aff 60%,#8f7bff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-lead{margin-top:20px;font-size:18px;color:#4b4b55;max-width:640px;line-height:1.65}

/* NOTICE */
.notice{display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px;margin-top:24px;padding:16px 18px;border:1px solid #e6e6ea;background:#fbfbfd;max-width:760px}
.notice-icon{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#eeeaff}
.notice-icon svg{width:14px;height:14px;fill:none;stroke:#4b2fd1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.notice-body{font-size:13.5px;line-height:1.6;color:#3c3c47}
.notice-body b{font-weight:700;color:#111114}

/* CHANNELS */
.channels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea;border-top:0}
.channel{padding:28px 26px;border-right:1px solid #e6e6ea;display:flex;flex-direction:column}
.channel:last-child{border-right:0}
.channel-label{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1;margin-bottom:14px}
.channel a.email{display:inline-block;font-size:16px;font-weight:600;letter-spacing:-.01em;color:#111114;word-break:break-word}
.channel a.email:hover{color:#4b2fd1}
.channel p{margin-top:10px;font-size:14px;color:#5c5c66;line-height:1.6;flex:1}
.channel small{display:block;margin-top:14px;font-size:12px;color:#86868f}

/* MAIN GRID */
.grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(320px,0.9fr);gap:64px;padding:72px 0;border-bottom:1px solid #e6e6ea;align-items:start}
.form-head{margin-bottom:24px}
.form-head h2{margin:0 0 8px;font-size:clamp(24px,2.4vw,30px);font-weight:500;letter-spacing:-.025em}
.form-head p{margin:0;font-size:15px;color:#62626a}
.form{display:flex;flex-direction:column;gap:16px}
.field{display:flex;flex-direction:column;gap:6px}
.field label{font-size:13px;font-weight:600;color:#26262e}
.field input,.field select,.field textarea{
  width:100%;padding:12px 14px;border:1px solid #d9d9e0;background:#fff;color:#111114;
  font:inherit;font-size:15px;border-radius:0;transition:border-color .15s;
}
.field input:focus,.field select:focus,.field textarea:focus{border-color:#6d4aff}
.field textarea{min-height:140px;resize:vertical;line-height:1.6}
.row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.submit{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  padding:13px 22px;border:1px solid #111114;background:#111114;color:#fff;
  font:inherit;font-size:14px;font-weight:600;cursor:pointer;width:fit-content;
}
.submit:hover{background:#27272e}
.submit:disabled{background:#d4d4dc;border-color:#d4d4dc;cursor:not-allowed}
.form-status{margin:0;font-size:14px;color:#166534;font-weight:600}
.form-status.empty{display:none}

/* SIDE PANEL */
.side{display:flex;flex-direction:column;gap:24px}
.side-card{border:1px solid #e6e6ea;padding:24px}
.side-card h3{margin:0 0 8px;font-size:16px;font-weight:600;letter-spacing:-.01em}
.side-card p{margin:0;font-size:14px;color:#5c5c66;line-height:1.6}
.wa-btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  margin-top:14px;padding:12px 18px;border:1px solid #25d366;background:#e9f9ef;color:#128c4a;
  font-size:14px;font-weight:600;
}
.wa-btn:hover{background:#dcf4e5}
.wa-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.hours{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.hours li{display:flex;justify-content:space-between;gap:12px;font-size:14px;color:#26262e}
.hours li span:last-child{color:#62626a}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:40px 44px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 10px;font-size:clamp(22px,2.4vw,28px);font-weight:500;letter-spacing:-.025em}
.cta-band p{margin:0;color:#d6d1f0;font-size:15px;max-width:520px;line-height:1.6}
.cta-band .cta-row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.cta-link{display:inline-block;padding:13px 22px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.cta-link.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .channels,html[data-theme="dark"] .channel,html[data-theme="dark"] .grid,html[data-theme="dark"] .side-card,html[data-theme="dark"] .notice{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow,html[data-theme="dark"] .channel-label{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .hero h1 em{background:linear-gradient(120deg,#b7a6ff 0%,#d6c8ff 60%,#f2f2f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme="dark"] .notice{background:#17171c}
html[data-theme="dark"] .notice-icon{background:#1e1a35}
html[data-theme="dark"] .notice-icon svg{stroke:#b7a6ff}
html[data-theme="dark"] .notice-body{color:#c8c8d2}
html[data-theme="dark"] .notice-body b{color:#f2f2f4}
html[data-theme="dark"] .channel a.email{color:#f2f2f4}
html[data-theme="dark"] .channel a.email:hover{color:#b7a6ff}
html[data-theme="dark"] .channel p,html[data-theme="dark"] .side-card p,html[data-theme="dark"] .form-head p{color:#a5a5b0}
html[data-theme="dark"] .channel small{color:#86868f}
html[data-theme="dark"] .field label{color:#e4e4ec}
html[data-theme="dark"] .field input,html[data-theme="dark"] .field select,html[data-theme="dark"] .field textarea{background:#17171c;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .field input:focus,html[data-theme="dark"] .field select:focus,html[data-theme="dark"] .field textarea:focus{border-color:#b7a6ff}
html[data-theme="dark"] .submit{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .submit:hover{background:#fff}
html[data-theme="dark"] .submit:disabled{background:#2c2c33;border-color:#2c2c33;color:#86868f}
html[data-theme="dark"] .hours li{color:#e4e4ec}
html[data-theme="dark"] .hours li span:last-child{color:#a5a5b0}
html[data-theme="dark"] .wa-btn{background:#0e2a1a;color:#4ade80;border-color:#2c6a3e}
html[data-theme="dark"] .wa-btn:hover{background:#123521}

/* RESPONSIVE */
@media(max-width:900px){
  .hero{padding:64px 0 44px}
  .channels{grid-template-columns:1fr}
  .channel{border-right:0;border-bottom:1px solid #e6e6ea}
  .channel:last-child{border-bottom:0}
  .grid{grid-template-columns:1fr;gap:40px;padding:56px 0}
  html[data-theme="dark"] .channel{border-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 36px}
  .row{grid-template-columns:1fr}
  .cta-band{padding:32px 24px}
}
`;

export default function ContactPage() {
  const [topic, setTopic] = useState("General support");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    // Replace with a real POST to your backend.
    setTimeout(() => {
      setBusy(false);
      setSent(true);
    }, 600);
  };

  return (
    <div className={`tf ${inter.className}`}>
      <title>Contact – Taxflow | Support, billing, privacy and WhatsApp</title>
      <meta
        name="description"
        content="Contact Taxflow: WhatsApp +254 184 790476, support@taxflow.co.ke, billing@taxflow.co.ke, privacy@taxflow.co.ke."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Contact</span>
          <h1>
            Talk to a human. <em>We reply fast.</em>
          </h1>
          <p className="hero-lead">
            Whether it’s a filing question, a billing receipt, or a data protection request —
            choose the channel that fits and we’ll route your message to the right team.
          </p>

          <div className="notice" role="note" aria-label="Taxflow is not KRA">
            <span className="notice-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 8v5M12 16h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
              </svg>
            </span>
            <div className="notice-body">
              <b>Taxflow is not KRA.</b> Official KRA services and iTax support live at{" "}
              <a
                href="https://itax.kra.go.ke"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontWeight: 600, textDecoration: "underline" }}
              >
                itax.kra.go.ke
              </a>
              . Taxflow is an independent platform that helps you use those services more easily.
            </div>
          </div>
        </section>

        {/* CHANNELS */}
        <section className="channels" aria-label="Contact channels">
          {channels.map((c) => (
            <div key={c.email} className="channel">
              <span className="channel-label">{c.label}</span>
              <a href={c.href} className="email">
                {c.email}
              </a>
              <p>{c.text}</p>
              <small>{c.response}</small>
            </div>
          ))}
        </section>

        {/* FORM + SIDE */}
        <section className="grid">
          <div>
            <div className="form-head">
              <h2>Send us a message</h2>
              <p>
                Pick a topic and tell us what you need. We’ll reply by email using the address you
                provide.
              </p>
            </div>

            <form className="form" onSubmit={handleSubmit}>
              <div className="row">
                <div className="field">
                  <label htmlFor="name">Name</label>
                  <input id="name" name="name" type="text" required autoComplete="name" placeholder="Your name" />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
                </div>
              </div>

              <div className="field">
                <label htmlFor="topic">Topic</label>
                <select id="topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {topic === "Billing" && (
                <div className="field">
                  <label htmlFor="invoice">Invoice or workspace ID (optional)</label>
                  <input id="invoice" name="invoice" type="text" placeholder="e.g. INV-2027-0142" />
                </div>
              )}

              {topic === "Data protection & privacy" && (
                <div className="field">
                  <label htmlFor="pin">KRA PIN (optional)</label>
                  <input id="pin" name="pin" type="text" placeholder="e.g. A123456789Z" />
                </div>
              )}

              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" required placeholder="Tell us what happened, what you need, and any deadlines involved." />
              </div>

              <button className="submit" type="submit" disabled={busy}>
                {busy ? "Sending…" : "Send message"}
              </button>

              <p className={`form-status ${sent ? "" : "empty"}`} role="status" aria-live="polite">
                {sent ? "Thanks — your message has been sent. We’ll reply by email." : ""}
              </p>
            </form>
          </div>

          <aside className="side">
            <div className="side-card">
              <h3>WhatsApp</h3>
              <p>
                Fastest for short questions and filing status checks. Send a message and we’ll
                reply during support hours.
              </p>
              <a
                href="https://wa.me/254184790476"
                target="_blank"
                rel="noopener noreferrer"
                className="wa-btn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 11.5a8.5 8.5 0 01-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1121 11.5z" />
                  <path d="M8.5 9.5c.5 3 2.5 5 5.5 5.5l1-1 2 1c-.5 1.5-2 2-3.5 1.5-3-1-5.5-3.5-6.5-6.5-.5-1.5 0-3 1.5-3.5l1 2-1 1z" />
                </svg>
                +254 184 790476
              </a>
            </div>

            <div className="side-card">
              <h3>Support hours</h3>
              <ul className="hours">
                <li>
                  <span>Monday – Friday</span>
                  <span>8:00 – 18:00 EAT</span>
                </li>
                <li>
                  <span>Saturday</span>
                  <span>9:00 – 13:00 EAT</span>
                </li>
                <li>
                  <span>Sunday</span>
                  <span>Closed</span>
                </li>
              </ul>
            </div>

            <div className="side-card">
              <h3>Data protection</h3>
              <p>
                For data access, correction, deletion, or to unlink a KRA PIN, email{" "}
                <a
                  href="mailto:privacy@taxflow.co.ke"
                  style={{ fontWeight: 600, textDecoration: "underline" }}
                >
                  privacy@taxflow.co.ke
                </a>
                .
              </p>
            </div>
          </aside>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Prefer to start on your own?</h2>
            <p>Use the free KRA tools or automate your first filing at taxflow.co.ke.</p>
          </div>
          <div className="cta-row">
            <a href="https://taxflow.co.ke" className="cta-link">
              Go to Taxflow
            </a>
            <Link href="/blog" className="cta-link ghost">
              Read the blog
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}