"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const partnerGroups = [
  {
    label: "Technology",
    title: "Platforms we integrate with",
    text: "Connect your POS, ERP, accounting software or eTIMS system to Taxflow so sales records flow into returns automatically.",
    partners: ["POS & retail systems", "ERP & accounting suites", "eTIMS integrators", "Payroll providers"],
  },
  {
    label: "Professional",
    title: "Firms we work alongside",
    text: "Accountants and tax agents use Taxflow to manage client PINs, consent records, and bulk filings from one workspace.",
    partners: ["Accounting firms", "Tax consultancies", "Audit practices", "Business advisory firms"],
  },
  {
    label: "Enterprise",
    title: "Organisations we support",
    text: "Groups and enterprises use Taxflow for multi-entity filings, role-based access, and uptime SLAs.",
    partners: ["Group finance teams", "Franchises & distributors", "SACCOs & cooperatives", "Large employers"],
  },
];

const featured = [
  {
    name: "Xeco Group",
    role: "Technology & product partner",
    text: "Engineering partner behind the Taxflow platform, API infrastructure, and integrations.",
    initials: "XG",
  },
  {
    name: "Imara Credit",
    role: "Financial services partner",
    text: "Working together on SME onboarding and compliance-linked financing.",
    initials: "IC",
  },
  {
    name: "SpeedMax Systems",
    role: "POS & sales systems partner",
    text: "Retail and hospitality POS systems connected to Taxflow for automated sales capture.",
    initials: "SM",
  },
  {
    name: "Mingu & Advocates",
    role: "Legal partner",
    text: "Legal review for terms, data protection, and regulatory alignment.",
    initials: "MA",
  },
];

