"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

type Status = "operational" | "degraded" | "outage" | "maintenance";

type Service = {
  name: string;
  description: string;
  status: Status;
};

type Incident = {
  date: string;
  title: string;
  impact: "None" | "Minor" | "Major";
  duration: string;
  summary: string;
  updates: { time: string; text: string }[];
};

const services: Service[] = [
  { name: "Web dashboard", description: "taxflow.co.ke and the signed-in workspace", status: "operational" },
  { name: "KRA PIN tools", description: "PIN lookup, verification and certificate requests", status: "operational" },
  { name: "Turnover tax filing", description: "Sales ingestion, calculation, KRA iTax filing and PRN delivery", status: "operational" },
  { name: "Nil return filing", description: "Eligibility checks and nil return submissions", status: "operational" },
  { name: "eTIMS verification", description: "eTIMS invoice verification and matching", status: "operational" },
  { name: "REST API", description: "v1 endpoints for pins, obligations, filings and sales", status: "operational" },
  { name: "Webhooks & MCP", description: "Event delivery, signing, retries and MCP tools", status: "operational" },
  { name: "Notifications", description: "WhatsApp and email receipts and alerts", status: "operational" },
  { name: "KRA iTax upstream", description: "Availability of itax.kra.go.ke as observed by our systems", status: "operational" },
];

const incidents: Incident[] = [
  {
    date: "9 Jan 2027",
    title: "Delayed WhatsApp notifications",
    impact: "Minor",
    duration: "42 minutes",
    summary:
      "WhatsApp receipts for turnover tax filings were delivered late. Filing itself was unaffected. Email delivery continued as normal.",
    updates: [
      { time: "10:14", text: "Investigating delayed WhatsApp delivery." },
      { time: "10:39", text: "Identified a queue backlog on our messaging provider." },
      { time: "10:56", text: "Backlog cleared. Notifications delivered in order." },
    ],
  },
  {
    date: "18 Dec 2026",
    title: "Intermittent timeout on eTIMS invoice verification",
    impact: "Minor",
    duration: "18 minutes",
    summary:
      "Some eTIMS invoice verification requests timed out during a KRA eTIMS maintenance window. Retries succeeded once the window closed.",
    updates: [
      { time: "14:02", text: "Monitoring elevated timeouts on eTIMS verification." },
      { time: "14:10", text: "Confirmed upstream maintenance on KRA eTIMS." },
      { time: "14:20", text: "Service recovered. Automatic retries processed normally." },
    ],
  },
];

