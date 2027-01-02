"use client";

import { Inter } from "next/font/google";
import { useEffect, useMemo, useRef, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";

const inter = Inter({ subsets: ["latin"] });

const types = ["Added", "Changed", "Deprecated", "Fixed", "Security"] as const;
type ChangeType = (typeof types)[number];

type ApiUpdate = {
  version: string;
  isoDate: string;
  title: string;
  summary: string;
  changes: Partial<Record<ChangeType, string[]>>;
};

const updates: ApiUpdate[] = [
  {
    version: "v1.2.0",
    isoDate: "2027-01-12",
    title: "Webhooks for filing status and PRN delivery",
    summary:
      "Subscribe to filing events so your systems get PRNs and filing status without polling. Webhooks are signed with HMAC and retried with exponential backoff.",
    changes: {
      Added: [
        "New webhook event `filing.completed` with the PRN, amount and due date.",
        "New webhook event `filing.failed` with a structured error code and message.",
        "HMAC-SHA256 signature in the `Taxflow-Signature` header.",
      ],
      Changed: [
        "`GET /v1/filings/{id}` now includes a `prn` field once a return is submitted.",
      ],
      Security: [
        "Webhook payloads are signed per endpoint secret; rotate secrets from the dashboard.",
      ],
    },
  },
  {
    version: "v1.1.0",
    isoDate: "2026-12-18",
    title: "Sales ingestion API and bulk uploads",
    summary:
      "Push sales records from a POS or ERP, or upload a CSV, and let Taxflow validate, deduplicate and prepare a turnover tax return.",
    changes: {
      Added: [
        "`POST /v1/sales` to submit sales records in batches.",
        "`POST /v1/uploads` for CSV uploads up to 5 MB.",
        "Idempotency keys on both endpoints to prevent duplicate submissions.",
      ],
      Changed: [
        "Validation errors now return a list of issues with field paths and codes.",
      ],
      Fixed: [
        "Timestamps without an explicit timezone are now rejected instead of assumed UTC.",
      ],
    },
  },
  {
    version: "v1.0.0",
    isoDate: "2026-11-04",
    title: "Taxflow API v1 launch",
    summary:
      "The first stable Taxflow API. Look up and verify KRA PINs, check tax obligations and fetch filing receipts from your own systems.",
    changes: {
      Added: [
        "`GET /v1/pins/{pin}` to retrieve PIN status and taxpayer name.",
        "`GET /v1/pins/{pin}/obligations` for active tax obligations.",
        "`GET /v1/filings` and `GET /v1/filings/{id}` for filing status and receipts.",
      ],
      Security: [
        "Per-workspace API keys with scoped permissions.",
      ],
    },
  },
];

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const anchor = (version: string) => version.replace(/\./g, "-");

const badgeColor: Record<ChangeType, { bg: string; color: string; darkBg: string; darkColor: string }> = {
  Added: { bg: "#dcfce7", color: "#166534", darkBg: "#14532d", darkColor: "#86efac" },
  Changed: { bg: "#eef2ff", color: "#3730a3", darkBg: "#1e1b4b", darkColor: "#a5b4fc" },
  Deprecated: { bg: "#fef3c7", color: "#92400e", darkBg: "#451a03", darkColor: "#fcd34d" },
  Fixed: { bg: "#f3f0ff", color: "#4b2fd1", darkBg: "#1e1a35", darkColor: "#b7a6ff" },
  Security: { bg: "#fee2e2", color: "#991b1b", darkBg: "#450a0a", darkColor: "#fca5a5" },
};

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible,.tf input:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15px;line-height:1.65}
.muted{color:#62626a}

.hero{position:relative;isolation:isolate;padding:56px 0 44px;border-bottom:1px solid #e6e6ea}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent);mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent)}
.hero h1{margin:0;max-width:900px;font-size:clamp(34px,4.6vw,54px);font-weight:500;line-height:1.1;letter-spacing:-.035em;text-wrap:balance}
.hero p{margin-top:12px;font-size:17px;color:#62626a;max-width:680px}

.subnav{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
.subnav a{padding:7px 12px;border:1px solid #e1e5ea;background:#fff;color:#17243a;font-size:13px;font-weight:500}
.subnav a:hover{background:#f4f4f6}
.subnav a.active{background:#111114;border-color:#111114;color:#fff}

.toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:16px 0;border-bottom:1px solid #e6e6ea}
.filters{display:flex;flex-wrap:wrap;gap:4px}
.filter{padding:7px 12px;border:0;background:transparent;color:inherit;font:inherit;font-size:13.5px;font-weight:500;cursor:pointer;border-radius:4px}
.filter:hover{background:rgba(128,128,140,.12)}
.filter[aria-pressed="true"]{background:#111114;color:#fff}
.search{width:260px;max-width:100%;height:36px;padding:0 12px;border:1px solid #e6e6ea;background:#fff;color:#111114;font:inherit;font-size:13.5px}
.count{padding:14px 0 0;font-size:13px;color:#62626a}

.layout{display:grid;grid-template-columns:180px minmax(0,1fr);gap:56px;align-items:start}
.side{position:sticky;top:150px;display:flex;flex-direction:column;gap:2px;padding-top:36px}
.side strong{font-size:13px;margin-bottom:10px}
.side a{display:block;padding:8px 12px;border-left:2px solid #e6e6ea;font-size:13.5px;font-weight:600;color:#71717a}
.side a small{display:block;font-weight:400;font-size:12px}
.side a:hover,.side a[aria-current="true"]{color:inherit;border-color:currentColor}

.updates{border-top:1px solid #e6e6ea;margin-top:12px}
.update{padding:36px 0;border-bottom:1px solid #e6e6ea;scroll-margin-top:140px}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13.5px;color:#62626a}
.version{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border:1px solid #e6e6ea;border-radius:6px;font:600 12px ui-monospace,Menlo,Consolas,monospace;color:inherit}
.version button{background:none;border:0;padding:0;cursor:pointer;font:inherit;opacity:.55}
.version button:hover{opacity:1}
.badge{padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;background:#dcfce7;color:#166534}
.update h2{margin:12px 0 8px;font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.3}
.summary{margin:0 0 16px;font-size:15px;color:#62626a}

.group{margin-top:18px}
.group h3{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin:0 0 8px}
.group h3 i{width:8px;height:8px;border-radius:50%;background:var(--dot)}
.group ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:14.5px;line-height:1.6;color:#26262e}
.group code{font:12.5px ui-monospace,Menlo,Consolas,monospace;background:#f3f0ff;color:#4b2fd1;padding:1px 6px;border-radius:3px}
.mark{background:#fde68a;color:inherit;padding:0 2px;border-radius:2px}

.help{margin-top:36px;padding:20px 22px;border:1px solid #e6e6ea;background:#f7f7f9;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;font-size:14px}
.help a{font-weight:600;color:#4b2fd1}
.help a:hover{text-decoration:underline}

.empty{padding:48px 0;text-align:center;color:#62626a;font-size:14px}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111114;color:#fff;padding:10px 16px;border-radius:8px;font-size:13px;z-index:50;box-shadow:0 12px 30px -12px rgba(0,0,0,.4)}

html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .toolbar,html[data-theme="dark"] .updates,html[data-theme="dark"] .update,html[data-theme="dark"] .version,html[data-theme="dark"] .search,html[data-theme="dark"] .help,html[data-theme="dark"] .subnav a{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .filter[aria-pressed="true"]{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .search{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .subnav a{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .subnav a:hover{background:#1a1a20}
html[data-theme="dark"] .subnav a.active{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .side a{border-color:#2c2c33}
html[data-theme="dark"] .side a[aria-current="true"]{border-color:#f2f2f4}
html[data-theme="dark"] .hero p,html[data-theme="dark"] .meta,html[data-theme="dark"] .summary,html[data-theme="dark"] .count,html[data-theme="dark"] .empty{color:#a5a5b0}
html[data-theme="dark"] .group ul{color:#e4e4ec}
html[data-theme="dark"] .group code{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .help{background:#17171c}
html[data-theme="dark"] .help a{color:#b7a6ff}
html[data-theme="dark"] .mark{background:#3f3a1b;color:#fde68a}
html[data-theme="dark"] .badge{background:#14532d;color:#86efac}
html[data-theme="dark"] .badge.soon{background:#451a03;color:#fcd34d}

@media(max-width:900px){
  .layout{grid-template-columns:minmax(0,1fr);gap:0}
  .side{display:none}
}
@media(max-width:640px){
  .hero{padding:40px 0 28px}
  .toolbar{flex-direction:column;align-items:stretch}
  .search{width:100%}
  .update{padding:28px 0}
}
`;

export default function ApiUpdatesPage() {
  const [active, setActive] = useState<"All" | ChangeType>("All");
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState("");
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!toast) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2200);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [toast]);

  const search = query.trim().toLowerCase();

  const shown = useMemo(() => {
    return updates.filter((u) => {
      const inType = active === "All" || u.changes[active];
      const words = [
        u.version,
        u.title,
        u.summary,
        ...Object.values(u.changes).flat(),
      ]
        .join(" ")
        .toLowerCase();
      return inType && words.includes(search);
    });
  }, [active, search]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const els = document.querySelectorAll<HTMLElement>(".update");
    if (!els.length) {
      setCurrent("");
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setCurrent(visible.target.id);
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [shown]);

  const copyAnchor = async (version: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${anchor(version)}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast(`Link to ${version} copied`);
    } catch {
      window.prompt("Copy link", url);
    }
  };

  const highlight = (text: string) => {
    if (!search) return text;
    const i = text.toLowerCase().indexOf(search);
    if (i === -1) return text;
    return (
      <>
        {text.slice(0, i)}
        <mark className="mark">{text.slice(i, i + search.length)}</mark>
        {text.slice(i + search.length)}
      </>
    );
  };

  return (
    <div className={`tf ${inter.className}`}>
      <title>API Updates – Taxflow | Webhooks, endpoints and changes</title>
      <meta
        name="description"
        content="Release notes and changes to the Taxflow API: new endpoints, webhooks, deprecations, fixes and security updates."
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        <section className="hero">
          <h1>API updates.</h1>
          <p>
            Changes to the Taxflow API: new endpoints, webhooks, deprecations, fixes and
            security updates.
          </p>
          <div className="subnav">
            <a href="/changelog">Product changelog</a>
            <a href="/api-updates" className="active">
              API updates
            </a>
            <a href="#">API reference</a>
          </div>
        </section>

        <section className="toolbar" aria-label="Filter API updates">
          <div className="filters" role="group" aria-label="Filter by change type">
            {(["All", ...types] as const).map((t) => (
              <button
                key={t}
                type="button"
                className="filter"
                aria-pressed={active === t}
                onClick={() => setActive(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="search"
            placeholder="Search endpoints, events…"
            aria-label="Search API updates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </section>

        <p className="count" aria-live="polite">
          Showing {shown.length} of {updates.length} updates
          {search ? ` matching “${query.trim()}”` : ""}
        </p>

        <div className="layout">
          <nav className="side" aria-label="API versions">
            <strong>Versions</strong>
            {shown.map((u) => (
              <a
                key={u.version}
                href={`#${anchor(u.version)}`}
                aria-current={current === anchor(u.version)}
              >
                <span>{u.version}</span>
                <small>{formatDate(u.isoDate)}</small>
              </a>
            ))}
          </nav>

          <section className="updates" aria-label="API updates">
            {shown.map((u) => (
              <article key={u.version} id={anchor(u.version)} className="update">
                <div className="meta">
                  <time dateTime={u.isoDate}>{formatDate(u.isoDate)}</time>
                  <span className="version">
                    {u.version}
                    <button
                      type="button"
                      onClick={() => copyAnchor(u.version)}
                      aria-label={`Copy link to ${u.version}`}
                      title="Copy link to this update"
                    >
                      #
                    </button>
                  </span>
                </div>

                <h2>{highlight(u.title)}</h2>
                <p className="summary">{highlight(u.summary)}</p>

                {types
                  .filter((t) => u.changes[t] && (active === "All" || active === t))
                  .map((t) => (
                    <div key={t} className="group">
                      <h3>
                        <i
                          style={
                            {
                              "--dot": badgeColor[t].color,
                            } as React.CSSProperties
                          }
                        />
                        {t}
                      </h3>
                      <ul>
                        {u.changes[t]!.map((line) => (
                          <li key={line}>{highlight(line)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </article>
            ))}

            {shown.length === 0 && (
              <p className="empty">No API updates match your search.</p>
            )}
          </section>
        </div>

        <div className="help">
          <span>
            <strong>Need the full API reference?</strong> Start with authentication,
            then endpoints and webhooks.
          </span>
          <a href="#">Open API docs →</a>
        </div>
      </main>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <Footer />
    </div>
  );
}