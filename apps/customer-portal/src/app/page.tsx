"use client";

import { Inter } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import Footer from "../components/Footer";

const inter = Inter({ subsets: ["latin"] });

const community = [
  "IMARA CREDIT",
  "XECO DEVELOPERS",
  "AZAM TECHNOLOGY",
  "CYBER WORLD",
  "SPEEDMAX SYSTEMS",
  "KIMSHOW MEDICAL",
  "MIMWA SECURITY",
  "MINGU & ADVOCATES",
  "KIDO ACCOUNTING AGENCY",
  "XECO GROUP",
];

type Tool = {
  title: string;
  text: string;
  action: string;
  icon: string;
  free?: boolean;
  featured?: boolean;
};

const toolGroups: { heading: string; tools: Tool[] }[] = [
  {
    heading: "KRA PIN",
    tools: [
      { title: "Find my KRA PIN", text: "Get your PIN using your ID or taxpayer details.", action: "Find PIN", icon: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5", free: true, featured: true },
      { title: "Verify a KRA PIN", text: "Check that a PIN is registered, valid and active.", action: "Verify PIN", icon: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4" },
      { title: "Get a PIN certificate", text: "Request and download a PDF copy.", action: "Request certificate", icon: "M12 3v12M7 10l5 5 5-5M4 20h16" },
    ],
  },
  {
    heading: "Compliance checks",
    tools: [
      { title: "My tax obligations", text: "See what is active on a PIN, such as VAT or turnover tax.", action: "Check obligations", icon: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1" },
      { title: "Verify certificates and invoices", text: "Spot fake Tax Compliance Certificates and eTIMS invoices.", action: "Verify document", icon: "M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 3-4" },
      { title: "Tax exemption status", text: "Check if an organisation is exempt from income tax.", action: "Check exemption", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6" },
    ],
  },
  {
    heading: "Filing and records",
    tools: [
      { title: "File my returns", text: "File your nil, VAT, turnover or income tax return.", action: "File return", icon: "M7 3h7l4 4v14H7zM14 3v4h4M12 18v-7M9 14l3-3 3 3" },
      { title: "My last filing year", text: "See the latest return period on record.", action: "Check filing year", icon: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" },
      { title: "My tax station", text: "Find your assigned KRA station and service office.", action: "Find station", icon: "M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 7a2 2 0 100 4 2 2 0 000-4z" },
    ],
  },
];

const steps = [
  ["Describe it", "Write the outcome in plain English. Solora AI drafts the steps."],
  ["Review and verify", "Check each step, then verify PINs and obligations at the source."],
  ["Run and keep the record", "It runs on schedule and logs every step for you or your accountant."],
];

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible{outline:2px solid #71717a;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.between{justify-content:space-between}
header{position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid #eee}
header .w{height:68px;flex-wrap:nowrap}
header .row{flex-wrap:nowrap;flex-shrink:0}
.logo{font-size:22px;font-weight:600;letter-spacing:-.03em;white-space:nowrap}
nav{display:flex;gap:24px;font-size:14px;white-space:nowrap}
.btn{display:inline-block;padding:11px 18px;border:1px solid transparent;border-radius:4px;font-size:14px;font-weight:500;white-space:nowrap}
.dark{background:#111114}.tf a.dark{color:#fff}
.line{border-color:#111114}
h1,h2,h3{margin:0;font-weight:500;letter-spacing:-.035em;line-height:1.08}
h1{font-size:clamp(40px,7vw,72px)}
h2{font-size:clamp(28px,4vw,40px);margin-bottom:32px}
h3{font-size:18px;letter-spacing:-.02em}
.muted{color:#62626a}
.sec-sub{margin:-20px 0 32px;font-size:16px}
.hero{position:relative;isolation:isolate;padding-top:80px}
.hero::before{content:"";position:absolute;inset:0 0 -40px;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:radial-gradient(60% 80% at 70% 60%,#000,transparent);mask-image:radial-gradient(60% 80% at 70% 60%,#000,transparent)}
.hero h1{max-width:1060px;font-size:clamp(34px,5vw,62px);line-height:1.1;text-wrap:balance}
.hero>div>p{font-size:19px;margin:24px 0 28px}
.comm{margin-top:44px;margin-bottom:12px;padding:14px 0;display:flex;align-items:center;gap:36px;font-size:14px;overflow:hidden}
.comm-label{flex:none;color:#111114;font-weight:400;letter-spacing:.03em;white-space:nowrap}
.comm-track-wrap{flex:1;min-width:0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.comm-track{display:flex;width:max-content;animation:tf-marquee 28s linear infinite}
.comm-track:hover{animation-play-state:paused}
.comm-group{display:flex;align-items:center;gap:48px;padding-right:48px}
.comm-item{font-size:15px;font-weight:600;letter-spacing:.02em;color:#333339;white-space:nowrap}
@keyframes tf-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.comm-track{animation:none}}
.tag{font-size:12px;padding:3px 8px;border-radius:4px;background:#efeff1;color:#333339}
.sec{padding-top:64px;scroll-margin-top:68px}
.groups{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;align-items:start}
.group{display:flex;flex-direction:column;gap:10px}
.group h3{font-size:15px;font-weight:600;margin-bottom:4px}
.tool{display:flex;gap:14px;padding:18px;border:1px solid #e6e6ea;border-radius:6px;transition:border-color .18s ease,background .18s ease}
.tool:hover{border-color:#1d4ed8;background:#f5f9ff}
.tool svg{flex:none;width:22px;height:22px;margin-top:1px;fill:none;stroke:#1d4ed8;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.tool-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.tool-title{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;font-size:16px;font-weight:600;line-height:1.35}
.tool-text{font-size:14px;color:#62626a}
.tool-action{margin-top:4px;font-size:14px;font-weight:600;color:#1d4ed8}
.free{font-size:12px;font-weight:500;padding:2px 8px;border-radius:4px;background:#dcfce7;color:#166534}
.tool.featured{background:#111114;border-color:#111114;color:#fff}
.tool.featured .tool-text{color:#c9c9d1}
.tool.featured svg{stroke:#93c5fd}
.tool.featured .tool-action{align-self:flex-start;background:#fff;color:#111114;padding:9px 14px;border-radius:4px;margin-top:8px}
.three{display:grid;grid-template-columns:repeat(3,1fr);gap:32px}
.three>div{border-top:1px solid #111114;padding-top:20px}
.cta{margin-top:112px;padding:56px 48px;border-radius:6px;background:#111114;color:#fff}
.cta h2{margin-bottom:24px}
.cta a.btn{background:#fff;color:#111114}
@media(max-width:1024px){nav{gap:16px}}
@media(max-width:900px){nav{display:none}.three,.groups{grid-template-columns:1fr}.groups{gap:28px}.hero{padding-top:56px}.sec{padding-top:56px}}
@media(max-width:560px){.signin{display:none}.tool{padding:14px}.cta{padding:32px 24px}.comm{margin-top:32px;gap:18px}.comm-group{gap:32px;padding-right:32px}}
`;

// node: [name, type]   log: one line per node, in run order
const flows = [
  {
    tab: "Nil filing",
    nodes: [["Schedule", "1st of month"], ["Verify PIN", "KRA check"], ["Obligations", "KRA check"], ["File nil return", "KRA iTax"], ["Receipt", "WhatsApp"], ["Record", "Audit log"]],
    log: ["Schedule triggered", "PIN verified, status active", "No open obligations", "Nil return filed on iTax", "Receipt sent on WhatsApp", "Run saved to audit log"],
  },
  {
    tab: "Turnover tax",
    nodes: [["Sales", "Sales system"], ["Validate", "Sales records"], ["Calculate", "1.5% of sales"], ["File return", "KRA iTax"], ["PRN", "Payment number"], ["Notify", "Taxpayer"]],
    log: ["December sales: KES 400,000", "Sales records validated", "Tax calculated: KES 6,000", "Return filed with KRA", "PRN generated, due 20 Jan 2027", "Taxpayer notified"],
  },
  {
    tab: "Tax preparation",
    nodes: [["Collect", "M-Pesa and sales"], ["Invoices", "eTIMS"], ["Categorise", "Income, expenses"], ["Calculate", "Tax due"], ["Review", "You or accountant"], ["Return", "Ready to file"]],
    log: ["Transactions collected", "eTIMS invoices matched", "Income and expenses sorted", "Tax estimate calculated", "Sent for your review", "Return ready to file"],
  },
];

const next = [
  "Next run: 1st of next month",
  "Next run: next month's sales",
  "Next: review and file",
];

const icons: Record<string, string> = {
  "Schedule": "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  "Verify PIN": "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  "Obligations": "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  "File nil return": "M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 3-4",
  "Receipt": "M4 12l16-8-4 16-4-7z",
  "Record": "M4 4h16v5H4zM5 9v11h14V9M10 13h4",
  "Sales": "M3 4h2l2 11h11l2-8H6M9 20h.01M17 20h.01",
  "Validate": "M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6",
  "Calculate": "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  "File return": "M7 3h7l4 4v14H7zM14 3v4h4M12 18v-7M9 14l3-3 3 3",
  "PRN": "M9 4L7 20M17 4l-2 16M4 9h16M4 15h16",
  "Notify": "M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4",
  "Collect": "M12 3v12M7 10l5 5 5-5M4 20h16",
  "Invoices": "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  "Categorise": "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "Review": "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z",
  "Return": "M7 3h7l4 4v14H7zM14 3v4h4M9 13h6M9 17h6",
};

const wfCss = `
.wf{margin-top:48px;padding:18px;border-radius:6px;border:1px solid #d6dee9;background:linear-gradient(180deg,#e2e8f0 0%,#c3d4ee 45%,#6f93cc 78%,#1e3a66 100%)}
.wf button{font:inherit;font-size:14px;font-weight:500;cursor:pointer;border:0;border-radius:4px;padding:10px 14px;background:transparent;color:#111114}
.wf button[aria-pressed=true]{background:#fff;color:#111114}
.wf-body{display:grid;grid-template-columns:2.2fr 1fr;gap:40px;margin-top:14px;align-items:stretch}
.wf-nodes{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:74px;gap:24px;align-content:center}
.wf-node{position:relative;background:#fff;border:1px solid #e2e5ea;box-shadow:0 6px 16px -6px rgba(15,30,60,.3);border-radius:6px;display:flex;align-items:center;gap:10px;padding:10px 12px;height:74px;font-size:13px;overflow:visible}
.wf-node b{display:block;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wf-node small{display:block;color:#62626a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wf-node svg{flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.wf-text{flex:1;min-width:0}.wf-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
.wf-node:not(:nth-child(3n))::after{content:"";position:absolute;left:100%;top:50%;width:25px;border-top:1.5px solid #475569;transition:border-color .25s ease}
.wf-node:nth-child(-n+3)::before{content:"";position:absolute;top:100%;left:50%;height:25px;border-left:1.5px solid #475569;transition:border-color .25s ease}
.wf-node.link-on::after{border-top-color:#2563eb}
.wf-node.link-down::before{border-left-color:#2563eb}
.wf-node.on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}
.wf-s{flex:none;display:inline-block;font-size:11px;padding:2px 7px;border-radius:4px;background:#efeff1;white-space:nowrap}
.on .wf-s{background:#dcfce7;color:#15803d}.done .wf-s{background:#dcfce7;color:#166534}
.wf-log{display:flex;flex-direction:column;background:#0c0c0e;border:1px solid #33333a;color:#eee;border-radius:6px;overflow:hidden;height:212px;font:12.5px/1.65 ui-monospace,Menlo,Consolas,monospace}
.wf-head{flex:none;display:flex;justify-content:space-between;gap:12px;padding:8px 14px;border-bottom:1px solid #2c2c30;color:#9a9aa2}
.wf-head b{font-weight:600;color:#4ade80;white-space:nowrap}
.wf-lines{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;justify-content:flex-start;padding:4px 14px 10px;scrollbar-width:thin;scrollbar-color:#3f3f46 transparent}
.wf-lines p{flex:none;margin:3px 0 0;padding-left:4ch;text-indent:-4ch}
.wf-lines p::before{content:"==> "}
.wf-log .ok{color:#4ade80}
.wf-log .pending{color:#71717a}
@media(max-width:900px){.wf{padding:14px}.wf-body{grid-template-columns:1fr;gap:20px}}
@media(max-width:560px){.wf-nodes{grid-template-columns:1fr 1fr;grid-auto-rows:74px}.wf-node::before,.wf-node::after{display:none}.wf-nodes{gap:10px}}
`;

function Workflows() {
  const [[flow, step], set] = useState([0, 0]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (step < 7) set([flow, 7]);
      return;
    }
    const t = setTimeout(
      () => set(step < 7 ? [flow, step + 1] : [(flow + 1) % flows.length, 0]),
      1100,
    );
    return () => clearTimeout(t);
  }, [flow, step]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [flow, step]);

  const { tab, nodes, log } = flows[flow];
  const activeIdx = Math.min(step, nodes.length - 1);

  return (
    <div className="wf">
      <style dangerouslySetInnerHTML={{ __html: wfCss }} />
      <div className="row between">
        <div className="row">
          {flows.map((f, i) => (
            <button key={f.tab} aria-pressed={i === flow} onClick={() => set([i, 0])}>
              {f.tab}
            </button>
          ))}
        </div>
      </div>
      <div className="wf-body">
        <div className="wf-nodes">
          {nodes.map(([name, type], i) => {
            const state = i < step ? "done" : i === step ? "on" : "wait";
            const linkRight = i % 3 !== 2 && (i === activeIdx || i < step);
            const linkDown = i < 3 && (i === activeIdx || i < step);
            return (
              <div
                key={name}
                className={`wf-node ${state} ${linkRight ? "link-on" : ""} ${linkDown ? "link-down" : ""}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={icons[name]} />
                </svg>
                <div className="wf-text">
                  <div className="wf-top">
                    <b>{name}</b>
                    <span className="wf-s">
                      {state === "done" ? "✓ Done" : state === "on" ? "Running" : "Waiting"}
                    </span>
                  </div>
                  <small>{type}</small>
                </div>
              </div>
            );
          })}
        </div>
        <div className="wf-log">
          <div className="wf-head">
            <span>{tab} · example run</span>
            <b>{step >= nodes.length ? "✓ Succeeded" : "Running"}</b>
          </div>
          <div className="wf-lines" ref={logRef}>
            {log.slice(0, step + 1).map((line) => (
              <p key={line}>{line}</p>
            ))}
            {step < nodes.length && (
              <p className="pending">Waiting for {nodes[step][0].toLowerCase()}...</p>
            )}
            {step >= nodes.length && <p className="ok">{next[flow]}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// Demo data only. Replace with real POS, upload, filing and messaging results.
const sales = [
  ["Jane Mwangi", "2 pizzas", "10:02", 500, "Shop till"],
  ["Baraka Stores", "6 pizzas", "10:05", 1500, "eTIMS"],
  ["Peter Otieno", "1 pizza, 1 soda", "10:09", 350, "M-Pesa till"],
  ["Amani School", "20 pizzas", "10:14", 5000, "Online store"],
] as const;
const earlierSales = 392650;
const stages = ["Sales records", "Total sales", "Tax preparation", "Smart review", "Return filing", "PRN generation", "Notifications"];
const kes = (n: number) => `KES ${n.toLocaleString("en-US")}`;
// Replace with the real KRA submission. Resolve false if it is not confirmed.
const submitReturn = async () => true;

const totCss = `
.tot{margin-top:28px;border:1px solid #e2e8f0;border-radius:0;overflow:hidden;background:#fff;box-shadow:0 30px 60px -30px rgba(15,40,80,.3)}
.tot-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 20px;background:#0f1b2d;color:#fff;font-size:14px}
.tot-src{display:flex;gap:4px;padding:4px;border-radius:8px;background:#1e2d47}
.tot-src span{padding:5px 12px;border-radius:6px;color:#a9bad3;transition:all .3s}
.tot-src .on{background:#fff;color:#0f1b2d;font-weight:600}
.tot-steps{display:grid;grid-template-columns:repeat(7,1fr);padding:20px 12px 4px}
.tot-step{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:#64748b}
.tot-step i{position:relative;z-index:1;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:2px solid #e2e8f0;background:#fff;font-style:normal;font-weight:600;transition:all .35s}
.tot-step:not(:first-child)::before{content:"";position:absolute;top:13px;right:50%;width:100%;height:2px;background:#e2e8f0;transition:background .35s}
.tot-step.done::before,.tot-step.now::before{background:#2563eb}
.tot-step.done i{background:#2563eb;border-color:#2563eb;color:#fff}
.tot-step.now{color:#0f1b2d;font-weight:600}.tot-step.now i{border-color:#2563eb;color:#2563eb;box-shadow:0 0 0 5px #dbeafe}
.tot-body{display:grid;grid-template-columns:1fr 64px 1.15fr;align-items:center;padding:20px}
.tot-box{align-self:stretch;height:480px;min-width:0;overflow:hidden;border:1px solid #e8ecf2;border-radius:0;padding:18px;background:#fafbfd}
.tot-box h4{margin:0 0 14px;font-size:15px;font-weight:600}.tot-box h4 small{display:block;font-size:13px;font-weight:500;color:#2563eb}
.tot-sale{display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:8px;border:1px solid #e8ecf2;border-radius:8px;background:#fff;font-size:14px;animation:tot-in .45s both}
.tot-av{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#dbeafe;color:#1e40af;font-size:12px;font-weight:700}
.tot-sale div{flex:1;min-width:0}.tot-sale small{display:block;color:#64748b}.tot-sale b{white-space:nowrap}
.tot-ok{color:#15803d}.tot-line small{display:block;color:#64748b;font-size:12px}
.tot-big{margin:0 0 14px;font-size:40px;font-weight:600;letter-spacing:-.03em;line-height:1.1}
.tot-line{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid #e8ecf2;font-size:14px;animation:tot-in .45s both}
.tot-view{animation:tot-in .4s both}
.tot-total{display:flex;justify-content:space-between;margin-top:12px;padding:14px;border-radius:8px;background:#0f1b2d;color:#fff;font-size:14px}
.tot-wire{position:relative;height:2px;background:#e2e8f0}
.tot-wire span{position:absolute;top:-4px;width:10px;height:10px;border-radius:50%;background:#2563eb;box-shadow:0 0 0 5px #dbeafe;animation:tot-move 1s ease-in-out both}
.tot-spin{width:46px;height:46px;margin:30px auto 16px;border-radius:50%;border:4px solid #dbeafe;border-top-color:#2563eb;animation:tot-turn .8s linear infinite}
.tot-prn{margin-bottom:10px;padding:16px;border:2px dashed #93c5fd;border-radius:10px;background:#fff;text-align:center;font-size:20px;font-weight:700}
.tot-msg{margin-bottom:10px;padding:14px;border-radius:10px;font-size:14px;animation:tot-in .5s both}
.tot-error{padding:14px;border-radius:8px;background:#fef2f2;color:#991b1b;font-size:14px}
@keyframes tot-in{from{opacity:0;transform:translateY(10px)}}
@keyframes tot-move{from{left:0}to{left:calc(100% - 10px)}}
@keyframes tot-turn{to{transform:rotate(360deg)}}
.nil-side{display:grid;grid-template-columns:minmax(0,1fr) 660px;gap:40px;align-items:start}
.nil-side .sec-sub{margin-top:-16px;margin-bottom:16px}
.nil-points{margin:20px 0 24px;padding-left:18px;font-size:15px;color:#62626a}.nil-points li{margin-bottom:10px}.nil-points b{color:#111114}
.nil-side .tot-bar{padding:10px 14px;font-size:13px}
.nil-side .tot-steps{padding:14px 6px 0}
.nil-side .tot-step i{width:24px;height:24px;font-size:12px}.nil-side .tot-step:not(:first-child)::before{top:11px}
.nil-side .tot{margin-top:0;min-width:0}
.nil-side .tot-src{flex-wrap:wrap}
.nil-side .tot-src span{font-size:13px;padding:5px 9px}
.nil-side .tot-body{grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);padding:14px}
.nil-side .tot-box{height:350px;padding:10px}
.nil-side .tot-box h4{margin-bottom:8px;font-size:14px}
.nil-side .tot-line{padding:8px 0;font-size:13px;gap:8px}
.nil-side .tot-step{font-size:11px;text-align:center}
.nil-side .tot-sale{gap:8px;padding:5px 8px;margin-bottom:5px;font-size:13px;line-height:1.35}
.nil-side .tot-av{width:26px;height:26px;font-size:11px}
@media(max-width:1100px){.nil-side{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.nil-side .tot-body{grid-template-columns:minmax(0,1fr)}.nil-side .tot-step{font-size:0}.tot-body{grid-template-columns:1fr;gap:12px;padding:12px}.tot-wire{display:none}.tot-step{font-size:0}.tot-step i{font-size:12px}}
@media(prefers-reduced-motion:reduce){.tot *{animation:none!important;transition:none!important}}
`;

function TurnoverDemo() {
  // phase follows the stages list. count is the number of sales recorded.
  const [{ upload, phase, count }, setRun] = useState({ upload: false, phase: 0, count: 0 });
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // People who prefer less motion see the finished result, without movement.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRun({ upload: false, phase: 6, count: sales.length });
      return;
    }
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || failed) return;
    let cancelled = false;
    const wait = phase === 0 ? 1200 : phase === 2 ? 5000 : phase === 6 ? 4500 : 2600;
    const t = setTimeout(async () => {
      if (phase === 4 && !(await submitReturn())) {
        if (!cancelled) setFailed(true);
        return;
      }
      if (cancelled) return;
      if (phase === 0 && count < sales.length) setRun({ upload, phase, count: count + 1 });
      else if (phase < 6) setRun({ upload, phase: phase + 1, count });
      else setRun({ upload: !upload, phase: 0, count: 0 }); // Sales system, then upload, then repeat
    }, wait);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [upload, phase, count, visible, failed]);

  const recorded = sales.slice(0, count);
  const total = earlierSales + recorded.reduce((sum, s) => sum + s[3], 0);
  const tax = Math.round(total * 0.015);
  const line = (label: string, value: string, ok = false) => (
    <div className="tot-line" key={label}>
      <span>{label}</span>
      <b className={ok ? "tot-ok" : ""}>{value}</b>
    </div>
  );
  const titles = [
    "Sales records",
    "Total sales",
    "Tax preparation",
    "Smart review",
    failed ? "Return filing: not confirmed" : "Return filing",
    "PRN generation",
    "Notifications",
  ];

  return (
    <div className="tot" ref={ref}>
      <style dangerouslySetInnerHTML={{ __html: totCss }} />
      <div className="tot-bar">
        <b>Taxflow Live · Sales to tax filing</b>
        <div className="tot-src">
          <span className={upload ? "" : "on"}>Sales system / e-invoicing</span>
          <span className={upload ? "on" : ""}>Uploaded sales</span>
        </div>
      </div>

      <div className="tot-steps">
        {stages.map((name, i) => (
          <div key={name} className={`tot-step ${i < phase || phase === 6 ? "done" : i === phase ? "now" : ""}`}>
            <i>{i < phase || phase === 6 ? "✓" : i + 1}</i>
            {name}
          </div>
        ))}
      </div>

      <div className="tot-body">
        <div className="tot-box">
          <h4>{upload ? "december-sales.xlsx (last 4 rows)" : "Your sales systems"}</h4>
          {(upload ? sales : recorded).map((s, i) => (
            <div className="tot-sale" key={`${upload}-${s[0]}`}>
              <span className="tot-av">{s[0].split(" ").map((w) => w[0]).join("")}</span>
              <div>
                {s[0]}
                <small>{s[1]} · 31 Dec, {s[2]} · {upload ? "Excel file" : s[4]}</small>
              </div>
              <b className={i < count ? "tot-ok" : ""}>{i < count ? "✓ " : ""}{kes(s[3])}</b>
            </div>
          ))}
        </div>

        <div className="tot-wire">
          {phase === 0 && count < sales.length && visible && <span key={`${upload}-${count}`} />}
        </div>

        <div className="tot-box">
          <h4>Taxflow Tax Engine<small>{titles[phase]}</small></h4>
          <div className="tot-view" key={phase}>
            {phase === 0 && (
              <>
                {recorded.map((s) => (
                  <div className="tot-line" key={s[0]}>
                    <span>
                      {s[0]}
                      <small>{s[1]} · 31 Dec 2026, {s[2]}</small>
                      <small>Source: {upload ? "Uploaded Excel file" : s[4]}</small>
                    </span>
                    <b>{kes(s[3])}</b>
                  </div>
                ))}
                <div className="tot-total">
                  <span>Running total</span>
                  <b>{kes(total)}</b>
                </div>
              </>
            )}
            {phase === 1 && (
              <>
                <p className="tot-big">{kes(total)}</p>
                {line(upload ? "Earlier rows in file" : "Recorded earlier", kes(earlierSales))}
                {line("Latest sales recorded", `${count} of ${sales.length}`)}
                {line("Records checked", "✓ No errors", true)}
              </>
            )}
            {phase === 2 && (
              <>
                <div className="tot-total" style={{ marginTop: 0, marginBottom: 10 }}>
                  <span>Tax to be paid (1.5% of {kes(total)})</span>
                  <b>{kes(tax)}</b>
                </div>
                {[
                  ["KRA PIN", "A00000000Z ✓ Verified"],
                  ["Taxpayer name", "John Kamau (example)"],
                  ["Tax obligation", "Turnover tax ✓ Active"],
                  ["Filing period", "1–31 Dec 2026"],
                  ["Due date", "20 Jan 2027"],
                  ["Taxpayer details", "✓ Confirmed"],
                ].map(([label, value], i) => (
                  <div className="tot-line" key={label} style={{ animationDelay: `${0.3 + i * 0.5}s` }}>
                    <span>{label}</span>
                    <b className={value.includes("✓") ? "tot-ok" : ""}>{value}</b>
                  </div>
                ))}
              </>
            )}
            {phase === 3 && (
              <>
                {line("Total sales", kes(total))}
                {line("Turnover tax rate", "1.5%")}
                <div className="tot-total">
                  <span>Tax to be paid</span>
                  <b>{kes(tax)}</b>
                </div>
                {phase === 3 && (
                  <>
                    {line("Totals match records", "✓ Passed", true)}
                    {line("Duplicate sales", "✓ None", true)}
                    {line("Approved by your auto-file rule", "✓", true)}
                  </>
                )}
              </>
            )}
            {phase === 4 && (failed ? (
              <div className="tot-error" role="alert">
                KRA did not confirm the submission. No PRN was generated. Check the return status before submitting again.
              </div>
            ) : (
              <>
                <div className="tot-spin" />
                <p style={{ textAlign: "center" }}>Sending your return to iTax...</p>
              </>
            ))}
            {phase === 5 && (
              <>
                <div className="tot-prn">Example PRN</div>
                {line("Return", "✓ Submitted", true)}
                {line("Amount to pay", kes(tax))}
                {line("Pay by", "20 Jan 2027")}
              </>
            )}
            {phase === 6 && [["WhatsApp", "#e7f8ee"], ["Email", "#eef2ff"]].map(([channel, color], i) => (
              <div className="tot-msg" key={channel} style={{ background: color, animationDelay: `${i * 0.5}s` }}>
                <b>{channel} <span className="tot-ok">✓ Sent</span></b>
                <div>Your December turnover tax return is filed. Pay {kes(tax)} by 20 Jan 2027 using your PRN.</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Demo data only. Replace with real KRA checks and filing results.
const nilAccounts = [
  ["Family account", ["Mary Wanjiru", "Peter Kamau", "Grace Njeri", "Brian Mwangi", "Faith Akinyi"]],
  ["Accountant's clients", ["David Otieno", "Amina Hassan", "John Kiptoo", "Lucy Chebet", "Samuel Mutua"]],
  ["Cyber café customers", ["Kevin Omondi", "Mercy Atieno", "Ali Yusuf", "Joy Wambui", "Dennis Kibet"]],
] as const;
const nilStages = ["Link PINs", "Verify taxpayer", "Check obligation", "Check income", "File nil returns", "Receipts"];
// Which linked PIN fails which check
const noObligation = 4;
const hasIncome = 3;

function NilReturnDemo() {
  const [{ account, phase, linked }, setRun] = useState({ account: 0, phase: 0, linked: 0 });
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRun({ account: 0, phase: 5, linked: 5 });
      return;
    }
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      if (phase === 0 && linked < 5) setRun({ account, phase, linked: linked + 1 });
      else if (phase < 5) setRun({ account, phase: phase + 1, linked });
      else setRun({ account: (account + 1) % nilAccounts.length, phase: 0, linked: 0 });
    }, phase === 0 ? 900 : phase === 5 ? 5500 : 2800);
    return () => clearTimeout(t);
  }, [account, phase, linked, visible]);

  const people = nilAccounts[account][1];
  const status = (i: number) => {
    if (i === noObligation && phase >= 2) return ["No obligation", "#b45309"];
    if (i === hasIncome && phase >= 3) return ["Has income", "#b45309"];
    const label = ["Linked", "✓ Verified", "✓ Active", "✓ No income", "✓ Filed", "✓ Receipt sent"][phase];
    return [label, phase === 0 ? "#62626a" : "#15803d"];
  };
  const details = [
    [["PINs linked", `${linked} of 5`], ["Owner permission", "✓ Recorded for each PIN"]],
    [["KRA PINs", "✓ 5 verified"], ["Names", "✓ Match KRA records"], ["PIN status", "✓ Active"]],
    [["Income tax obligation", "Checked on all 5"], ["Ready to continue", "4 PINs"], ["Skipped", `${people[noObligation]}: no obligation`]],
    [["Year of income", "1 Jan – 31 Dec 2026"], ["No taxable income", "3 PINs"], ["Held back", `${people[hasIncome]}: income found`]],
    [["Nil returns submitted", "✓ 3"], ["Not filed", "2, for review"], ["Deadline", "30 Apr 2027"]],
    [["Receipts", "✓ Sent by WhatsApp and email"], ["Needs action", "2 account alerts"], ["Next year", "Checks run again in Jan 2028"]],
  ][phase];

  return (
    <div className="tot" ref={ref}>
      <div className="tot-bar">
        <b>Taxflow Live · Yearly nil returns</b>
        <div className="tot-src">
          {nilAccounts.map(([name], i) => (
            <span key={name} className={i === account ? "on" : ""}>{name}</span>
          ))}
        </div>
      </div>

      <div className="tot-steps" style={{ gridTemplateColumns: "repeat(6,1fr)" }}>
        {nilStages.map((name, i) => (
          <div key={name} className={`tot-step ${i < phase || phase === 5 ? "done" : i === phase ? "now" : ""}`}>
            <i>{i < phase || phase === 5 ? "✓" : i + 1}</i>
            {name}
          </div>
        ))}
      </div>

      <div className="tot-body">
        <div className="tot-box">
          <h4>Linked KRA PINs</h4>
          {people.slice(0, linked).map((name, i) => {
            const [label, color] = status(i);
            return (
              <div className="tot-sale" key={name}>
                <span className="tot-av">{name.split(" ").map((w) => w[0]).join("")}</span>
                <div>
                  {name}
                  <small>A00••••{i + 1}Z</small>
                </div>
                <b style={{ color, fontSize: 13 }}>{label}</b>
              </div>
            );
          })}
        </div>
        <div className="tot-wire">
          {visible && <span key={`${account}-${phase}-${linked}`} />}
        </div>
        <div className="tot-box">
          <h4>Taxflow Tax Engine<small>{nilStages[phase]}</small></h4>
          <div className="tot-view" key={`${account}-${phase}`}>
            {details.map(([label, value], i) => (
              <div className="tot-line" key={label} style={{ animationDelay: `${i * 0.4}s` }}>
                <span>{label}</span>
                <b style={{ whiteSpace: "normal" }}>{value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  // Fade each block up once as it scrolls into view.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = document.querySelectorAll<HTMLElement>(
      ".hero > div > *, .wf, .comm, .sec > h2, .sec > p, .sec > div > h2, .sec > div > p, .sec > div > ul, .sec > div > a.btn, .group, .three > div, .tot, .cta",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            observer.unobserve(el);
            el.style.opacity = "";
            el.animate(
              [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
              { duration: 600, delay: i * 90, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" },
            );
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((el) => {
      el.style.opacity = "0";
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      items.forEach((el) => (el.style.opacity = ""));
    };
  }, []);

  return (
    <div className={`tf ${inter.className}`}>
      <title>Taxflow – KRA tax tools and automation</title>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <header>
        <div className="w row between">
          <a href="#" className="logo">Taxflow.</a>
          <nav>
            {["Products", "Services", "Integrations", "eTIMS", "Resources", "Pricing", "Contact"].map((n) => (
              <a key={n} href="#">{n}</a>
            ))}
          </nav>
          <div className="row">
            <a href="#" className="btn signin">Sign in</a>
            <a href="#" className="btn dark">Get started</a>
          </div>
        </div>
      </header>

      <main className="w">
        <section className="hero">
          <div>
            <h1>
              Making everyday tax tasks easier through smart automation.
            </h1>
            <p className="muted">Automate your tax processes with TaxFlow Africa. Start with our free tools.</p>
            <div className="row">
              <a href="#" className="btn dark">Automate my taxes</a>
              <a href="#tools" className="btn line">Try free tax tools</a>
            </div>
          </div>
        </section>

        <Workflows />

        <div className="comm" aria-label="Our growing community">
          <span className="comm-label">OUR GROWING COMMUNITY</span>
          <div className="comm-track-wrap">
            <div className="comm-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="comm-group" aria-hidden={dup === 1}>
                  {community.map((name) => (
                    <span key={name} className="comm-item">{name}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="sec" id="tools">
          <h2>Tax services and tools</h2>
          <p className="muted sec-sub">Look up your PIN, check compliance and get KRA certificates.</p>
          <div className="groups">
            {toolGroups.map((group) => (
              <div key={group.heading} className="group">
                <h3>{group.heading}</h3>
                {group.tools.map((tool) => (
                  <a key={tool.title} href="#" className={tool.featured ? "tool featured" : "tool"}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={tool.icon} />
                    </svg>
                    <span className="tool-info">
                      <span className="tool-title">
                        {tool.title}
                        {tool.free && <span className="free">Free</span>}
                      </span>
                      <span className="tool-text">{tool.text}</span>
                      <span className="tool-action">{tool.action} →</span>
                    </span>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="sec">
          <h2>Automate your turnover tax filings</h2>
          <p className="muted sec-sub">Connect your sales records or upload your sales data. Taxflow tracks your sales, calculates your turnover tax, prepares and files your return, and automatically delivers your Payment Registration Number (PRN).</p>
          <TurnoverDemo />
        </section>

        <section className="sec nil-side">
          <div>
          <h2>Nil returns for up to 5 KRA PINs</h2>
          <p className="muted sec-sub">Link your family or clients to one Taxflow account. Every year, Taxflow checks each taxpayer and files a nil return only for those who qualify.</p>
          <p className="muted">Manage returns for your parents, partner, children with their own KRA PINs, or your clients, without logging in to iTax for each person.</p>
          <ul className="nil-points">
            <li><b>Link once.</b> Add up to 5 KRA PINs, each with the owner's permission.</li>
            <li><b>Checked before filing.</b> Taxflow verifies the PIN, the taxpayer name, the income tax obligation and any income.</li>
            <li><b>Filed on time.</b> Nil returns for 2026 are due by 30 April 2027.</li>
            <li><b>Kept informed.</b> Get receipts by WhatsApp or email, and an alert when a PIN needs your attention.</li>
          </ul>
          <a href="#" className="btn dark">Link your KRA PINs</a>
          </div>
          <NilReturnDemo />
        </section>

        <section className="sec">
          <h2>From idea to running workflow</h2>
          <div className="three">
            {steps.map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="cta">
          <h2>Put your tax on autopilot.</h2>
          <div className="row">
            <a href="#" className="btn">Start free</a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}