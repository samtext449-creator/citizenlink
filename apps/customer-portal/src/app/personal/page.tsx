import type { Metadata } from "next";
import { Figtree, Inter, JetBrains_Mono } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Taxflow – KRA tax tools and automation",
};

// icon, title, description, free
const tools = [
  ["s-find", "Find My KRA PIN", "Retrieve your KRA PIN instantly", true],
  ["s-shield", "Verify KRA PIN", "Confirm a KRA PIN is valid", false],
  [
    "s-list",
    "Check My Obligations",
    "View all your active tax obligations",
    false,
  ],
  [
    "s-award",
    "Verify KRA Certificates and Licenses",
    "Verify fake TCC and eTIMS invoice",
    false,
  ],
  [
    "s-exempt",
    "Tax Exemption Status",
    "Check if you are exempted from income tax",
    false,
  ],
  [
    "s-loc",
    "My Tax Station Office",
    "Find your assigned KRA tax station",
    false,
  ],
  [
    "s-cert",
    "Request KRA PIN Certificate",
    "Request and download your certificate",
    false,
  ],
] as const;

const soon = [
  "Check My Tax Compliance",
  "Nil Tax Automation",
  "Landlord Tax Management",
  "Verify Supplier",
];

const sales = [
  ["Sale 1041", "KES 2,350"],
  ["Sale 1042", "KES 780"],
  ["Sale 1043", "KES 5,120"],
  ["Sale 1044", "KES 1,200"],
];

const steps = [
  "Sales records validated",
  "Tax calculated: KES 6,000",
  "Return prepared",
  "Return filed with KRA",
  "PRN generated",
  "Taxpayer notified",
];