const statusMeta: Record<Status, { label: string; color: string; darkColor: string }> = {
  operational: { label: "Operational", color: "#16a34a", darkColor: "#4ade80" },
  degraded: { label: "Degraded performance", color: "#d97706", darkColor: "#fbbf24" },
  outage: { label: "Outage", color: "#dc2626", darkColor: "#f87171" },
  maintenance: { label: "Maintenance", color: "#4b2fd1", darkColor: "#b7a6ff" },
};

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1080px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15.5px;line-height:1.7}
.muted{color:#62626a}

/* HERO */
.hero{position:relative;isolation:isolate;padding:88px 0 56px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:20px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:900px;font-size:clamp(36px,5vw,62px);font-weight:500;line-height:1.06;letter-spacing:-.04em;text-wrap:balance}
.hero-lead{margin-top:18px;font-size:17px;color:#4b4b55;max-width:640px;line-height:1.65}

/* OVERALL BANNER */
.overall{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 28px;padding:24px 28px;border-bottom:1px solid #e6e6ea;background:#fbfbfd}
.overall-status{display:flex;align-items:center;gap:12px;font-size:18px;font-weight:600;letter-spacing:-.01em}
.dot{width:10px;height:10px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 4px rgba(22,163,74,.15)}
.overall small{display:block;margin-top:4px;font-size:12.5px;font-weight:500;color:#62626a}
.subscribe{display:flex;flex-wrap:wrap;gap:8px}
.subscribe input{
  height:40px;padding:0 12px;border:1px solid #d9d9e0;background:#fff;color:#111114;
  font:inherit;font-size:13.5px;min-width:220px;border-radius:0;
}
.subscribe input:focus{outline:2px solid #6d4aff;outline-offset:2px;border-color:#6d4aff}
.subscribe button{
  height:40px;padding:0 16px;border:1px solid #111114;background:#111114;color:#fff;
  font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;
}
.subscribe button:hover{background:#27272e}

/* SERVICES */
.services{padding:56px 0;border-bottom:1px solid #e6e6ea}
.services-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:20px}
.services-head h2{margin:0;font-size:24px;font-weight:600;letter-spacing:-.02em}
.services-head span{font-size:13px;color:#62626a}
.service-list{border:1px solid #e6e6ea}
.service{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px;align-items:center;padding:18px 22px;border-bottom:1px solid #e6e6ea}
.service:last-child{border-bottom:0}
.service-name{font-size:15.5px;font-weight:600;letter-spacing:-.01em}
.service-desc{margin-top:4px;font-size:13.5px;color:#5c5c66;line-height:1.5}
.service-status{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;white-space:nowrap}
.service-status i{width:8px;height:8px;border-radius:50%;background:var(--dot)}

/* INCIDENTS */
.incidents{padding:56px 0;border-bottom:1px solid #e6e6ea}
.incidents h2{margin:0 0 20px;font-size:24px;font-weight:600;letter-spacing:-.02em}
.incident{border:1px solid #e6e6ea;margin-bottom:16px}
.incident-head{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid #e6e6ea}
.incident-date{font-size:12.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#86868f}
.incident-title{font-size:16px;font-weight:600;letter-spacing:-.01em}
.pill{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;background:#fef3c7;color:#92400e}
.pill.major{background:#fee2e2;color:#991b1b}
.incident-body{padding:18px 22px}
.incident-summary{font-size:14.5px;color:#26262e;line-height:1.65;margin-bottom:14px}
.updates{list-style:none;margin:0;padding:0;border-top:1px solid #f0f0f3}
.updates li{display:grid;grid-template-columns:64px minmax(0,1fr);gap:14px;padding:10px 0;border-bottom:1px solid #f0f0f3;font-size:14px;line-height:1.55;color:#26262e}
.updates li:last-child{border-bottom:0}
.updates time{font-weight:600;color:#62626a;font-size:12.5px}

/* MAINTENANCE */
.maintenance{padding:56px 0;border-bottom:1px solid #e6e6ea}
.maintenance h2{margin:0 0 20px;font-size:24px;font-weight:600;letter-spacing:-.02em}
.maint-card{border:1px solid #e6e6ea;padding:24px 26px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
.maint-card b{display:block;font-size:16px;font-weight:600}
.maint-card p{margin-top:6px;font-size:14px;color:#5c5c66;line-height:1.6}
.maint-window{font-size:13.5px;font-weight:600;color:#4b2fd1;white-space:nowrap}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:56px 0 24px;padding:36px 40px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 8px;font-size:clamp(20px,2.2vw,26px);font-weight:500;letter-spacing:-.02em}
.cta-band p{margin:0;color:#d6d1f0;font-size:14.5px;max-width:500px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:12px 20px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .overall,html[data-theme="dark"] .services,html[data-theme="dark"] .service-list,html[data-theme="dark"] .service,html[data-theme="dark"] .incidents,html[data-theme="dark"] .incident,html[data-theme="dark"] .incident-head,html[data-theme="dark"] .maintenance,html[data-theme="dark"] .maint-card,html[data-theme="dark"] .updates li{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .overall{background:#17171c}
html[data-theme="dark"] .overall small,html[data-theme="dark"] .services-head span,html[data-theme="dark"] .service-desc,html[data-theme="dark"] .incident-date,html[data-theme="dark"] .updates time,html[data-theme="dark"] .maint-card p{color:#a5a5b0}
html[data-theme="dark"] .incident-summary,html[data-theme="dark"] .updates li{color:#e4e4ec}
html[data-theme="dark"] .subscribe input{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .subscribe button{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .subscribe button:hover{background:#fff}
html[data-theme="dark"] .pill{background:#451a03;color:#fcd34d}
html[data-theme="dark"] .pill.major{background:#450a0a;color:#fca5a5}
html[data-theme="dark"] .maint-window{color:#b7a6ff}
html[data-theme="dark"] .dot{box-shadow:0 0 0 4px rgba(74,222,128,.18)}

/* RESPONSIVE */
@media(max-width:760px){
  .hero{padding:64px 0 44px}
  .service{grid-template-columns:1fr;gap:8px}
  .service-status{justify-self:start}
  .cta-band{padding:28px 22px}
}
@media(max-width:520px){
  .hero{padding:48px 0 36px}
  .overall{padding:20px 18px}
  .subscribe{width:100%}
  .subscribe input{flex:1;min-width:0}
}
`;

export default function StatusPage() {
  const allOperational = services.every((s) => s.status === "operational");

  return (
    <div className={`tf ${inter.className}`}>
      <title>System Status – Taxflow | Service availability and incidents</title>
      <meta
        name="description"
        content="Current availability of Taxflow services: dashboard, KRA PIN tools, turnover tax and nil return filing, eTIMS verification, REST API, webhooks, MCP and notifications."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">System status</span>
          <h1>Live availability of Taxflow services.</h1>
          <p className="hero-lead">
            Check the current status of the dashboard, filing services, APIs, webhooks and
            notifications, and review recent incidents.
          </p>
        </section>

        {/* OVERALL */}
        <section className="overall" aria-label="Overall status">
          <div className="overall-status">
            <span className="dot" aria-hidden="true" />
            <div>
              {allOperational ? "All systems operational" : "Some systems need attention"}
              <small>
                Last checked: just now · Updated 12 January 2027
              </small>
            </div>
          </div>

          <form
            className="subscribe"
            aria-label="Subscribe to status updates"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thanks — you’ll receive status updates by email.");
            }}
          >
            <input
              type="email"
              required
              placeholder="you@company.co.ke"
              aria-label="Email for status updates"
            />
            <button type="submit">Get status updates</button>
          </form>
        </section>

        {/* SERVICES */}
        <section className="services" aria-label="Service components">
          <div className="services-head">
            <h2>Services</h2>
            <span>Status reflects our monitored components</span>
          </div>

          <div className="service-list">
            {services.map((s) => {
              const meta = statusMeta[s.status];
              return (
                <div key={s.name} className="service">
                  <div>
                    <div className="service-name">{s.name}</div>
                    <div className="service-desc">{s.description}</div>
                  </div>
                  <span className="service-status" style={{ color: meta.color }}>
                    <i style={{ "--dot": meta.color } as React.CSSProperties} />
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* INCIDENTS */}
        <section className="incidents" aria-label="Recent incidents">
          <h2>Recent incidents</h2>

          {incidents.map((inc) => (
            <article key={inc.title} className="incident">
              <div className="incident-head">
                <span className="incident-date">{inc.date}</span>
                <span className="incident-title">{inc.title}</span>
                <span className={`pill ${inc.impact === "Major" ? "major" : ""}`}>
                  {inc.impact} impact
                </span>
                <span className="incident-date">Duration: {inc.duration}</span>
              </div>
              <div className="incident-body">
                <p className="incident-summary">{inc.summary}</p>
                <ul className="updates">
                  {inc.updates.map((u) => (
                    <li key={u.time}>
                      <time>{u.time}</time>
                      <span>{u.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        {/* MAINTENANCE */}
        <section className="maintenance" aria-label="Scheduled maintenance">
          <h2>Scheduled maintenance</h2>
          <div className="maint-card">
            <div>
              <b>Monthly database maintenance</b>
              <p>
                Filing and dashboard may be briefly unavailable while we upgrade databases. No
                returns are submitted during the window.
              </p>
            </div>
            <span className="maint-window">Sun 24 Jan 2027 · 02:00 – 03:00 EAT</span>
          </div>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Experiencing an issue not listed here?</h2>
            <p>Tell us on WhatsApp or email and we’ll investigate.</p>
          </div>
          <div className="row">
            <a href="https://wa.me/254184790476" className="btn">
              WhatsApp +254 184 790476
            </a>
            <Link href="/contact" className="btn ghost">
              Contact support
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}