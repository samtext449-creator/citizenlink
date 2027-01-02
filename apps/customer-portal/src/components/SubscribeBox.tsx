"use client";

import { useState } from "react";

export default function SubscribeBox() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="subscribe" aria-label="Subscribe to our newsletter">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="subscribe-inner">
        <div>
          <h2>Subscribe to Our Newsletter</h2>
          <p>
            Join over 30,000+ Taxflow learners and get regular insights delivered to your inbox —
            KRA deadlines, nil returns, turnover tax and eTIMS tips. No spam.
          </p>
        </div>
        {done ? (
          <p role="status" className="sub-ok">
            Thanks — you&apos;re on the list.
          </p>
        ) : (
          <form
            className="sub-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setDone(true);
            }}
          >
            <input
              type="email"
              required
              placeholder="you@company.co.ke"
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">Subscribe</button>
          </form>
        )}
      </div>
      <p className="sub-note">
        We process your email in line with the Kenya Data Protection Act, 2019. Unsubscribe at any time.
      </p>
    </section>
  );
}

const css = `
.subscribe{margin:56px 0 24px;padding:32px;border:1px solid #e6e6ea;background:#f7f7f9}
.subscribe-inner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px}
.subscribe h2{margin:0 0 8px;font-size:22px;font-weight:600;letter-spacing:-.02em}
.subscribe p{margin:0;font-size:14px;color:#62626a}
.sub-form{display:flex;gap:8px;flex-wrap:wrap}
.sub-form input{height:44px;padding:0 14px;border:1px solid #d4d4dc;background:#fff;color:#111114;font:inherit;font-size:14px;min-width:240px;border-radius:0}
.sub-form input:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.sub-form button{height:44px;padding:0 20px;border:0;background:#111114;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer;border-radius:0}
.sub-form button:hover{background:#27272e}
.sub-ok{font-size:15px;font-weight:600;color:#166534}
.sub-note{margin-top:18px;font-size:12px;color:#62626a}
html[data-theme="dark"] .subscribe{background:#17171c;border-color:#2c2c33}
html[data-theme="dark"] .subscribe p,html[data-theme="dark"] .sub-note{color:#a5a5b0}
html[data-theme="dark"] .sub-form input{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .sub-form button{background:#f2f2f4;color:#111114}
html[data-theme="dark"] .sub-form button:hover{background:#fff}
html[data-theme="dark"] .sub-ok{color:#4ade80}
@media(max-width:600px){.subscribe{padding:24px 20px}}
`;