const css = `
:where(.tf) { line-height: normal; }
:where(.tf) svg { display: inline; vertical-align: baseline; }
body{margin:0}
a{text-decoration:none;color:inherit}
.w{max-width:1240px;margin:0 auto;padding:0 32px;box-sizing:border-box}
.hd{font-family:var(--font-figtree),sans-serif;font-weight:400;letter-spacing:-.025em;color:#0f1b33}
.mono{font:500 11.5px/1.3 var(--font-mono),monospace;letter-spacing:.08em;text-transform:uppercase}
.btn{display:inline-block;font-family:var(--font-figtree),sans-serif;font-weight:600;font-size:15px;padding:14px 24px;border-radius:10px}
.ink{background:#0f1b33;color:#fff}
.h2{margin:0;font-size:46px;line-height:1.08}
.p{margin:0;font-size:17px;line-height:1.65;color:#4b5873}
.tk{display:inline-flex;width:22px;height:22px;border-radius:50%;background:#dcf5e6;color:#16a34a;align-items:center;justify-content:center;font-size:13px;margin-right:9px}
.pill{display:inline-block;padding:5px 9px;border-radius:999px;font:500 11px var(--font-mono),monospace;letter-spacing:.05em;text-transform:uppercase}
.top{display:flex;justify-content:space-between;align-items:center}
.ci{flex:none;width:52px;height:52px;display:block}
.card{background:#fff;border:1px solid #e4e9f2;border-radius:20px;overflow:hidden}
.vis{height:230px;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
.mini{width:100%;background:#fff;border-radius:14px;padding:16px;box-shadow:0 8px 24px -8px rgba(15,27,51,.18);font-size:14px;box-sizing:border-box}
.sv{display:flex;flex-direction:column;gap:12px;padding:24px;border:1px solid #e4e9f2;border-radius:20px;background:#fff}
.sv h3{margin:0;font:600 18px var(--font-figtree),sans-serif;color:#0f1b33}
.sv p{margin:0;font-size:14.5px;line-height:1.55;color:#4b5873}
.sn{border:1.5px dashed #c9d2e3;border-radius:16px;padding:18px 20px}
.sn div{font:600 16px var(--font-figtree),sans-serif;margin-top:10px;color:#33415c}
.ql{padding:18px 0;border-top:1px solid #e4e9f2;display:flex;justify-content:space-between;gap:12px}
.ql b{font:600 16px var(--font-figtree),sans-serif}.ql span span{font-size:14px;color:#5b6a86}.ql a{font-weight:500;white-space:nowrap}
.ft a{display:block;margin-top:12px;color:#4b5873;font-size:15px}
@media (max-width:900px){.navl,.rl{display:none!important}.h1{font-size:42px!important}.h2{font-size:32px}.c3,.c4,.c5,.c2{grid-template-columns:1fr!important}}
.cs{display:grid;grid-template-columns:216px 1fr;background:#fff;border:1px solid #dfe3ea;border-radius:14px;box-shadow:0 30px 70px -30px rgba(15,27,51,.25);overflow:hidden;text-align:left}
.sb{background:#fafbfc;border-right:1px solid #e6e9ef;padding:18px 12px;display:flex;flex-direction:column;gap:2px}
.sbn{display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:8px;font-size:14px;color:#46525f}
.sbn.on{background:#eceff4;color:#0f1b33;font-weight:500}
.sbn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.bar{height:56px;border-bottom:1px solid #e6e9ef;display:flex;align-items:center;justify-content:space-between;padding:0 28px;font-size:14px;color:#5b6a86}
.srch{border:1px solid #dfe3ea;border-radius:8px;padding:8px 14px;width:220px;color:#8a96ad;font-size:14px}
.tb{display:grid;grid-template-columns:2.1fr 1.5fr 1fr 84px;gap:16px;align-items:center;padding:0 16px;font-size:14px}
.tb.h{height:38px;color:#5b6a86;border-top:1px solid #e6e9ef;border-bottom:1px solid #e6e9ef;background:#fafbfc}
.tb.r{height:56px;border-bottom:1px solid #eef1f5}
.tb.r.sel{background:#f4f7fc;box-shadow:inset 3px 0 0 #0f1b33}
.tb b{font-weight:500;color:#0f1b33}
.tb span.g{color:#5b6a86}
.ds{border-left:1px solid #e6e9ef;padding:24px;background:#fff}
.tm{list-style:none;margin:18px 0 0;padding:0}
.tm li{position:relative;padding:0 0 18px 30px;display:flex;justify-content:space-between;gap:10px;font-size:14px}
.tm li:before{content:"";position:absolute;left:9px;top:22px;bottom:2px;width:1px;background:#dfe3ea}
.tm li:last-child:before{display:none}
.tm i{position:absolute;left:0;top:0;width:19px;height:19px;border-radius:50%;background:#e1f6e8;color:#0f6b3a;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center}
.tm i.sk{background:#eef1f6;color:#5b6a86}
.tm span{color:#5b6a86;font:500 11.5px var(--font-mono),monospace;white-space:nowrap}
@media (max-width:900px){.cs{grid-template-columns:1fr}.sb{display:none}.mn{grid-template-columns:1fr!important}.tb{grid-template-columns:1.6fr 1fr}.tb>:nth-child(2),.tb>:nth-child(3){display:none}.srch{display:none}.ds{border-left:0;border-top:1px solid #e6e9ef}}
@keyframes e1{0%,29%{opacity:0;transform:translateY(8px)}31%,100%{opacity:1;transform:none}}@keyframes e2{0%,32%{opacity:0;transform:translateY(8px)}34%,100%{opacity:1;transform:none}}@keyframes e3{0%,35%{opacity:0;transform:translateY(8px)}37%,100%{opacity:1;transform:none}}@keyframes e4{0%,38%{opacity:0;transform:translateY(8px)}40%,100%{opacity:1;transform:none}}@keyframes e5{0%,41%{opacity:0;transform:translateY(8px)}43%,100%{opacity:1;transform:none}}@keyframes e6{0%,52%{opacity:0;transform:translateY(8px)}54%,100%{opacity:1;transform:none}}@keyframes e7{0%,54%{opacity:0;transform:translateY(8px)}56%,100%{opacity:1;transform:none}}@keyframes e8{0%,56%{opacity:0;transform:translateY(8px)}58%,100%{opacity:1;transform:none}}@keyframes e9{0%,76%{opacity:0;transform:translateY(8px)}78%,100%{opacity:1;transform:none}}@keyframes e10{0%,80%{opacity:0;transform:translateY(8px)}82%,100%{opacity:1;transform:none}}@keyframes e11{0%,84%{opacity:0;transform:translateY(8px)}86%,100%{opacity:1;transform:none}}@keyframes e12{0%,88%{opacity:0;transform:translateY(8px)}90%,100%{opacity:1;transform:none}}@keyframes e13{0%,92%{opacity:0;transform:translateY(8px)}94%,100%{opacity:1;transform:none}}@keyframes e14{0%,94%{opacity:0;transform:translateY(8px)}96%,100%{opacity:1;transform:none}}@keyframes e15{0%,72%{opacity:0;transform:translateY(8px)}75%,100%{opacity:1;transform:none}}@keyframes e16{0%,18%{opacity:0;transform:translateY(8px)}20%,100%{opacity:1;transform:none}}.e{opacity:0;animation:26s infinite}.e1{animation-name:e1}.e2{animation-name:e2}.e3{animation-name:e3}.e4{animation-name:e4}.e5{animation-name:e5}.e6{animation-name:e6}.e7{animation-name:e7}.e8{animation-name:e8}.e9{animation-name:e9}.e10{animation-name:e10}.e11{animation-name:e11}.e12{animation-name:e12}.e13{animation-name:e13}.e14{animation-name:e14}.e15{animation-name:e15}.e16{animation-name:e16}@keyframes sc1{0%,25%{opacity:1}27%,100%{opacity:0}}.s1{animation:sc1 26s infinite}@keyframes t1{0%,25%{color:#0f1b33;box-shadow:inset 0 -2px #0f1b33}27%,100%{color:#8a96ad;box-shadow:inset 0 -2px transparent}}.t1{animation:t1 26s infinite}@keyframes sc2{0%,25%{opacity:0}27%,49%{opacity:1}51%,100%{opacity:0}}.s2{animation:sc2 26s infinite}@keyframes t2{0%,25%{color:#8a96ad;box-shadow:inset 0 -2px transparent}27%,49%{color:#0f1b33;box-shadow:inset 0 -2px #0f1b33}51%,100%{color:#8a96ad;box-shadow:inset 0 -2px transparent}}.t2{animation:t2 26s infinite}@keyframes sc3{0%,49%{opacity:0}51%,69%{opacity:1}71%,100%{opacity:0}}.s3{animation:sc3 26s infinite}@keyframes t3{0%,49%{color:#8a96ad;box-shadow:inset 0 -2px transparent}51%,69%{color:#0f1b33;box-shadow:inset 0 -2px #0f1b33}71%,100%{color:#8a96ad;box-shadow:inset 0 -2px transparent}}.t3{animation:t3 26s infinite}@keyframes sc4{0%,69%{opacity:0}71%,97%{opacity:1}99%,100%{opacity:0}}.s4{animation:sc4 26s infinite}@keyframes t4{0%,69%{color:#8a96ad;box-shadow:inset 0 -2px transparent}71%,97%{color:#0f1b33;box-shadow:inset 0 -2px #0f1b33}99%,100%{color:#8a96ad;box-shadow:inset 0 -2px transparent}}.t4{animation:t4 26s infinite}@keyframes ty{0%,3%{width:0}15%,100%{width:100%}}
@keyframes bl{0%,100%{border-right-color:#0f1b33}50%{border-right-color:transparent}}
@keyframes dr{0%,44%{opacity:1}46%,100%{opacity:0}}@keyframes rd{0%,44%{opacity:0}46%,100%{opacity:1}}
@keyframes ru{0%,93%{opacity:1}95%,100%{opacity:0}}@keyframes dn{0%,93%{opacity:0}95%,100%{opacity:1}}
@keyframes cb{0%,65%{opacity:1}67%,100%{opacity:0}}@keyframes cf{0%,65%{opacity:0}67%,100%{opacity:1}}
@keyframes tg{0%,60%{background:#cdd5e2}62%,100%{background:#0f1b33}}@keyframes kn{0%,60%{left:2px}62%,100%{left:22px}}
@keyframes pb{0%,76%{width:0}94%,100%{width:100%}}
@keyframes nr{0%,72%{background:#eaf1ff}85%,100%{background:#f4f7fc}}
@keyframes t1w{from{width:0}to{width:100%}}@keyframes t2w{from{width:0;border-right-color:#0f1b33}to{width:100%;border-right-color:#0f1b33}}
@keyframes hide{to{border-right-color:transparent}}@keyframes fi{to{opacity:1}}
.tp{position:relative;display:inline-block}.gh{visibility:hidden;white-space:nowrap}
.ov{position:absolute;left:0;top:0;height:100%;overflow:hidden;white-space:nowrap;width:0;border-right:3px solid #0f1b33}
.ty1{animation:t1w 1.5s steps(27) .4s forwards,hide .01s 1.95s forwards}
.ty2{border-right-color:transparent;animation:t2w 1.1s steps(18) 2s forwards,bl .9s step-end 3.1s infinite}
.fi{opacity:0;animation:fi .8s 2.8s forwards}
.stage{position:relative;height:520px}
.sc{position:absolute;left:0;right:0;top:0;bottom:0;padding:28px;box-sizing:border-box;opacity:0}
.sub{font-size:14px;color:#5b6a86;margin-top:4px}
.comp{margin-top:26px;border:1px solid #dfe3ea;border-radius:14px;padding:22px 24px;background:#fff;box-shadow:0 1px 2px rgba(15,27,51,.04)}
.pr{margin-top:16px;font-size:20px;min-height:32px;color:#0f1b33}
.pr .ov{border-right-width:2px;animation:ty 26s steps(67) infinite,bl .9s step-end infinite}
.cp{display:inline-block;border:1px solid #dfe3ea;border-radius:999px;padding:7px 13px;font-size:13px;color:#4b5873;margin:0 8px 8px 0}
.rw{display:flex;align-items:center;gap:14px;border:1px solid #e2e6ee;border-radius:12px;padding:11px 16px;margin-bottom:10px;background:#fff}
.rw .tl{flex:none;width:40px;height:40px;border-radius:10px;background:#eef1f6;display:flex;align-items:center;justify-content:center;color:#0f1b33}
.rw svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.rw b{font-weight:500;font-size:15px}.rw small{display:block;font-size:13px;color:#5b6a86;margin-top:2px}.rw .mono{margin-left:auto;color:#8a96ad;font-size:10.5px}
.fld{margin-bottom:16px}.fld label{display:block;font:500 11.5px var(--font-mono),monospace;letter-spacing:.06em;text-transform:uppercase;color:#5b6a86;margin-bottom:8px}
.fld div{border:1px solid #cdd5e0;border-radius:10px;padding:12px 14px;font-size:15px;background:#fff}
.tgl{position:relative;width:44px;height:24px;border-radius:12px;background:#cdd5e2;animation:tg 26s infinite}
.tgl i{position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;animation:kn 26s infinite;box-shadow:0 1px 2px rgba(0,0,0,.25)}
.tab{padding:0 12px;line-height:56px;font-size:13px;color:#8a96ad}
.pbt{height:3px;border-radius:2px;background:#e4e8f0;margin-top:14px}.pbf{height:3px;border-radius:2px;background:#0f1b33;width:0;animation:pb 26s infinite}
.x{position:absolute;left:0;top:0;display:flex;align-items:center;gap:8px;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.ov{width:100%!important;animation:none!important;border-right-color:transparent!important}.fi{opacity:1;animation:none}.sc{animation:none;opacity:0}.s4{opacity:1}.e{opacity:1;animation:none;transform:none}.ru,.dr{opacity:0;animation:none}.dn,.rd{opacity:1;animation:none}.pbf{animation:none;width:100%}.tgl,.tgl i{animation:none}}
.hx{padding-top:104px}
.hx h1{margin:0;font-weight:500;font-size:76px;line-height:1.02;letter-spacing:-.035em}
.hx h1 .hx-line{display:block}
.hx h1 .gh,.hx h1 .ov{padding-right:.06em}
.hx h1 .l2{color:#8791a5}
.hx h1 .tp{padding-bottom:.14em;margin-bottom:-.14em}
.l1 .ov{animation:t1w 1.3s steps(18) .3s forwards,hide .01s 1.6s forwards}
.l2 .ov{border-right-color:transparent;animation:t2w 1.3s steps(18) 1.7s forwards,bl .9s step-end 3s infinite}
.hx-row{display:flex;flex-wrap:wrap;gap:24px;justify-content:space-between;align-items:center;margin-top:36px}
.hx-row p{margin:0;font-size:19px;color:#4b5873}
.hx-cta{display:flex;flex-wrap:wrap;gap:12px}
.btn{border-radius:6px}
.hx-ghost{border:1px solid #d5dbe6}
.cs{border-radius:8px;box-shadow:none}
.hx-sec{padding-top:112px;scroll-margin-top:72px}
.hx-sec h2{margin-bottom:32px}
.hx-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:#e4e8f0;border:1px solid #e4e8f0;border-radius:8px;overflow:hidden}
.hx-tools>*{display:flex;flex-direction:column;background:#fff;padding:24px}
.hx-tools>a:hover{background:#f7f9fd}
.hx-tools>a:focus-visible{outline-offset:-3px}
.hx-tools svg{width:36px;height:36px}
.hx-tools .pill{background:#e0f2fe;color:#0369a1}
.hx-tools b{margin-top:20px;font:600 16px var(--font-figtree),sans-serif}
.hx-tools small{margin-top:6px;font-size:14px;line-height:1.5;color:#5b6a86}
.hx-tools>div{background:#fafbfc}
.hx-tools>div b{margin-top:0}
@media (max-width:900px){.hx-tools{grid-template-columns:1fr 1fr}}
@media (max-width:600px){.hx{padding-top:56px}.hx-tools{grid-template-columns:1fr}}
.tot-lead{max-width:640px;margin:-16px 0 32px}
.tot{max-width:1176px;margin:0 auto}
.tot .a{opacity:0;animation:16s infinite}
@keyframes a1{0%,4%{opacity:0;transform:translateY(6px)}7%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a1{animation-name:a1}@keyframes a2{0%,10%{opacity:0;transform:translateY(6px)}13%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a2{animation-name:a2}@keyframes a3{0%,16%{opacity:0;transform:translateY(6px)}19%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a3{animation-name:a3}@keyframes a4{0%,22%{opacity:0;transform:translateY(6px)}25%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a4{animation-name:a4}@keyframes a5{0%,28%{opacity:0;transform:translateY(6px)}31%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a5{animation-name:a5}@keyframes a6{0%,36%{opacity:0;transform:translateY(6px)}39%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a6{animation-name:a6}@keyframes a7{0%,44%{opacity:0;transform:translateY(6px)}47%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a7{animation-name:a7}@keyframes a8{0%,52%{opacity:0;transform:translateY(6px)}55%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a8{animation-name:a8}@keyframes a9{0%,60%{opacity:0;transform:translateY(6px)}63%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a9{animation-name:a9}@keyframes a10{0%,68%{opacity:0;transform:translateY(6px)}71%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a10{animation-name:a10}@keyframes a11{0%,75%{opacity:0;transform:translateY(6px)}78%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a11{animation-name:a11}@keyframes a12{0%,81%{opacity:0;transform:translateY(8px)}84%,96%{opacity:1;transform:none}100%{opacity:0}}.tot .a12{animation-name:a12}
@keyframes totbar{0%,34%{width:0}76%,96%{width:100%}100%{width:0}}
@keyframes totrun{0%,76%{opacity:1}78%,98%{opacity:0}100%{opacity:1}}
@keyframes totdone{0%,76%{opacity:0}78%,98%{opacity:1}100%{opacity:0}}
.tot-logo{font-size:20px;font-weight:600;padding:2px 12px 16px}.tot-logo span{color:#1f4fd8}
.tot .bar b{color:#0f1b33;font-weight:500}
.tot-live{display:flex;align-items:center;gap:8px;color:#0f6b3a;font-size:13px}.tot-live:before{content:"";width:8px;height:8px;border-radius:50%;background:#22c55e}
.tot-main{display:grid;grid-template-columns:1.5fr 1fr}
.tot-main>div{min-width:0}
.tot-head{padding:22px 16px 16px}.tot-head b{display:block;font-size:22px}.tot-head small{display:block;margin-top:4px;font-size:14px;color:#5b6a86}
.tot-r{display:grid;grid-template-columns:1fr 1fr 70px;gap:12px;align-items:center;height:48px;padding:0 16px;border-bottom:1px solid #eef1f5;font-size:14px}
.tot-r.h{height:36px;border-top:1px solid #e6e9ef;background:#fafbfc;color:#5b6a86;font-size:11px}
.tot-r .pill{justify-self:start;background:#e1f6e8;color:#0f6b3a}
.tot-r.sum{background:#f4f7fc;font-weight:600}
.tot-note{margin:16px;border:1px solid #bfe8cf;background:#f3fcf6;border-radius:8px;padding:14px 16px;font-size:14px}
.tot-note p{margin:4px 0 0;color:#4b5873}
.tot .ds b.hd{font-size:18px;font-weight:500}
.tot-state{position:relative;width:96px;height:22px}
.tot-state .pill{position:absolute;right:0;top:0}
.tot-state .run{background:#fdf1d8;color:#8a5a00;animation:totrun 16s infinite}
.tot-state .done{background:#e1f6e8;color:#0f6b3a;opacity:0;animation:totdone 16s infinite}
.tot-bar{height:3px;background:#0f1b33;width:0;animation:totbar 16s infinite}
.tot-foot{margin:12px 0 0;font-size:13px;color:#5b6a86}
@media (max-width:900px){.tot .ds{border-left:0;border-top:1px solid #e6e9ef}}
@media (prefers-reduced-motion:reduce){.tot .a{opacity:1;animation:none}.tot-state .run{display:none}.tot-state .done{opacity:1;animation:none}.tot-bar{animation:none;width:100%}}
html{scroll-behavior:smooth}
.navl a,.ft a{transition:color .15s}.navl a:hover,.ft a:hover{color:#1f4fd8}
.btn{transition:background-color .15s,border-color .15s}.btn.ink:hover{background:#22345c}.hx-ghost:hover{border-color:#0f1b33}
a:focus-visible{outline:2px solid #1f4fd8;outline-offset:2px}
.w>*,.c2>*,.c3>*,.c4>*,.cs>*,.hx-grid>*{min-width:0}
@media (max-width:600px){.w{padding:0 20px}.bar{padding:0 12px}.bar>span:first-child{display:none}.tab{padding:0 8px;font-size:12px}.stage{height:640px}.sc{padding:18px;overflow:hidden}.sc.s3>div:last-child{grid-template-columns:1fr!important}.sc.s3>div:last-child>div:last-child{display:none}.pr .gh,.pr .ov{white-space:normal}.pr .ov{animation:none;width:100%;border:0}.tb{padding:0 12px}.btn{padding:12px 18px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media (max-width:600px){.w.hx{padding-top:48px}.hx h1{font-size:min(46px,10.4vw)}}
`;

