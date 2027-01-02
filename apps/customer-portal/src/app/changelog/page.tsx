"use client";

import { Inter } from "next/font/google";
import { useEffect, useMemo, useRef, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const types = ["New", "Improved", "Fixed", "Security"] as const;
type ChangeType = (typeof types)[number];

type Release = {
  version: string;
  isoDate: string;
  title: string;
  summary: string;
  changes: Partial<Record<ChangeType, string[]>>;
};

// Newest first. Publish only changes that have really shipped.
const releases: Release[] = [
  {
    version: "v1.8.0",
    isoDate: "2027-01-12",
    title: "Smarter review checks & nil return automation",
    summary:
      "Pre-filing review now catches duplicate sales, mismatched totals, and inactive obligations before anything is submitted to KRA iTax.",
    changes: {
      New: [
        "Smart review checks run automatically before every filing.",
        "Nil returns for up to 5 KRA PINs from one account, with consent records.",
      ],
      Improved: ["WhatsApp and email receipts now include the full filing summary."],
      Fixed: [
        "Resolved an edge case where duplicate uploads could appear twice in the running total.",
      ],
    },
  },
  {
    version: "v1.7.2",
    isoDate: "2026-12-18",
    title: "Turnover tax PRN delivery & eTIMS invoice matching",
    summary:
      "PRNs are delivered as soon as KRA confirms the return, and eTIMS invoices are matched against sales before the tax engine runs.",
    changes: {
      New: ["Automatic PRN delivery on WhatsApp and email after turnover tax filing."],
      Improved: [
        "eTIMS invoices are matched to sales records for smarter calculations.",
        "Excel and CSV uploads now preview the last 4 rows before submission.",
      ],
      Fixed: ["Fixed a timezone issue that displayed previous-day timestamps on sales records."],
    },
  },
  {
    version: "v1.7.0",
    isoDate: "2026-11-29",
    title: "Free KRA tools & header services menu",
    summary:
      "The free KRA tools (PIN lookup, PIN verification, obligation checks, exemption status, invoice verification) are now reachable from the Services menu.",
    changes: {
      New: [
        "Services dropdown opens the matching tool modal directly from the header.",
        "Tax exemption status checker for organisations.",
      ],
      Improved: ["Tool modals now use native dialogs with better keyboard and focus handling."],
      Fixed: ["Resolved layout shift when opening dropdowns on smaller screens."],
    },
  },
  {
    version: "v1.6.4",
    isoDate: "2026-11-04",
    title: "Developer API integrations (beta)",
    summary:
      "Businesses and integrators can connect their POS, ERP, or eTIMS systems to Taxflow to automate sales capture and filing.",
    changes: {
      New: [
        "Beta developer API for pushing sales records and pulling filing status.",
        "Per-integration credentials, revocable from the dashboard.",
      ],
      Improved: ["API responses now include structured validation messages."],
      Security: ["API keys are scoped to a single workspace and never exposed in client code."],
    },
  },
  {
    version: "v1.6.0",
    isoDate: "2026-10-14",
    title: "Dark mode & accessibility polish",
    summary:
      "A full dark-mode pass across the marketing site, blog, pricing, and tool modals, plus accessibility improvements for keyboard and screen reader users.",
    changes: {
      Improved: [
        "Dark mode contrast tuned across cards, tables, and modals.",
        "Focus rings unified across links, buttons, and dialog controls.",
      ],
      Fixed: [
        "Reduced-motion preference is now respected by the workflow and turnover animations.",
        "Esc now closes every open dropdown and modal consistently.",
      ],
    },
  },
  {
    version: "v1.5.0",
    isoDate: "2026-09-21",
    title: "Launch of Taxflow blog & guides",
    summary:
      "Practical guides on KRA PINs, nil returns, turnover tax, eTIMS, VAT and compliance, with share and print support.",
    changes: {
      New: [
        "Blog with category filters and featured articles.",
        "Share buttons for WhatsApp, X, Facebook, LinkedIn, and copy link.",
        "Print-friendly article layout.",
      ],
      Improved: ["SEO metadata and Article JSON-LD on every article."],
    },
  },
];

// Illustration for each release: a window title and rows of [label, value].
const art: Record<string, [string, [string, string][]]> = {
  "v1.8.0": ["Pre-filing review", [["Duplicate sales", "✓ None"], ["Totals", "✓ Match"], ["Tax obligation", "✓ Active"]]],
  "v1.7.2": ["WhatsApp · Taxflow", [["Return", "✓ Confirmed"], ["Amount", "KES 6,000"], ["PRN", "Sent to you"]]],
  "v1.7.0": ["Services", [["Find my KRA PIN", "→"], ["Verify a PIN", "→"], ["Tax exemption status", "→"]]],
  "v1.6.4": ["Integrations · beta", [["POS", "Connected"], ["ERP", "Connected"], ["eTIMS", "Connected"]]],
  "v1.6.0": ["Appearance", [["Dark mode", "On"], ["Reduced motion", "Respected"], ["Keyboard focus", "Visible"]]],
  "v1.5.0": ["Blog", [["Nil returns", "Guide"], ["Turnover tax", "Guide"], ["eTIMS", "Guide"]]],
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const anchor = (version: string) => version.replace(/\./g, "-");

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{background:#fff;color:#111114;line-height:1.6}
.cl *{box-sizing:border-box}
.cl{max-width:1160px;margin:0 auto;padding:0 24px}
.cl a{color:inherit;text-decoration:none}
.cl a:focus-visible,.cl button:focus-visible,.cl input:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.cl h1,.cl h2,.cl h3,.cl p,.cl ul{margin:0}
.cl-head{padding:88px 0 48px;text-align:center}
.cl-head h1{font-size:clamp(40px,7vw,76px);letter-spacing:-.05em;line-height:1.02;text-wrap:balance;font-weight:600}
.cl-head p{margin-top:12px;font-size:18px;color:#5c5c66}
.cl-bar{position:sticky;top:68px;z-index:5;background:#fff;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;padding:14px 0;border-top:1px solid #e4e4e7;border-bottom:1px solid #e4e4e7}
.cl-filters{display:flex;flex-wrap:wrap;gap:4px}
.cl-filters button{padding:7px 12px;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:500;cursor:pointer}
.cl-filters button:hover{background:rgba(128,128,140,.12)}
.cl-filters button[aria-pressed=true]{background:#111114;color:#fff}
.cl-search{width:240px;max-width:100%;padding:7px 12px;border:1px solid #e4e4e7;border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:14px}
.cl-layout{display:grid;grid-template-columns:180px minmax(0,1fr);gap:64px;align-items:start}
.cl-index{position:sticky;top:150px;display:flex;flex-direction:column;gap:2px;padding-top:56px}
.cl-index strong{font-size:13px;margin-bottom:10px}
.cl-index a{display:block;padding:8px 12px;border-left:2px solid #e4e4e7;font-size:14px;font-weight:600;color:#71717a}
.cl-index a small{display:block;font-weight:400;font-size:12px}
.cl-index a:hover,.cl-index a[aria-current=true]{color:inherit;border-color:currentColor}
.cl-release{display:grid;grid-template-columns:1fr;gap:20px;padding:56px 0;border-bottom:1px solid #e4e4e7;scroll-margin-top:140px}
.cl-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:14px;color:#5c5c66}
.cl-version{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border:1px solid #e4e4e7;border-radius:6px;font:600 12px ui-monospace,Menlo,Consolas,monospace;color:inherit}
.cl-version a{opacity:.55;font-weight:400}
.cl-version a:hover{opacity:1}
.cl-badge{padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;background:#dcfce7;color:#166534}
.cl-badge.soon{background:#fef3c7;color:#92400e}
.cl-release h2{font-size:clamp(26px,3.2vw,36px);font-weight:600;letter-spacing:-.03em;line-height:1.3}
.cl-summary{margin-top:10px!important;font-size:16px;color:#5c5c66}
.cl-group{margin-top:24px}
.cl-group h3{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;margin-bottom:8px}
.cl-group h3 i{width:8px;height:8px;border-radius:50%;background:var(--dot)}
.cl-group ul{padding-left:18px;font-size:15px}
.cl-group li{margin-top:6px}
.cl-empty{padding:64px 0;text-align:center;color:#5c5c66}
.cl-cta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin:48px 0 0;padding:28px 32px;border-radius:12px;background:#111114;color:#fff}
.cl .cl-cta a{padding:11px 20px;border-radius:6px;background:#fff;color:#111114;font-size:14px;font-weight:600}
.cl-art{display:grid;place-items:center;margin-bottom:28px;padding:48px 24px;border-radius:16px;background:radial-gradient(circle at 20% 0%,#3f3f46 0%,#18181b 55%,#09090b 100%)}
.cl-window{width:100%;max-width:420px;overflow:hidden;border-radius:12px;background:#fff;color:#111114;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);transition:transform .35s ease}
.cl-art:hover .cl-window{transform:translateY(-6px)}
.cl-window-bar{display:flex;align-items:center;gap:6px;padding:12px 16px;border-bottom:1px solid #eee;font-size:13px;font-weight:600}
.cl-window-bar i{width:8px;height:8px;border-radius:50%;background:#d4d4d8}
.cl-window-bar span{margin-left:8px}
.cl-row{display:flex;justify-content:space-between;gap:12px;padding:14px 16px;font-size:14px}
.cl-row+.cl-row{border-top:1px solid #f1f1f3}
.cl-row b{color:#15803d}
.cl-mark{background:#fde68a;color:inherit;padding:0 2px;border-radius:2px}
.cl-count{font-size:12px;color:#5c5c66;margin-top:10px}
.cl-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111114;color:#fff;padding:10px 16px;border-radius:8px;font-size:13px;z-index:50;box-shadow:0 12px 30px -12px rgba(0,0,0,.4)}

html[data-theme="dark"] .cl-bar{background:#0f0f12}
html[data-theme="dark"] .cl-index a{border-color:#2c2c33}
html[data-theme="dark"] .cl-index a[aria-current=true]{border-color:#f2f2f4}
html[data-theme="dark"] .cl-bar,html[data-theme="dark"] .cl-release,html[data-theme="dark"] .cl-version,html[data-theme="dark"] .cl-search{border-color:#2c2c33}
html[data-theme="dark"] .cl-head p,html[data-theme="dark"] .cl-meta,html[data-theme="dark"] .cl-summary,html[data-theme="dark"] .cl-empty,html[data-theme="dark"] .cl-count{color:#a5a5b0}
html[data-theme="dark"] .cl-filters button[aria-pressed=true]{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .cl-cta{background:#1b1b21}
html[data-theme="dark"] .cl-mark{background:#3f3a1b;color:#fde68a}

@media(max-width:900px){.cl-layout{grid-template-columns:minmax(0,1fr)}.cl-index{display:none}}
@media(max-width:720px){.cl-head{padding:40px 0 24px}.cl-bar{position:static}.cl-release{padding:32px 0;gap:16px}.cl-search{width:100%}.cl-release h2{font-size:22px}.cl-art{padding:24px 14px}}
@media(prefers-reduced-motion:reduce){.cl-window{transition:none}}
`;

const dotColor: Record<ChangeType, string> = {
  New: "#16a34a",
  Improved: "#71717a",
  Fixed: "#d97706",
  Security: "#dc2626",
};

function highlight(text: string, q: string) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q);
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="cl-mark">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function ChangelogPage() {
  const [active, setActive] = useState<"All" | ChangeType>("All");
  const [query, setQuery] = useState("");
  const [today, setToday] = useState("");
  const [current, setCurrent] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setToday(new Date().toLocaleDateString("en-CA")), []);

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [toast]);

  const search = query.trim().toLowerCase();

  const shown = useMemo(() => {
    return releases.filter((r) => {
      const inType = active === "All" || r.changes[active];
      const words = [r.version, r.title, r.summary, ...Object.values(r.changes).flat()]
        .join(" ")
        .toLowerCase();
      return inType && words.includes(search);
    });
  }, [active, search]);

  // Scroll-spy that reacts to the filtered list.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const elements = document.querySelectorAll<HTMLElement>(".cl-release");
    if (!elements.length) {
      setCurrent("");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setCurrent(visible.target.id);
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [shown]);

  const latest = releases.find((r) => today && r.isoDate <= today)?.version;

  const copyAnchor = async (version: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${anchor(version)}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast(`Link to ${version} copied`);
    } catch {
      window.prompt("Copy link", url);
    }
  };

  return (
    <div className={`tf ${inter.className}`}>
      <title>Changelog – Taxflow</title>
      <meta
        name="description"
        content="New features, improvements and fixes in Taxflow."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="cl">
        <div className="cl-head">
          <h1>What’s new in Taxflow</h1>
          <p>Every feature, improvement and fix, newest first.</p>
        </div>

        <div className="cl-bar">
          <div className="cl-filters" role="group" aria-label="Filter by type">
            {(["All", ...types] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={active === t}
                onClick={() => setActive(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="cl-search"
            placeholder="Search updates"
            aria-label="Search updates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <p className="cl-count" aria-live="polite">
          Showing {shown.length} of {releases.length} releases
          {search ? ` matching “${query.trim()}”` : ""}
        </p>

        <div className="cl-layout">
          <nav className="cl-index" aria-label="Releases">
            <strong>Releases</strong>
            {shown.map((r) => (
              <a
                key={r.version}
                href={`#${anchor(r.version)}`}
                aria-current={current === anchor(r.version)}
              >
                <span>{r.version}</span>
                <small>{formatDate(r.isoDate)}</small>
              </a>
            ))}
          </nav>

          <div>
            {shown.map((r) => (
              <article key={r.version} id={anchor(r.version)} className="cl-release">
                <div className="cl-meta">
                  <time dateTime={r.isoDate}>{formatDate(r.isoDate)}</time>
                  <span className="cl-version">
                    {r.version}
                    <button
                      type="button"
                      onClick={() => copyAnchor(r.version)}
                      aria-label={`Copy link to ${r.version}`}
                      title="Copy link to this release"
                      style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit" }}
                    >
                      #
                    </button>
                  </span>
                  {r.version === latest && <span className="cl-badge">Latest</span>}
                  {today && r.isoDate > today && (
                    <span className="cl-badge soon">Upcoming</span>
                  )}
                </div>

                <div>
                  <div className="cl-art" aria-hidden="true">
                    <div className="cl-window">
                      <div className="cl-window-bar">
                        <i />
                        <i />
                        <i />
                        <span>{art[r.version][0]}</span>
                      </div>
                      {art[r.version][1].map(([label, value]) => (
                        <div key={label} className="cl-row">
                          <span>{label}</span>
                          <b>{value}</b>
                        </div>
                      ))}
                    </div>
                  </div>

                  <h2>
                    <a href={`#${anchor(r.version)}`}>
                      {highlight(r.title, search)}
                    </a>
                  </h2>
                  <p className="cl-summary">{highlight(r.summary, search)}</p>

                  {types
                    .filter((t) => r.changes[t] && (active === "All" || active === t))
                    .map((t) => (
                      <div key={t} className="cl-group">
                        <h3>
                          <i style={{ "--dot": dotColor[t] } as React.CSSProperties} />
                          {t}
                        </h3>
                        <ul>
                          {r.changes[t]!.map((text) => (
                            <li key={text}>{highlight(text, search)}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                </div>
              </article>
            ))}

            {shown.length === 0 && (
              <p className="cl-empty">No updates match your search.</p>
            )}
          </div>
        </div>

        <div className="cl-cta">
          <strong>Want to try the latest updates?</strong>
          <a href="https://taxflow.co.ke">Open Taxflow →</a>
        </div>
      </main>

      {toast && (
        <div className="cl-toast" role="status">
          {toast}
        </div>
      )}

      <Footer />
    </div>
  );
}