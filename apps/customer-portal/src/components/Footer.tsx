"use client";

import { useEffect, useState } from "react";

const columns = [
  ["Services", "Solora AI", "Nil Tax Automation", "eTIMS"],
  ["Resources", "Help Centre", "Tax Guides", "FAQs", "Blog"],
  ["Company", "Pricing", "Contact", "Terms & Conditions", "Privacy Policy"],
];

// Replace each "#" with the real profile link.
const social = [
  ["WhatsApp", "#"],
  ["Twitter", "https://twitter.com/palpluss_future"],
  ["Instagram", "#"],
  ["LinkedIn", "#"],
  ["Facebook", "#"],
];

// Dark colours for the whole site, switched by the footer toggle.
const d = 'html[data-theme="dark"]';
const darkCss = `
${d},${d} body,${d} .tf,${d} .tf header{background:#0f0f12;color:#f2f2f4}
${d} .tf header,${d} .ft,${d} .ft-base,${d} .tool,${d} .tot,${d} .tot-box,${d} .tot-sale,${d} .tot-line{border-color:#2c2c33}
${d} .tf .muted,${d} .tf .tool-text,${d} .ft p,${d} .ft a,${d} .ft-base,${d} .tot-sale small,${d} .tot-line small,${d} .nil-points{color:#a5a5b0}
${d} .tf .comm-label,${d} .tf .comm-item,${d} .ft,${d} .nil-points b{color:#f2f2f4}
${d} .tf a.dark{background:#f2f2f4;color:#111114}
${d} .tf .line,${d} .tf .three>div{border-color:#f2f2f4}
${d} .tf .hero::before{opacity:.12}
${d} .tf .tool:hover{background:#17171c}
${d} .tf .tool.featured{background:#211c42;border-color:#3b3270}
${d} .tf .tot,${d} .tf .tot-step i,${d} .tf .tot-sale,${d} .tf .tot-prn{background:#17171c}
${d} .tf .tot-box{background:#121216}
${d} .tf .tot-step.now{color:#fff}
${d} .tf .wf,${d} .tf .tot-msg{color:#111114}
${d} .ft a.ft-status{color:#34d399}
${d} .ft .ft-theme{background:#1b1b21}
${d} .ft .ft-theme button[aria-pressed=true]{background:#2c2c33;border-color:#3f3f47;color:#fff}
`;

const css = `
.ft{margin-top:64px;border-top:1px solid #eee;padding:40px 0 24px;font-size:14px;line-height:1.5;color:#111114}
.ft *{box-sizing:border-box}
.ft-wrap{max-width:1200px;margin:0 auto;padding:0 24px}
.ft-cols{display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;gap:32px}
.ft-logo{font-size:22px;font-weight:600;letter-spacing:-.03em}
.ft p,.ft-base{color:#62626a}
.ft a{display:block;margin-top:12px;color:#62626a;text-decoration:none}
.ft a:hover{color:#111114}
.ft a:focus-visible{outline:2px solid #71717a;outline-offset:2px}
.ft-base{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-top:32px;padding-top:20px;border-top:1px solid #eee}
.ft a.ft-status{display:inline-flex;align-items:center;gap:8px;margin:0;color:#047857}
.ft-right{display:flex;flex-wrap:wrap;align-items:center;gap:24px}
.ft-theme{display:flex;padding:2px;border-radius:8px;background:#f4f4f5}
.ft-theme button{display:grid;place-items:center;width:32px;height:28px;border:1px solid transparent;border-radius:6px;background:transparent;color:inherit;cursor:pointer}
.ft-theme button[aria-pressed=true]{border-color:#e4e4e7;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.ft-theme svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.ft-status::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
@media(max-width:560px){.ft{margin-top:48px}}
@media(max-width:900px){.ft-cols{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.ft-cols{grid-template-columns:1fr}}
`;

export default function Footer() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "dark") {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {}
  }, []);

  const choose = (next: string) => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <footer className="ft">
      <style dangerouslySetInnerHTML={{ __html: css + darkCss }} />
      <div className="ft-wrap">
        <div className="ft-cols">
          <div>
            <div className="ft-logo">Taxflow.</div>
            <p>Tax automation for Kenya. Official KRA Ushuru Mashinani Partner.</p>
          </div>
          {columns.map(([heading, ...links]) => (
            <div key={heading}>
              <strong>{heading}</strong>
              {links.map((link) => (
                <a key={link} href="#">{link}</a>
              ))}
            </div>
          ))}
          <div>
            <strong>Social</strong>
            {social.map(([name, href]) => (
              <a key={name} href={href} {...(href !== "#" && { target: "_blank", rel: "noopener noreferrer" })}>
                {name}
              </a>
            ))}
          </div>
        </div>
        <div className="ft-base">
          <a href="https://status.palpluss.com/" className="ft-status" target="_blank" rel="noopener noreferrer">
            All Systems Operational
          </a>
          <div className="ft-right">
            <span>© {new Date().getFullYear()} Taxflow Africa. All rights reserved.</span>
            <div className="ft-theme">
              {[
                ["light", "Light mode", "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"],
                ["dark", "Dark mode", "M21 13A9 9 0 1111 3a7 7 0 0010 10z"],
              ].map(([value, label, path]) => (
                <button key={value} type="button" aria-label={label} aria-pressed={theme === value} onClick={() => choose(value)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}