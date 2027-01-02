"use client";

import { useState } from "react";

type Props = {
  title: string;
  slug: string;
  compact?: boolean;
};

export default function ShareBar({ title, slug, compact = false }: Props) {
  const [copied, setCopied] = useState(false);

  const getUrl = () => {
    if (typeof window === "undefined") return `https://taxflow.co.ke/blog/${slug}`;
    return `${window.location.origin}/blog/${slug}`;
  };

  const openShare = (network: "whatsapp" | "x" | "facebook" | "linkedin") => {
    const url = encodeURIComponent(getUrl());
    const text = encodeURIComponent(title);
    const targets: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      x: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    window.open(targets[network], "_blank", "noopener,noreferrer,width=640,height=560");
  };

  const nativeShare = async () => {
    const url = getUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled or share failed; fall through to copy
      }
    }
    copy();
  };

  const copy = async () => {
    const url = getUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  const printArticle = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <div className={`share ${compact ? "share-compact" : ""}`} aria-label="Share this article">
      <style dangerouslySetInnerHTML={{ __html: shareCss }} />
      <span className="share-label">{compact ? "Share" : "Share this article"}</span>
      <button type="button" className="share-btn wa" onClick={() => openShare("whatsapp")} aria-label="Share on WhatsApp">
        WhatsApp
      </button>
      <button type="button" className="share-btn" onClick={() => openShare("x")} aria-label="Share on X">
        X
      </button>
      <button type="button" className="share-btn" onClick={() => openShare("facebook")} aria-label="Share on Facebook">
        Facebook
      </button>
      <button type="button" className="share-btn" onClick={() => openShare("linkedin")} aria-label="Share on LinkedIn">
        LinkedIn
      </button>
      <button type="button" className="share-btn" onClick={nativeShare} aria-label="Share using device">
        Share…
      </button>
      <button type="button" className="share-btn" onClick={copy} aria-label="Copy link">
        {copied ? "Link copied ✓" : "Copy link"}
      </button>
      <button type="button" className="share-btn print" onClick={printArticle} aria-label="Print article">
        Print
      </button>
    </div>
  );
}

const shareCss = `
.share{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:20px}
.share-compact{margin-top:0}
.share-label{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#62626a;margin-right:4px}
.share-btn{appearance:none;border:1px solid #e6e6ea;background:#fff;color:#17243a;font:inherit;font-size:13px;font-weight:500;padding:7px 12px;cursor:pointer;transition:background .15s,border-color .15s}
.share-btn:hover{background:#f4f4f6}
.share-btn.wa{border-color:#25D366;color:#128C4A}
.share-btn.wa:hover{background:#e9f9ef}
.share-btn.print{border-color:#d4d4dc;color:#111114}
html[data-theme="dark"] .share-btn{background:#17171c;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .share-btn:hover{background:#1e1e26}
html[data-theme="dark"] .share-btn.wa{color:#4ade80;border-color:#2c6a3e}
html[data-theme="dark"] .share-btn.print{border-color:#3a3a44;color:#f2f2f4}
html[data-theme="dark"] .share-label{color:#a5a5b0}
`;