const tiers = [
  {
    name: "Integration partner",
    best: "For product and platform teams",
    points: [
      "Developer API access and credentials",
      "Technical onboarding and sandbox",
      "Joint release notes in the changelog",
      "Co-marketing on Taxflow channels",
    ],
  },
  {
    name: "Practice partner",
    best: "For accounting and tax firms",
    points: [
      "Client PIN management workspace",
      "Consent records per client PIN",
      "Bulk nil return and turnover tax runs",
      "Priority support channel",
    ],
  },
  {
    name: "Enterprise partner",
    best: "For groups and enterprises",
    points: [
      "Multi-entity workspace and roles",
      "Custom integrations (POS / ERP / eTIMS)",
      "Contractual uptime and response SLAs",
      "Data processing agreement review",
    ],
  },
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

/* HERO */
.hero{position:relative;isolation:isolate;padding:96px 0 64px;border-bottom:1px solid #e6e6ea;overflow:hidden}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent);mask-image:radial-gradient(80% 100% at 60% 30%,#000,transparent)}
.hero::after{content:"";position:absolute;right:-140px;top:-140px;width:520px;height:520px;z-index:-1;background:radial-gradient(closest-side,rgba(109,74,255,.14),transparent 70%);pointer-events:none}
.eyebrow{display:inline-flex;align-items:center;gap:10px;margin-bottom:22px;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1}
.eyebrow::before{content:"";width:24px;height:1px;background:#4b2fd1}
.hero h1{margin:0;max-width:980px;font-size:clamp(40px,5.6vw,72px);font-weight:500;line-height:1.04;letter-spacing:-.04em;text-wrap:balance}
.hero h1 em{font-style:normal;background:linear-gradient(120deg,#4b2fd1 0%,#6d4aff 60%,#8f7bff 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-lead{margin-top:22px;font-size:19px;color:#4b4b55;max-width:680px;line-height:1.65}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.btn{display:inline-block;padding:13px 22px;border:1px solid transparent;font-size:14px;font-weight:600;cursor:pointer}
.btn.dark{background:#111114;color:#fff}
.btn.dark:hover{background:#27272e}
.btn.line{border-color:#111114;background:#fff;color:#111114}
.btn.line:hover{background:#f4f4f6}

/* SECTION */
.sec{padding:88px 0;border-bottom:1px solid #e6e6ea}
.sec:last-of-type{border-bottom:0}
.sec-grid{display:grid;grid-template-columns:240px minmax(0,1fr);gap:64px;align-items:start}
.sec h2{margin:0;font-size:clamp(26px,2.4vw,34px);font-weight:500;letter-spacing:-.03em;line-height:1.15}
.sec-label{display:block;margin-bottom:12px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#86868f}
.sec-lead{max-width:720px;font-size:16.5px;color:#26262e;line-height:1.75}
.sec-lead p+p{margin-top:16px}

/* PARTNER GROUPS */
.groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.group{padding:30px 26px;border-right:1px solid #e6e6ea;display:flex;flex-direction:column}
.group:last-child{border-right:0}
.group-label{font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#4b2fd1;margin-bottom:14px}
.group h3{margin:0 0 10px;font-size:17px;font-weight:600;letter-spacing:-.01em;line-height:1.3}
.group p{font-size:14.5px;color:#5c5c66;line-height:1.65;flex:1}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px}
.chip{font-size:11.5px;font-weight:600;padding:3px 8px;background:#f3f0ff;color:#4b2fd1}

/* FEATURED PARTNERS */
.featured{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.partner{display:grid;grid-template-columns:56px minmax(0,1fr);column-gap:16px;row-gap:6px;align-items:start;padding:26px 26px;border-right:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea;transition:background .2s}
.partner:hover{background:#fafafd}
.partner:nth-child(2n){border-right:0}
.partner:nth-last-child(-n+2){border-bottom:0}
.avatar{grid-row:1/3;width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:#eeeaff;color:#4b2fd1;font-size:15px;font-weight:700}
.partner b{display:block;font-size:16px;font-weight:600;letter-spacing:-.01em}
.partner-role{display:block;font-size:12.5px;font-weight:600;color:#4b2fd1;letter-spacing:.02em;margin-top:2px}
.partner p{grid-column:2;font-size:14.5px;color:#5c5c66;line-height:1.6}

/* TIERS */
.tiers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.tier{padding:30px 26px;border-right:1px solid #e6e6ea;display:flex;flex-direction:column}
.tier:last-child{border-right:0}
.tier-name{font-size:18px;font-weight:600;letter-spacing:-.01em}
.tier-best{display:block;margin-top:6px;font-size:13px;color:#86868f}
.tier ul{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:12px;flex:1}
.tier li{display:flex;align-items:flex-start;gap:10px;font-size:14.5px;line-height:1.55;color:#26262e}
.tier li svg{flex:none;width:16px;height:16px;margin-top:3px;fill:none;stroke:#4b2fd1;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:40px 44px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 10px;font-size:clamp(22px,2.4vw,28px);font-weight:500;letter-spacing:-.025em}
.cta-band p{margin:0;color:#d6d1f0;font-size:15px;max-width:520px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:13px 22px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .sec,html[data-theme="dark"] .groups,html[data-theme="dark"] .group,html[data-theme="dark"] .featured,html[data-theme="dark"] .partner,html[data-theme="dark"] .tiers,html[data-theme="dark"] .tier{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow,html[data-theme="dark"] .group-label,html[data-theme="dark"] .partner-role{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .hero h1 em{background:linear-gradient(120deg,#b7a6ff 0%,#d6c8ff 60%,#f2f2f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme="dark"] .sec-label{color:#b7a6ff}
html[data-theme="dark"] .sec-lead{color:#e4e4ec}
html[data-theme="dark"] .group p,html[data-theme="dark"] .partner p{color:#a5a5b0}
html[data-theme="dark"] .chip{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .partner:hover{background:#15151a}
html[data-theme="dark"] .avatar{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .tier-best{color:#a5a5b0}
html[data-theme="dark"] .tier li{color:#e4e4ec}
html[data-theme="dark"] .tier li svg{stroke:#b7a6ff}
html[data-theme="dark"] .btn.dark{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .btn.line{border-color:#f2f2f4;background:#0f0f12;color:#f2f2f4}

/* RESPONSIVE */
@media(max-width:900px){
  .hero{padding:64px 0 48px}
  .sec{padding:64px 0}
  .sec-grid{grid-template-columns:1fr;gap:20px}
  .groups,.tiers{grid-template-columns:1fr}
  .group,.tier{border-right:0;border-bottom:1px solid #e6e6ea}
  .group:last-child,.tier:last-child{border-bottom:0}
  .featured{grid-template-columns:1fr}
  .partner{border-right:0}
  .partner:nth-last-child(-n+2){border-bottom:1px solid #e6e6ea}
  .partner:last-child{border-bottom:0}
  html[data-theme="dark"] .group,html[data-theme="dark"] .tier,html[data-theme="dark"] .partner{border-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 40px}
  .cta-band{padding:32px 24px}
}
`;

export default function PartnersPage() {
  return (
    <div className={`tf ${inter.className}`}>
      <title>Partners – Taxflow | Integrations, firms and enterprises</title>
      <meta
        name="description"
        content="Taxflow partners across technology, accounting and enterprise: POS and ERP integrations, eTIMS, accounting firms and enterprise groups."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Partners</span>
          <h1>
            Built to work with <em>your stack.</em>
          </h1>
          <p className="hero-lead">
            Taxflow integrates with the systems you already use — POS, ERP, accounting, eTIMS —
            and works alongside accounting firms and enterprise finance teams.
          </p>
          <div className="hero-actions">
            <Link href="#become-a-partner" className="btn dark">
              Become a partner
            </Link>
            <Link href="#integrations" className="btn line">
              See integrations
            </Link>
          </div>
        </section>

        {/* GROUPS */}
        <section className="sec" id="integrations">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Ecosystem</span>
              <h2>Three ways we partner.</h2>
            </div>
            <div>
              <div className="groups">
                {partnerGroups.map((g) => (
                  <div key={g.label} className="group">
                    <span className="group-label">{g.label}</span>
                    <h3>{g.title}</h3>
                    <p>{g.text}</p>
                    <div className="chips">
                      {g.partners.map((p) => (
                        <span key={p} className="chip">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Featured</span>
              <h2>Partners we work with today.</h2>
            </div>
            <div>
              <div className="featured">
                {featured.map((p) => (
                  <div key={p.name} className="partner">
                    <div className="avatar" aria-hidden="true">
                      {p.initials}
                    </div>
                    <div>
                      <b>{p.name}</b>
                      <span className="partner-role">{p.role}</span>
                    </div>
                    <p>{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TIERS */}
        <section className="sec" id="become-a-partner">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Programme</span>
              <h2>Partnership tiers.</h2>
            </div>
            <div>
              <div className="tiers">
                {tiers.map((t) => (
                  <div key={t.name} className="tier">
                    <span className="tier-name">{t.name}</span>
                    <span className="tier-best">{t.best}</span>
                    <ul>
                      {t.points.map((pt) => (
                        <li key={pt}>
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Let’s build something together.</h2>
            <p>
              Tell us about your platform, firm or enterprise team and we’ll get back with the
              right next step.
            </p>
          </div>
          <div className="row">
            <Link href="/contact" className="btn">
              Contact partnerships
            </Link>
            <a href="https://taxflow.co.ke" className="btn ghost">
              Go to Taxflow
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}