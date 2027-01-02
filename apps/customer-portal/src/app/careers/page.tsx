"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useMemo, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

type Role = {
  id: string;
  title: string;
  team: string;
  location: string;
  type: "Full-time" | "Contract" | "Internship";
  level: "Junior" | "Mid" | "Senior";
  summary: string;
  stack: string[];
};

const teams = ["All", "Engineering", "Tax & Compliance", "Product", "Customer Success", "Operations"];

const roles: Role[] = [
  {
    id: "eng-fullstack",
    title: "Full-Stack Engineer (JavaScript / TypeScript)",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Mid",
    summary: "Build the Taxflow platform: Next.js front end, Node.js APIs, webhooks, and the filing engine.",
    stack: ["JavaScript", "TypeScript", "Next.js", "Node.js", "AWS"],
  },
  {
    id: "eng-backend-python",
    title: "Backend Engineer (Python)",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Mid",
    summary: "Own the tax calculation engine, validation services and KRA filing pipelines.",
    stack: ["Python", "REST APIs", "AWS", "Postgres"],
  },
  {
    id: "eng-systems-cpp",
    title: "Systems Engineer (C++ / C)",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Senior",
    summary: "Build high-performance processing and secure low-level components for bulk filings and integrations.",
    stack: ["C++", "C", "Linux", "APIs"],
  },
  {
    id: "eng-apis",
    title: "API Engineer",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Mid",
    summary: "Design and maintain the public REST APIs, webhooks, authentication and developer docs.",
    stack: ["APIs", "TypeScript", "Python", "AWS"],
  },
  {
    id: "eng-mcp",
    title: "MCP Integration Engineer",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Senior",
    summary: "Build Model Context Protocol (MCP) servers and tools so AI agents can query tax data safely.",
    stack: ["MCP", "APIs", "TypeScript", "Python"],
  },
  {
    id: "eng-cloud",
    title: "Cloud / DevOps Engineer (AWS)",
    team: "Engineering",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Senior",
    summary: "Own AWS infrastructure, deployments, observability, and security for all Taxflow services.",
    stack: ["AWS", "Linux", "CI/CD", "Networking"],
  },
  {
    id: "eng-integrations",
    title: "Integrations Engineer (POS / ERP / eTIMS)",
    team: "Engineering",
    location: "Nairobi",
    type: "Full-time",
    level: "Senior",
    summary: "Connect partner systems to Taxflow via APIs, webhooks and MCP tools.",
    stack: ["APIs", "MCP", "TypeScript", "Python"],
  },
  {
    id: "eng-intern",
    title: "Software Engineering Intern",
    team: "Engineering",
    location: "Nairobi",
    type: "Internship",
    level: "Junior",
    summary: "Six-month internship working across JavaScript, Python, or systems programming with a real shipping scope.",
    stack: ["JavaScript", "Python", "C", "APIs"],
  },
  {
    id: "tax-specialist",
    title: "Tax Specialist (KRA compliance)",
    team: "Tax & Compliance",
    location: "Nairobi",
    type: "Full-time",
    level: "Senior",
    summary: "Translate KRA rules into checks, timelines and product behaviour.",
    stack: ["KRA", "VAT", "Turnover tax"],
  },
  {
    id: "tax-analyst",
    title: "Tax Analyst",
    team: "Tax & Compliance",
    location: "Nairobi",
    type: "Full-time",
    level: "Junior",
    summary: "Review filings, investigate edge cases and help design review rules.",
    stack: ["KRA", "eTIMS"],
  },
  {
    id: "product-designer",
    title: "Product Designer",
    team: "Product",
    location: "Nairobi / Remote (Kenya)",
    type: "Full-time",
    level: "Mid",
    summary: "Design flows for PIN linking, filing review, receipts and notifications.",
    stack: ["Figma", "Design systems"],
  },
  {
    id: "product-manager",
    title: "Product Manager",
    team: "Product",
    location: "Nairobi",
    type: "Full-time",
    level: "Senior",
    summary: "Own a roadmap across free tools, automation, APIs and MCP integrations.",
    stack: ["APIs", "MCP", "Product"],
  },
  {
    id: "cs-lead",
    title: "Customer Success Lead",
    team: "Customer Success",
    location: "Nairobi",
    type: "Full-time",
    level: "Mid",
    summary: "Onboard accounting firms, enterprise teams and high-volume clients.",
    stack: ["Onboarding", "Support"],
  },
  {
    id: "support-agent",
    title: "Support Specialist",
    team: "Customer Success",
    location: "Nairobi",
    type: "Full-time",
    level: "Junior",
    summary: "Handle support tickets, WhatsApp questions and filing clarifications.",
    stack: ["WhatsApp", "Help desk"],
  },
  {
    id: "ops-generalist",
    title: "Operations Generalist",
    team: "Operations",
    location: "Nairobi",
    type: "Contract",
    level: "Mid",
    summary: "Manage partner operations, vendor payments and compliance workflows.",
    stack: ["Operations", "Compliance"],
  },
];