export default function Page() {
  return (
    <div
      className={`tf ${figtree.variable} ${inter.variable} ${mono.variable}`}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <svg
        width="0"
        height="0"
        style={{ position: "absolute" }}
        aria-hidden="true"
      >
        <defs>
          <symbol id="s-find" viewBox="-46 -46 92 92">
            <circle r="46" fill="#0ea5e9" />
            <circle
              cx="-3"
              cy="-3"
              r="13"
              fill="none"
              stroke="#fff"
              strokeWidth="5"
            />
            <path
              d="M7 7L19 19"
              stroke="#fff"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </symbol>
          <symbol id="s-shield" viewBox="-46 -46 92 92">
            <circle r="46" fill="#7c4dff" />
            <path
              d="M0-21L17-13V3C17 13 9 20 0 24-9 20-17 13-17 3V-13Z"
              fill="#fff"
            />
            <path
              d="M-8 2L-2 8 9-6"
              fill="none"
              stroke="#7c4dff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
          <symbol id="s-list" viewBox="-46 -46 92 92">
            <circle r="46" fill="#16a34a" />
            <rect x="-15" y="-20" width="30" height="40" rx="4" fill="#fff" />
            <path
              d="M-8-8H8M-8 0H8M-8 8H2"
              stroke="#16a34a"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </symbol>
          <symbol id="s-award" viewBox="-46 -46 92 92">
            <circle r="46" fill="#e11d48" />
            <circle cy="-6" r="13" fill="#fff" />
            <path d="M-9 4L-13 22 0 15 13 22 9 4Z" fill="#fff" />
          </symbol>
          <symbol id="s-exempt" viewBox="-46 -46 92 92">
            <circle r="46" fill="#f59e0b" />
            <path
              d="M0-21L17-13V3C17 13 9 20 0 24-9 20-17 13-17 3V-13Z"
              fill="#fff"
            />
            <path
              d="M-6 6L6-6M-5-5h1M5 5h1"
              stroke="#f59e0b"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </symbol>
          <symbol id="s-loc" viewBox="-46 -46 92 92">
            <circle r="46" fill="#0e9488" />
            <path
              d="M0 22S-15 8-15-4A15 15 0 0 1 15-4C15 8 0 22 0 22Z"
              fill="#fff"
            />
            <circle cy="-4" r="5.5" fill="#0e9488" />
          </symbol>
          <symbol id="s-cert" viewBox="-46 -46 92 92">
            <circle r="46" fill="#4f46e5" />
            <path d="M-13-21H5L15-11V21H-13Z" fill="#fff" />
            <path
              d="M1 -2V12M-5 7L1 13L7 7"
              fill="none"
              stroke="#4f46e5"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </symbol>
        </defs>
      </svg>
      <div
        style={{
          width: "100%",
          background: "#fff",
          fontFamily: "var(--font-inter),sans-serif",
          color: "#0f1b33",
        }}
      >
        {/* NAV */}
        <div
          style={{
            position: "sticky",
            top: "0",
            zIndex: "5",
            background: "rgba(255,255,255,.92)",
            borderBottom: "1px solid #eef1f6",
          }}
        >
          <div className="w top" style={{ height: "72px" }}>
            <a href="#" className="hd" style={{ fontSize: "26px" }}>
              Taxflow
              <span style={{ color: "#1f4fd8" }}>.</span>
            </a>
            <nav
              className="navl"
              style={{
                display: "flex",
                gap: "30px",
                fontSize: "15px",
                color: "#33415c",
                fontWeight: "500",
              }}
            >
              <a href="#">Products</a>
              <a href="#">Services</a>
              <a href="#">Integrations</a>
              <a href="#">eTIMS</a>
              <a href="#">Resources</a>
              <a href="#">Pricing</a>
              <a href="#">Contact</a>
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <a
                href="#"
                style={{
                  fontSize: "15px",
                  fontWeight: "500",
                  color: "#33415c",
                  marginRight: "8px",
                }}
              >
                Log in
              </a>
              <a href="#" className="btn ink" style={{ padding: "11px 20px" }}>
                Get started free
              </a>
            </div>
          </div>
        </div>
        {/* HERO */}
        <section className="w hx">
          <h1 className="hd" aria-label="Automate your tax. Run your business.">
            {["Automate your tax.", "Run your business."].map((line, i) => (
              <span
                key={line}
                className={`hx-line l${i + 1}`}
                aria-hidden="true"
              >
                <span className="tp">
                  <span className="gh">{line}</span>
                  <span className="ov">{line}</span>
                </span>
              </span>
            ))}
          </h1>
          <div className="hx-row">
            <p>
              Taxflow files your KRA returns on schedule. Start with our free
              tools.
            </p>
            <div className="hx-cta">
              <a href="#" className="btn ink">
                Find my KRA PIN <span aria-hidden="true">→</span>
              </a>
              <a href="#tools" className="btn hx-ghost">
                See all tools
              </a>
            </div>
          </div>
        </section>

        {/* PRODUCT CONSOLE (looping demo) */}
        <div className="w" style={{ paddingTop: "64px" }}>
          <div className="cs" style={{ maxWidth: "1176px", margin: "0 auto" }}>
            <div className="sb">
              <div
                className="hd"
                style={{
                  fontSize: "20px",
                  fontWeight: "600",
                  padding: "2px 12px 16px",
                }}
              >
                Taxflow
                <span style={{ color: "#1f4fd8" }}>.</span>
              </div>
              <div className="sbn">
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="4" width="7" height="7" rx="1.5" />
                  <rect x="13" y="4" width="7" height="7" rx="1.5" />
                  <rect x="4" y="13" width="7" height="7" rx="1.5" />
                  <rect x="13" y="13" width="7" height="7" rx="1.5" />
                </svg>
                Overview
              </div>
              <div className="sbn on">
                <svg viewBox="0 0 24 24">
                  <circle cx="6" cy="6" r="2" />
                  <circle cx="18" cy="6" r="2" />
                  <circle cx="12" cy="19" r="2" />
                  <path d="M6 8v2a4 4 0 004 4h4a4 4 0 004-4V8M12 14v3" />
                </svg>
                Workflows
              </div>
              <div className="sbn">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M10 8l6 4-6 4z" />
                </svg>
                Runs
              </div>
              <div className="sbn">
                <svg viewBox="0 0 24 24">
                  <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                Verifications
              </div>
              <div className="sbn">
                <svg viewBox="0 0 24 24">
                  <path d="M5 4h14v16H5z" />
                  <path d="M9 9h6M9 13h6M9 17h3" />
                </svg>
                Audit log
              </div>
              <div className="sbn">
                <svg viewBox="0 0 24 24">
                  <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
                </svg>
                Integrations
              </div>
              <div
                className="mono"
                style={{
                  marginTop: "auto",
                  padding: "14px 12px 0",
                  color: "#8a96ad",
                  fontSize: "10.5px",
                }}
              >
                Sample workspace
              </div>
            </div>
            <div>
              <div className="bar">
                <span>
                  Workspace <span style={{ margin: "0 6px" }}>/</span>{" "}
                  <b style={{ color: "#0f1b33", fontWeight: "500" }}>
                    Workflows
                  </b>
                </span>
                <span style={{ display: "flex" }}>
                  <span className="tab t1">1 Describe</span>
                  <span className="tab t2">2 Review</span>
                  <span className="tab t3">3 Set up</span>
                  <span className="tab t4">4 Run</span>
                </span>
              </div>
              <div className="stage">
                <div className="sc s1">
                  <div
                    className="hd"
                    style={{ fontSize: "24px", fontWeight: "500" }}
                  >
                    New workflow
                  </div>
                  <div className="sub">
                    Describe what should happen. Solora AI drafts the steps.
                  </div>
                  <div className="comp">
                    <span
                      className="pill"
                      style={{ background: "#efe9ff", color: "#6a3df0" }}
                    >
                      ✦ Solora AI
                    </span>
                    <div className="pr">
                      <span className="tp">
                        <span className="gh">
                          Every month, file my nil return and send the receipt
                          to my WhatsApp
                        </span>
                        <span className="ov">
                          Every month, file my nil return and send the receipt
                          to my WhatsApp
                        </span>
                      </span>
                    </div>
                    <div className="top" style={{ marginTop: "30px" }}>
                      <span
                        className="mono e e16"
                        style={{
                          color: "#5b6a86",
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                        }}
                      >
                        <i
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: "#7c4dff",
                          }}
                        />
                        Drafting steps…
                      </span>
                      <span
                        className="ink"
                        style={{
                          borderRadius: "8px",
                          padding: "10px 18px",
                          fontSize: "14px",
                          fontWeight: "500",
                        }}
                      >
                        Build workflow
                      </span>
                    </div>
                  </div>
                  <div style={{ marginTop: "22px" }}>
                    <span className="cp">Nil return automation</span>
                    <span className="cp">Receipt delivery</span>
                    <span className="cp">Obligation alerts</span>
                  </div>
                </div>
                <div className="sc s2">
                  <div className="top">
                    <div>
                      <div
                        className="hd"
                        style={{ fontSize: "24px", fontWeight: "500" }}
                      >
                        Review the steps
                      </div>
                      <div
                        className="sub"
                        style={{ position: "relative", height: "20px" }}
                      >
                        <span
                          className="x"
                          style={{ animation: "dr 26s infinite" }}
                        >
                          <i
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              background: "#7c4dff",
                            }}
                          />
                          Solora is drafting…
                        </span>
                        <span
                          className="x"
                          style={{
                            opacity: "0",
                            color: "#0f6b3a",
                            animation: "rd 26s infinite",
                          }}
                        >
                          <i
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              background: "#22c55e",
                            }}
                          />
                          5 steps ready
                        </span>
                      </div>
                    </div>
                    <span
                      className="pill"
                      style={{ background: "#eef1f6", color: "#5b6a86" }}
                    >
                      Draft
                    </span>
                  </div>
                  <div style={{ marginTop: "22px" }}>
                    <div className="rw e e1">
                      <span className="tl">
                        <svg viewBox="0 0 24 24">
                          <rect x="4" y="5" width="16" height="15" rx="3" />
                          <path d="M4 10h16M8 3v4M16 3v4" />
                        </svg>
                      </span>
                      <div>
                        <b>Schedule</b>
                        <small>Monthly, 1st of the month, 08:00 EAT</small>
                      </div>
                      <span className="mono">Trigger</span>
                    </div>
                    <div className="rw e e2">
                      <span className="tl">
                        <svg viewBox="0 0 24 24">
                          <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" />
                          <path d="M9 12l2 2 4-4" />
                        </svg>
                      </span>
                      <div>
                        <b>Verify PIN</b>
                        <small>Solora AI checks the PIN status</small>
                      </div>
                      <span className="mono">Verify</span>
                    </div>
                    <div className="rw e e3">
                      <span className="tl">
                        <svg viewBox="0 0 24 24">
                          <circle cx="6" cy="6" r="2" />
                          <circle cx="18" cy="6" r="2" />
                          <circle cx="12" cy="19" r="2" />
                          <path d="M6 8v2a4 4 0 004 4h4a4 4 0 004-4V8M12 14v3" />
                        </svg>
                      </span>
                      <div>
                        <b>Check obligations</b>
                        <small>Branch if anything is still open</small>
                      </div>
                      <span className="mono">Branch</span>
                    </div>
                    <div className="rw e e4">
                      <span className="tl">
                        <svg viewBox="0 0 24 24">
                          <path d="M7 3h7l4 4v14H7z" />
                          <path d="M14 3v4h4M10 14l2 2 3-4" />
                        </svg>
                      </span>
                      <div>
                        <b>File nil return</b>
                        <small>Submit to KRA iTax</small>
                      </div>
                      <span className="mono">Action</span>
                    </div>
                    <div className="rw e e5">
                      <span className="tl">
                        <svg viewBox="0 0 24 24">
                          <path d="M4 12L20 4l-4 16-4-7z" />
                        </svg>
                      </span>
                      <div>
                        <b>Send receipt</b>
                        <small>Deliver on WhatsApp</small>
                      </div>
                      <span className="mono">Notify</span>
                    </div>
                  </div>
                </div>
                <div className="sc s3">
                  <div
                    className="hd"
                    style={{ fontSize: "24px", fontWeight: "500" }}
                  >
                    Set it up
                  </div>
                  <div className="sub">
                    Choose when it runs and where the receipt goes.
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.15fr .85fr",
                      gap: "28px",
                      marginTop: "24px",
                    }}
                  >
                    <div>
                      <div className="fld e e6">
                        <label>Schedule</label>
                        <div>Monthly · 1st of the month · 08:00 EAT</div>
                      </div>
                      <div className="fld e e7">
                        <label>Send receipt to</label>
                        <div>WhatsApp · 07•• ••• 123</div>
                      </div>
                      <div className="fld e e8">
                        <label>If a step fails</label>
                        <div>Email me · you@example.com</div>
                      </div>
                      <div className="top" style={{ marginTop: "22px" }}>
                        <span
                          className="top"
                          style={{ gap: "12px", justifyContent: "flex-start" }}
                        >
                          <span className="tgl">
                            <i />
                          </span>
                          <b style={{ fontWeight: "500", fontSize: "15px" }}>
                            Activate workflow
                          </b>
                        </span>{" "}
                        <span
                          style={{
                            position: "relative",
                            width: "132px",
                            height: "40px",
                          }}
                        >
                          <span
                            className="ink"
                            style={{
                              position: "absolute",
                              inset: "0",
                              borderRadius: "8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "14px",
                              fontWeight: "500",
                              animation: "cb 26s infinite",
                            }}
                          >
                            Activate
                          </span>
                          <span
                            style={{
                              position: "absolute",
                              inset: "0",
                              borderRadius: "8px",
                              background: "#e1f6e8",
                              color: "#0f6b3a",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "14px",
                              fontWeight: "500",
                              opacity: "0",
                              animation: "cf 26s infinite",
                            }}
                          >
                            Activated ✓
                          </span>
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        border: "1px solid #e2e6ee",
                        borderRadius: "14px",
                        padding: "20px",
                        alignSelf: "start",
                        background: "#fafbfc",
                      }}
                    >
                      <span className="mono" style={{ color: "#5b6a86" }}>
                        Summary
                      </span>
                      <div
                        className="top"
                        style={{ marginTop: "14px", fontSize: "14px" }}
                      >
                        <span style={{ color: "#5b6a86" }}>Steps</span>
                        <b style={{ fontWeight: "500" }}>5</b>
                      </div>
                      <div
                        className="top"
                        style={{ marginTop: "10px", fontSize: "14px" }}
                      >
                        <span style={{ color: "#5b6a86" }}>Runs</span>
                        <b style={{ fontWeight: "500" }}>Monthly</b>
                      </div>
                      <div
                        className="top"
                        style={{ marginTop: "10px", fontSize: "14px" }}
                      >
                        <span style={{ color: "#5b6a86" }}>Delivery</span>
                        <b style={{ fontWeight: "500" }}>WhatsApp</b>
                      </div>
                      <div
                        className="top"
                        style={{ marginTop: "10px", fontSize: "14px" }}
                      >
                        <span style={{ color: "#5b6a86" }}>On failure</span>
                        <b style={{ fontWeight: "500" }}>Email</b>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="sc s4" style={{ padding: "0" }}>
                  <div
                    className="mn"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.6fr 1fr",
                      height: "100%",
                    }}
                  >
                    <div style={{ padding: "26px 0 0" }}>
                      <div className="top" style={{ padding: "0 16px 20px" }}>
                        <div>
                          <div
                            className="hd"
                            style={{ fontSize: "24px", fontWeight: "500" }}
                          >
                            Workflows
                          </div>
                          <div className="sub">
                            Automations that run on a schedule or on an event.
                          </div>
                        </div>
                      </div>
                      <div className="tb h mono" style={{ fontSize: "11px" }}>
                        <span>Name</span>
                        <span>Trigger</span>
                        <span>Last run</span>
                        <span>Status</span>
                      </div>
                      <div
                        className="tb r sel e e15"
                        style={{
                          animationName: "e15,nr",
                          animationDuration: "26s,26s",
                        }}
                      >
                        <b>Nil return · Monthly</b>
                        <span className="g">1st of month, 08:00</span>
                        <span
                          className="g"
                          style={{ position: "relative", height: "20px" }}
                        >
                          <span
                            className="x ru"
                            style={{
                              animation: "ru 26s infinite",
                              color: "#8a5a00",
                            }}
                          >
                            Running…
                          </span>
                          <span
                            className="x dn"
                            style={{
                              opacity: "0",
                              animation: "dn 26s infinite",
                            }}
                          >
                            Just now
                          </span>
                        </span>
                        <span
                          className="pill"
                          style={{
                            background: "#e1f6e8",
                            color: "#0f6b3a",
                            justifySelf: "start",
                          }}
                        >
                          Active
                        </span>
                      </div>
                      <div className="tb r">
                        <b>Obligation alerts</b>
                        <span className="g">Mondays, 07:30</span>
                        <span className="g">14 Dec 2026</span>
                        <span
                          className="pill"
                          style={{
                            background: "#e1f6e8",
                            color: "#0f6b3a",
                            justifySelf: "start",
                          }}
                        >
                          Active
                        </span>
                      </div>
                      <div className="tb r">
                        <b>Receipt delivery</b>
                        <span className="g">When a return is filed</span>
                        <span className="g">1 Dec 2026</span>
                        <span
                          className="pill"
                          style={{
                            background: "#e1f6e8",
                            color: "#0f6b3a",
                            justifySelf: "start",
                          }}
                        >
                          Active
                        </span>
                      </div>
                      <div className="tb r">
                        <b>Rental income reminder</b>
                        <span className="g">Monthly, 5th</span>
                        <span className="g">Not run yet</span>
                        <span
                          className="pill"
                          style={{
                            background: "#eef1f6",
                            color: "#5b6a86",
                            justifySelf: "start",
                          }}
                        >
                          Draft
                        </span>
                      </div>
                      <div className="tb r">
                        <b>Supplier verification</b>
                        <span className="g">On demand</span>
                        <span className="g">20 Nov 2026</span>
                        <span
                          className="pill"
                          style={{
                            background: "#fdf1d8",
                            color: "#8a5a00",
                            justifySelf: "start",
                          }}
                        >
                          Paused
                        </span>
                      </div>
                    </div>
                    <div className="ds">
                      <div className="top">
                        <span
                          className="hd"
                          style={{ fontSize: "18px", fontWeight: "500" }}
                        >
                          Nil return · Monthly
                        </span>
                        <span
                          className="pill"
                          style={{
                            background: "#e1f6e8",
                            color: "#0f6b3a",
                            justifySelf: "start",
                          }}
                        >
                          Active
                        </span>
                      </div>
                      <div
                        style={{
                          position: "relative",
                          height: "20px",
                          marginTop: "8px",
                          fontSize: "13.5px",
                          color: "#5b6a86",
                        }}
                      >
                        <span
                          className="x ru"
                          style={{
                            animation: "ru 26s infinite",
                            color: "#8a5a00",
                          }}
                        >
                          <i
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              background: "#f59e0b",
                            }}
                          />
                          Running now…
                        </span>
                        <span
                          className="x dn"
                          style={{
                            opacity: "0",
                            animation: "dn 26s infinite",
                            color: "#0f6b3a",
                          }}
                        >
                          <i
                            style={{
                              width: "8px",
                              height: "8px",
                              borderRadius: "50%",
                              background: "#22c55e",
                            }}
                          />
                          Completed in 11s
                        </span>
                      </div>
                      <div className="pbt">
                        <div className="pbf" />
                      </div>
                      <ul className="tm">
                        <li className="e e9">
                          <i>✓</i>
                          Schedule triggered
                          <span>08:00:00</span>
                        </li>
                        <li className="e e10">
                          <i>✓</i>
                          PIN verified, status Active
                          <span>08:00:02</span>
                        </li>
                        <li className="e e11">
                          <i>✓</i>
                          No open obligations
                          <span>08:00:04</span>
                        </li>
                        <li className="e e12">
                          <i>✓</i>
                          Nil return filed on KRA iTax
                          <span>08:00:09</span>
                        </li>
                        <li className="e e13">
                          <i>✓</i>
                          Receipt sent on WhatsApp
                          <span>08:00:11</span>
                        </li>
                        <li className="e e14">
                          <i className="sk">–</i>
                          <span
                            style={{
                              color: "#8a96ad",
                              fontFamily: "var(--font-inter),sans-serif",
                              fontSize: "14px",
                            }}
                          >
                            Alert owner by email, skipped
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* TOOLS */}
        <section className="w hx-sec" id="tools">
          <h2 className="hd h2">KRA tools, ready now.</h2>
          <div className="hx-tools">
            {tools.map(([icon, title, text, free]) => (
              <a key={title} href="#">
                <span className="top">
                  <svg aria-hidden="true">
                    <use href={`#${icon}`} />
                  </svg>
                  {free && <span className="pill">Free</span>}
                </span>
                <b>{title}</b>
                <small>{text}</small>
              </a>
            ))}
            <div>
              <b>Coming soon</b>
              <small>{soon.join(", ")}</small>
            </div>
          </div>
        </section>

        {/* WORKS WITH */}
        <div className="w" style={{ paddingTop: "72px", textAlign: "center" }}>
          <span className="mono" style={{ color: "#5b6a86" }}>
            Connects to the systems you already use
          </span>
          <div
            className="hd"
            style={{
              display: "flex",
              gap: "56px",
              justifyContent: "center",
              flexWrap: "wrap",
              marginTop: "26px",
              fontSize: "24px",
              color: "#33415c",
              letterSpacing: "-.02em",
            }}
          >
            <span>KRA iTax</span>
            <span>eTIMS</span>
            <span>M-Pesa</span>
            <span>WhatsApp</span>
            <span>Email</span>
          </div>
        </div>
        {/* TURNOVER TAX AUTOMATION */}
        <section className="w hx-sec">
          <h2 className="hd h2">Turnover tax, from sale to PRN.</h2>
          <p className="p tot-lead">
            Connect your POS or sales system once. Taxflow checks your sales,
            works out the tax, files the return and sends you the PRN to pay.
          </p>
          <div className="cs tot">
            <div className="sb">
              <div className="hd tot-logo">
                Taxflow<span>.</span>
              </div>
              <div className="sbn">Overview</div>
              <div className="sbn on">Workflows</div>
              <div className="sbn">Runs</div>
              <div className="sbn">Audit log</div>
              <div className="sbn">Integrations</div>
            </div>
            <div>
              <div className="bar">
                <span>
                  Workflows / <b>Turnover tax · Monthly</b>
                </span>
                <span className="tot-live">POS connected</span>
              </div>
              <div className="mn tot-main">
                <div>
                  <div className="tot-head">
                    <b className="hd">Sales from your POS</b>
                    <small>Each sale is sent to Taxflow as it happens</small>
                  </div>
                  <div className="tot-r h mono">
                    <span>Sale</span>
                    <span>Amount</span>
                    <span>Check</span>
                  </div>
                  {sales.map(([id, amount], i) => (
                    <div key={id} className={`tot-r a a${i + 1}`}>
                      <span>{id}</span>
                      <span>{amount}</span>
                      <span className="pill">Valid</span>
                    </div>
                  ))}
                  <div className="tot-r a a5 sum">
                    <span>December total</span>
                    <span>KES 400,000</span>
                    <span />
                  </div>
                  <div className="tot-note a a12">
                    <b>Turnover tax return filed</b>
                    <p>Pay KES 6,000 on KRA by 20 Jan 2027</p>
                    <p>PRN 2027••••••••••</p>
                  </div>
                </div>
                <div className="ds">
                  <div className="top">
                    <b className="hd">Current run</b>
                    <span className="tot-state">
                      <span className="pill run">Running</span>
                      <span className="pill done">Completed</span>
                    </span>
                  </div>
                  <div className="pbt">
                    <div className="tot-bar" />
                  </div>
                  <ul className="tm">
                    {steps.map((step, i) => (
                      <li key={step} className={`a a${i + 6}`}>
                        <i>✓</i>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <p className="tot-foot">
            Example run. Turnover tax is 1.5% of gross sales.
          </p>
        </section>

        {/* HOW IT WORKS */}
        <div className="w" style={{ paddingTop: "128px" }}>
          <div
            style={{
              textAlign: "center",
              maxWidth: "680px",
              margin: "0 auto 56px",
            }}
          >
            <h2 className="hd h2">
              From idea to running workflow in three steps.
            </h2>
          </div>
          <div
            className="c3"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: "24px",
            }}
          >
            <div className="card">
              <div className="vis" style={{ background: "#efe9ff" }}>
                <div className="mini">
                  <span
                    className="pill"
                    style={{ background: "#efe9ff", color: "#6a3df0" }}
                  >
                    ✦ Solora AI
                  </span>
                  <div
                    style={{
                      marginTop: "12px",
                      fontSize: "15px",
                      lineHeight: "1.5",
                    }}
                  >
                    Every month, file my nil return and send the receipt to my
                    WhatsApp.
                  </div>
                </div>
              </div>
              <div style={{ padding: "26px" }}>
                <h3
                  className="hd"
                  style={{ margin: "0 0 8px", fontSize: "22px" }}
                >
                  1. Describe it
                </h3>
                <p className="p" style={{ fontSize: "15px" }}>
                  Write the outcome in plain English. Solora drafts every step
                  for you.
                </p>
              </div>
            </div>
            <div className="card">
              <div className="vis" style={{ background: "#e8eefc" }}>
                <div className="mini">
                  <div
                    className="top"
                    style={{
                      paddingBottom: "9px",
                      borderBottom: "1px solid #e9edf5",
                    }}
                  >
                    <span style={{ color: "#5b6a86" }}>Taxpayer</span>
                    <b>J**** M****</b>
                  </div>
                  <div
                    className="top"
                    style={{
                      padding: "9px 0",
                      borderBottom: "1px solid #e9edf5",
                    }}
                  >
                    <span style={{ color: "#5b6a86" }}>KRA PIN</span>
                    <b className="mono" style={{ fontSize: "12px" }}>
                      A0••••••••Z
                    </b>
                  </div>
                  <div className="top" style={{ paddingTop: "9px" }}>
                    <span style={{ color: "#5b6a86" }}>Status</span>
                    <span
                      className="pill"
                      style={{ background: "#e1f6e8", color: "#0f6b3a" }}
                    >
                      Active
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ padding: "26px" }}>
                <h3
                  className="hd"
                  style={{ margin: "0 0 8px", fontSize: "22px" }}
                >
                  2. Review and verify
                </h3>
                <p className="p" style={{ fontSize: "15px" }}>
                  Check each step, then verify PINs and obligations at the
                  source.
                </p>
              </div>
            </div>
            <div className="card">
              <div className="vis" style={{ background: "#e2f6ea" }}>
                <div
                  className="mini"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div className="top">
                    <span>Nil return filed</span>
                    <span
                      className="mono"
                      style={{ fontSize: "11px", color: "#5b6a86" }}
                    >
                      08:00:09
                    </span>
                  </div>
                  <div className="top">
                    <span>Receipt sent on WhatsApp</span>
                    <span
                      className="mono"
                      style={{ fontSize: "11px", color: "#5b6a86" }}
                    >
                      08:00:11
                    </span>
                  </div>
                  <span
                    className="pill"
                    style={{
                      background: "#e1f6e8",
                      color: "#0f6b3a",
                      alignSelf: "flex-start",
                    }}
                  >
                    Example run
                  </span>
                </div>
              </div>
              <div style={{ padding: "26px" }}>
                <h3
                  className="hd"
                  style={{ margin: "0 0 8px", fontSize: "22px" }}
                >
                  3. Run and keep the record
                </h3>
                <p className="p" style={{ fontSize: "15px" }}>
                  It runs on schedule and logs every step for you or your
                  accountant.
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* CTA */}
        <div
          className="w"
          style={{ paddingTop: "112px", paddingBottom: "112px" }}
        >
          <div
            style={{
              background: "#f3f0ff",
              borderRadius: "32px",
              padding: "80px 48px",
              textAlign: "center",
            }}
          >
            <h2 className="hd h2" style={{ fontSize: "52px" }}>
              Put your tax on autopilot.
            </h2>
            <p
              className="p"
              style={{
                margin: "16px auto 0",
                maxWidth: "520px",
                fontSize: "18px",
              }}
            >
              Start with a free PIN lookup, or talk to us about automating your
              filings.
            </p>
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                marginTop: "32px",
                flexWrap: "wrap",
              }}
            >
              <a href="#" className="btn ink">
                Start free
              </a>
              <a
                href="#"
                className="btn"
                style={{ border: "1.5px solid #c9c2ee", background: "#fff" }}
              >
                Talk to sales
              </a>
            </div>
          </div>
        </div>
        {/* FOOTER */}
        <div style={{ background: "#f7f9fd", borderTop: "1px solid #e4e9f2" }}>
          <div
            className="w ft"
            style={{ paddingTop: "64px", paddingBottom: "32px" }}
          >
            <div
              className="c4"
              style={{
                display: "grid",
                gridTemplateColumns: "1.5fr 1fr 1fr 1fr",
                gap: "40px",
              }}
            >
              <div>
                <div className="hd" style={{ fontSize: "24px" }}>
                  Taxflow
                  <span style={{ color: "#1f4fd8" }}>.</span>
                </div>
                <p
                  style={{
                    margin: "14px 0 0",
                    maxWidth: "300px",
                    lineHeight: "1.6",
                    color: "#4b5873",
                    fontSize: "15px",
                  }}
                >
                  Tax automation for Kenya. Official KRA Ushuru Mashinani
                  Partner.
                </p>
              </div>
              <div>
                <span className="mono" style={{ color: "#5b6a86" }}>
                  Products
                </span>
                <a href="#">Find My KRA PIN</a>
                <a href="#">Verify KRA PIN</a>
                <a href="#">Check My Obligations</a>
              </div>
              <div>
                <span className="mono" style={{ color: "#5b6a86" }}>
                  Services
                </span>
                <a href="#">Solora AI</a>
                <a href="#">Nil Tax Automation</a>
                <a href="#">eTIMS</a>
              </div>
              <div>
                <span className="mono" style={{ color: "#5b6a86" }}>
                  Company
                </span>
                <a href="#">Pricing</a>
                <a href="#">Contact</a>
                <a href="#">{"Terms & Conditions"}</a>
                <a href="#">Privacy Policy</a>
              </div>
            </div>
            <div
              className="top"
              style={{
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "48px",
                paddingTop: "22px",
                borderTop: "1px solid #e4e9f2",
                fontSize: "13px",
                color: "#5b6a86",
              }}
            >
              <span>© 2026 Taxflow Africa. All rights reserved.</span>
              <span>Powered by Xeco Group</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}