const stackStrip = [
  "JavaScript",
  "TypeScript",
  "Python",
  "C++",
  "C",
  "AWS",
  "REST APIs",
  "Webhooks",
  "MCP",
  "Next.js",
  "Node.js",
  "Linux",
];

const perks = [
  ["Remote-friendly", "We work in Nairobi or remotely from anywhere in Kenya, with core collaboration hours."],
  ["Real product impact", "Your work ships to real taxpayers filing real returns with KRA — not a demo."],
  ["Learning budget", "Annual learning stipend for courses, books, and certifications."],
  ["Equipment", "Laptop and work setup allowance to help you do your best work."],
  ["Health cover", "Medical cover for you and your immediate family."],
  ["Flexible leave", "Generous annual leave, sick leave, and parental leave."],
];

const process = [
  { label: "Application", text: "Send your CV or portfolio. We read every application within five working days." },
  { label: "Intro chat", text: "A 30-minute call to talk about the role, your background, and what you want to build." },
  { label: "Practical round", text: "A short, role-specific exercise — paid if it takes more than two hours." },
  { label: "Team round", text: "Meet the people you'd work with daily. Ask us anything." },
  { label: "Offer", text: "We make a decision fast and share clear next steps, whichever way it goes." },
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible,.tf input:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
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

/* STACK STRIP */
.stack-strip{display:flex;flex-wrap:wrap;gap:8px;margin-top:32px}
.stack-chip{display:inline-block;padding:6px 12px;border:1px solid #e6e6ea;background:#fff;font-size:12.5px;font-weight:600;letter-spacing:.01em;color:#26262e}
.stack-chip.hot{background:#111114;color:#fff;border-color:#111114}

/* SECTION */
.sec{padding:88px 0;border-bottom:1px solid #e6e6ea}
.sec:last-of-type{border-bottom:0}
.sec-grid{display:grid;grid-template-columns:240px minmax(0,1fr);gap:64px;align-items:start}
.sec h2{margin:0;font-size:clamp(26px,2.4vw,34px);font-weight:500;letter-spacing:-.03em;line-height:1.15}
.sec-label{display:block;margin-bottom:12px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#86868f}
.sec-lead{max-width:720px;font-size:16.5px;color:#26262e;line-height:1.75}
.sec-lead p+p{margin-top:16px}

/* PERKS */
.perks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.perk{padding:26px 24px;border-right:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea}
.perk:nth-child(3n){border-right:0}
.perk:nth-last-child(-n+3){border-bottom:0}
.perk b{display:block;font-size:15px;font-weight:600;margin-bottom:6px}
.perk p{font-size:14px;color:#5c5c66;line-height:1.6}

/* OPEN ROLES */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;padding:14px 0;border-top:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea}
.filters{display:flex;flex-wrap:wrap;gap:6px}
.filter{padding:7px 12px;border:1px solid #e6e6ea;background:#fff;color:#26262e;font:inherit;font-size:13px;font-weight:500;cursor:pointer;border-radius:0;transition:background .15s,border-color .15s,color .15s}
.filter:hover{background:#f4f4f6}
.filter[aria-pressed="true"]{background:#111114;border-color:#111114;color:#fff}
.count{padding:12px 0 0;font-size:13px;color:#62626a}

.roles{border:1px solid #e6e6ea;border-top:0}
.role{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) auto;gap:24px;align-items:center;padding:22px 24px;border-bottom:1px solid #e6e6ea;transition:background .15s}
.role:last-child{border-bottom:0}
.role:hover{background:#fafafd}
.role-title{font-size:16px;font-weight:600;letter-spacing:-.01em;line-height:1.35}
.role-meta{margin-top:6px;display:flex;flex-wrap:wrap;gap:8px;font-size:12.5px;color:#62626a}
.pill{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;padding:2px 7px;background:#f3f0ff;color:#4b2fd1}
.pill.mid{background:#eef2ff;color:#3730a3}
.pill.senior{background:#dcfce7;color:#166534}
.role-summary{font-size:14px;color:#5c5c66;line-height:1.55}
.role-stack{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.stack-tag{font-size:11px;font-weight:600;padding:2px 6px;background:#f7f7f9;color:#4b2fd1;border:1px solid #e6e6ea}
.role-cta{font-size:13.5px;font-weight:600;color:#4b2fd1;white-space:nowrap;justify-self:end}
.role-cta:hover{text-decoration:underline}

.empty{padding:48px 24px;text-align:center;color:#62626a;font-size:14px}

/* PROCESS */
.process{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border:1px solid #e6e6ea;margin-top:24px}
.step{padding:26px 22px;border-right:1px solid #e6e6ea;position:relative}
.step:last-child{border-right:0}
.step::before{content:"";position:absolute;left:22px;top:0;width:24px;height:2px;background:#4b2fd1}
.step-num{display:block;font-size:11px;font-weight:700;letter-spacing:.1em;color:#86868f;margin-bottom:12px}
.step b{display:block;font-size:15px;font-weight:600;margin-bottom:6px}
.step p{font-size:13.5px;color:#5c5c66;line-height:1.55}

/* CTA */
.cta-band{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:0 0 24px;padding:40px 44px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.cta-band h2{margin:0 0 10px;font-size:clamp(22px,2.4vw,28px);font-weight:500;letter-spacing:-.025em}
.cta-band p{margin:0;color:#d6d1f0;font-size:15px;max-width:520px;line-height:1.6}
.cta-band .row{display:flex;flex-wrap:wrap;gap:12px}
.cta-band a.btn{display:inline-block;padding:13px 22px;border:1px solid transparent;background:#fff;color:#15122b;font-size:14px;font-weight:600}
.cta-band a.btn.ghost{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}

/* DARK */
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .sec,html[data-theme="dark"] .perks,html[data-theme="dark"] .perk,html[data-theme="dark"] .toolbar,html[data-theme="dark"] .roles,html[data-theme="dark"] .role,html[data-theme="dark"] .process,html[data-theme="dark"] .step,html[data-theme="dark"] .stack-chip,html[data-theme="dark"] .stack-tag{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .hero::after{background:radial-gradient(closest-side,rgba(183,166,255,.14),transparent 70%)}
html[data-theme="dark"] .hero-lead{color:#b8b8c2}
html[data-theme="dark"] .eyebrow{color:#b7a6ff}
html[data-theme="dark"] .eyebrow::before{background:#b7a6ff}
html[data-theme="dark"] .hero h1 em{background:linear-gradient(120deg,#b7a6ff 0%,#d6c8ff 60%,#f2f2f4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme="dark"] .sec-label{color:#b7a6ff}
html[data-theme="dark"] .sec-lead{color:#e4e4ec}
html[data-theme="dark"] .perk p,html[data-theme="dark"] .role-summary,html[data-theme="dark"] .step p{color:#a5a5b0}
html[data-theme="dark"] .filter{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .filter:hover{background:#1a1a20}
html[data-theme="dark"] .filter[aria-pressed="true"]{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .role:hover{background:#15151a}
html[data-theme="dark"] .role-meta{color:#a5a5b0}
html[data-theme="dark"] .pill{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .pill.mid{background:#1e1b4b;color:#a5b4fc}
html[data-theme="dark"] .pill.senior{background:#14532d;color:#86efac}
html[data-theme="dark"] .role-cta{color:#b7a6ff}
html[data-theme="dark"] .stack-chip{background:#17171c;color:#f2f2f4}
html[data-theme="dark"] .stack-chip.hot{background:#f2f2f4;color:#111114;border-color:#f2f2f4}
html[data-theme="dark"] .stack-tag{background:#17171c;color:#b7a6ff;border-color:#2c2c33}
html[data-theme="dark"] .step-num{color:#a5a5b0}
html[data-theme="dark"] .step::before{background:#b7a6ff}
html[data-theme="dark"] .btn.dark{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .btn.line{border-color:#f2f2f4;background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .count,html[data-theme="dark"] .empty{color:#a5a5b0}

/* RESPONSIVE */
@media(max-width:900px){
  .hero{padding:64px 0 48px}
  .sec{padding:64px 0}
  .sec-grid{grid-template-columns:1fr;gap:20px}
  .perks{grid-template-columns:repeat(2,minmax(0,1fr))}
  .perk:nth-child(3n){border-right:1px solid #e6e6ea}
  .perk:nth-child(2n){border-right:0}
  .perk:nth-last-child(-n+3){border-bottom:1px solid #e6e6ea}
  .perk:nth-last-child(-n+2){border-bottom:0}
  .role{grid-template-columns:1fr;gap:12px}
  .role-cta{justify-self:start}
  .process{grid-template-columns:repeat(2,minmax(0,1fr))}
  .step:nth-child(2n){border-right:0}
  .step:nth-last-child(-n+1){border-bottom:0}
  .step{border-bottom:1px solid #e6e6ea}
  html[data-theme="dark"] .perk,html[data-theme="dark"] .step{border-color:#2c2c33}
}
@media(max-width:600px){
  .hero{padding:48px 0 40px}
  .perks,.process{grid-template-columns:1fr}
  .perk{border-right:0!important;border-bottom:1px solid #e6e6ea!important}
  .perk:last-child{border-bottom:0!important}
  .step{border-right:0!important;border-bottom:1px solid #e6e6ea!important}
  .step:last-child{border-bottom:0!important}
  .cta-band{padding:32px 24px}
}
`;

export default function CareersPage() {
  const [team, setTeam] = useState("All");

  const filtered = useMemo(
    () => (team === "All" ? roles : roles.filter((r) => r.team === team)),
    [team],
  );

  return (
    <div className={`tf ${inter.className}`}>
      <title>Careers – Taxflow | Build the future of Kenyan tax automation</title>
      <meta
        name="description"
        content="Join Taxflow. Open roles in JavaScript/TypeScript, Python, C++, C, AWS, APIs and MCP — remote-friendly, Kenya-based."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        {/* HERO */}
        <section className="hero">
          <span className="eyebrow">Careers</span>
          <h1>
            Build the future of <em>Kenyan tax.</em>
          </h1>
          <p className="hero-lead">
            We’re a small, Kenya-based team making tax tasks easier for taxpayers, small
            businesses, and the professionals who serve them. We work across JavaScript, Python,
            C++, C, AWS, APIs and MCP.
          </p>
          <div className="hero-actions">
            <Link href="#open-roles" className="btn dark">
              See open roles
            </Link>
            <Link href="#process" className="btn line">
              How hiring works
            </Link>
          </div>

          <div className="stack-strip" aria-label="Our technology stack">
            {stackStrip.map((s) => (
              <span
                key={s}
                className={`stack-chip ${["JavaScript", "TypeScript", "Python", "C++", "C", "AWS", "APIs", "MCP"].includes(s) ? "hot" : ""}`}
              >
                {s}
              </span>
            ))}
          </div>
        </section>

        {/* WHY TAXFLOW / PERKS */}
        <section className="sec">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Why Taxflow</span>
              <h2>Meaningful work, done properly.</h2>
            </div>
            <div>
              <p className="sec-lead">
                We care about shipping reliable tax software that real people rely on. We value
                clear thinking, honest feedback, and doing the small things right. If that appeals
                to you, we’d love to hear from you.
              </p>
              <div className="perks">
                {perks.map(([title, text]) => (
                  <div key={title} className="perk">
                    <b>{title}</b>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* OPEN ROLES */}
        <section className="sec" id="open-roles">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Open roles</span>
              <h2>Come build with us.</h2>
            </div>
            <div>
              <div className="toolbar">
                <div className="filters" role="group" aria-label="Filter roles by team">
                  {teams.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="filter"
                      aria-pressed={team === t}
                      onClick={() => setTeam(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <p className="count" aria-live="polite">
                Showing {filtered.length} of {roles.length} open roles
              </p>

              <div className="roles">
                {filtered.length === 0 ? (
                  <div className="empty">No open roles in this team right now.</div>
                ) : (
                  filtered.map((r) => (
                    <div key={r.id} className="role">
                      <div>
                        <div className="role-title">{r.title}</div>
                        <div className="role-meta">
                          <span>{r.team}</span>
                          <span>·</span>
                          <span>{r.location}</span>
                          <span>·</span>
                          <span>{r.type}</span>
                        </div>
                      </div>
                      <div>
                        <p className="role-summary">{r.summary}</p>
                        <div className="role-stack">
                          {r.stack.map((s) => (
                            <span key={s} className="stack-tag">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <Link href={`/careers/${r.id}`} className="role-cta">
                        View role →
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section className="sec" id="process">
          <div className="sec-grid">
            <div>
              <span className="sec-label">Hiring process</span>
              <h2>Clear, fast, respectful.</h2>
            </div>
            <div>
              <p className="sec-lead">
                We aim to finish the whole process within two to three weeks. We’ll tell you where
                you stand after every step, whichever way it goes.
              </p>
              <div className="process">
                {process.map((p, i) => (
                  <div key={p.label} className="step">
                    <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                    <b>{p.label}</b>
                    <p>{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="cta-band">
          <div>
            <h2>Don’t see your role?</h2>
            <p>
              Send us your CV anyway. We keep strong applicants on file and reach out when
              something fits.
            </p>
          </div>
          <div className="row">
            <Link href="mailto:careers@taxflow.co.ke" className="btn">
              Email careers@taxflow.co.ke
            </Link>
            <Link href="/about" className="btn ghost">
              About Taxflow
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}