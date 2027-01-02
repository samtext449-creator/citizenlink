"use client";

import { Inter } from "next/font/google";
import Link from "next/link";
import { useMemo, useState } from "react";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import { categories, posts } from "../../lib/posts";

const inter = Inter({ subsets: ["latin"] });

export default function BlogPage() {
  const [active, setActive] = useState("All");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const featured = posts.find((p) => p.featured) ?? posts[0];
  const rest = posts.filter((p) => p.slug !== featured.slug);

  const filtered = useMemo(
    () => (active === "All" ? rest : rest.filter((p) => p.category === active)),
    [active, rest],
  );

  return (
    <div className={`tf ${inter.className}`}>
      <title>Blog – Taxflow | KRA PIN, Turnover Tax, eTIMS & Compliance Guides</title>
      <meta
        name="description"
        content="Practical guides on KRA PINs, nil returns, turnover tax, eTIMS, VAT and tax compliance in Kenya. Stay ahead of KRA deadlines with Taxflow."
      />
      <meta
        name="keywords"
        content="KRA PIN, nil return Kenya, turnover tax, eTIMS, Tax Compliance Certificate, KRA deadlines, VAT Kenya"
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        <section className="hero">
          <h1>Insights for simpler tax compliance.</h1>
          <p>
            Practical guides on KRA PINs, turnover tax, nil returns, eTIMS and VAT — written for
            Kenyan businesses and taxpayers.
          </p>

          <div className="filters" role="group" aria-label="Filter posts by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="filter"
                aria-pressed={active === c}
                onClick={() => setActive(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        <article className="featured">
          <div className="featured-media" aria-hidden="true">
            <span>Featured</span>
          </div>
          <div className="featured-body">
            <div>
              <span className="badge">{featured.category}</span>
            </div>
            <h2>{featured.title}</h2>
            <p>{featured.excerpt}</p>
            <div className="meta">
              <span>{featured.author}</span>
              <span className="dot" aria-hidden="true" />
              <span>{featured.date}</span>
              <span className="dot" aria-hidden="true" />
              <span>{featured.readTime}</span>
            </div>
            <Link href={`/blog/${featured.slug}`} className="read">
              Read article →
            </Link>
          </div>
        </article>

        <div className="grid-head">
          <h2>{active === "All" ? "Latest articles" : active}</h2>
          <span>
            {filtered.length} article{filtered.length === 1 ? "" : "s"}
          </span>
        </div>

        <section className="posts" aria-label="Articles">
          {filtered.length === 0 ? (
            <div className="empty" style={{ gridColumn: "1 / -1" }}>
              No articles in this category yet. Check back soon.
            </div>
          ) : (
            filtered.map((post) => (
              <article key={post.slug} className="post">
                <div>
                  <span className="badge">{post.category}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <div className="meta">
                  <span>{post.date}</span>
                  <span className="dot" aria-hidden="true" />
                  <span>{post.readTime}</span>
                </div>
                <Link href={`/blog/${post.slug}`} className="read" style={{ marginTop: 14 }}>
                  Read article →
                </Link>
              </article>
            ))
          )}
        </section>

        <section className="newsletter" aria-label="Newsletter">
          <div>
            <h2>Stay ahead of KRA deadlines</h2>
            <p>Get short, practical updates on filing dates, turnover tax and eTIMS.</p>
          </div>
          {subscribed ? (
            <p role="status" style={{ fontSize: 15, fontWeight: 500 }}>
              Thanks — you&apos;re on the list.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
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
        </section>
      </main>

      <Footer />
    </div>
  );
}

const css = `
html{scroll-behavior:smooth}body{margin:0}
.tf{color:#111114;background:#fff;line-height:1.5}
.tf *{box-sizing:border-box}
.tf a{color:inherit;text-decoration:none}
.tf a:focus-visible,.tf button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:1200px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:15px;line-height:1.65}
.muted{color:#62626a}
.hero{position:relative;isolation:isolate;padding:56px 0 44px;border-bottom:1px solid #e6e6ea}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#edf0f6 1px,transparent 1px),linear-gradient(90deg,#edf0f6 1px,transparent 1px);background-size:32px 32px;-webkit-mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent);mask-image:radial-gradient(75% 100% at 65% 40%,#000,transparent)}
.hero h1{margin:0;max-width:960px;font-size:clamp(34px,4.6vw,56px);font-weight:500;line-height:1.1;letter-spacing:-.035em;text-wrap:balance}
.hero p{margin-top:12px;font-size:17px;color:#62626a;max-width:680px}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:28px 0 0}
.filter{padding:8px 14px;border:1px solid #e1e5ea;background:#fff;color:#17243a;font:inherit;font-size:13px;font-weight:500;cursor:pointer;border-radius:0;transition:background .15s,border-color .15s,color .15s}
.filter:hover{background:#f4f4f6}
.filter[aria-pressed="true"]{background:#111114;border-color:#111114;color:#fff}
.featured{display:grid;grid-template-columns:1.2fr 1fr;gap:0;margin-top:36px;border:1px solid #e6e6ea}
.featured-media{background:linear-gradient(135deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);min-height:300px;display:flex;align-items:flex-end;padding:28px;color:#fff}
.featured-media span{font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;color:#d6d1f0}
.featured-body{padding:32px;display:flex;flex-direction:column;justify-content:center}
.badge{display:inline-block;font-size:12px;font-weight:600;padding:3px 8px;background:#eeeaff;color:#4b2fd1;letter-spacing:.02em}
.featured h2{margin:14px 0 12px;font-size:clamp(22px,2.4vw,30px);font-weight:500;line-height:1.2;letter-spacing:-.02em}
.featured p{color:#62626a}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:18px;font-size:13px;color:#62626a}
.meta .dot{width:3px;height:3px;border-radius:50%;background:#a1a1aa}
.read{margin-top:22px;font-size:14px;font-weight:600;color:#5b35e8;display:inline-flex;align-items:center;gap:6px}
.read:hover{text-decoration:underline}
.grid-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:56px 0 20px;padding-top:28px;border-top:1px solid #e6e6ea}
.grid-head h2{margin:0;font-size:24px;font-weight:500;letter-spacing:-.02em}
.grid-head span{font-size:13px;color:#62626a}
.posts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid #e6e6ea}
.post{display:flex;flex-direction:column;padding:24px;border-right:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea;background:#fff;transition:background .18s}
.post:nth-child(3n){border-right:0}
.post:nth-last-child(-n+3){border-bottom:0}
.post:hover{background:#fafafd}
.post h3{margin:14px 0 10px;font-size:18px;font-weight:600;line-height:1.35;letter-spacing:-.01em}
.post p{font-size:14px;color:#62626a;flex:1}
.post .meta{margin-top:16px;font-size:12.5px}
.empty{padding:40px 24px;border:1px solid #e6e6ea;border-top:0;text-align:center;color:#62626a;font-size:14px}
.newsletter{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:24px 40px;margin:64px 0 24px;padding:28px 32px;background:linear-gradient(120deg,#15122b 0%,#27184f 55%,#4b2fd1 100%);color:#fff}
.newsletter h2{margin:0 0 8px;font-size:24px;font-weight:500;letter-spacing:-.02em}
.newsletter p{margin:0;color:#d6d1f0;font-size:15px}
.newsletter form{display:flex;gap:8px;flex-wrap:wrap}
.newsletter input{height:44px;padding:0 14px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:14px;min-width:220px;border-radius:0}
.newsletter input::placeholder{color:#c8c2e6}
.newsletter input:focus-visible{outline:2px solid #fff;outline-offset:2px}
.newsletter button{height:44px;padding:0 20px;border:0;background:#fff;color:#15122b;font:inherit;font-size:14px;font-weight:600;cursor:pointer;border-radius:0}
.newsletter button:hover{background:#eeeaff}
html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .hero,html[data-theme="dark"] .grid-head,html[data-theme="dark"] .posts,html[data-theme="dark"] .featured,html[data-theme="dark"] .empty{border-color:#2c2c33}
html[data-theme="dark"] .hero::before{background-image:linear-gradient(#1b1b22 1px,transparent 1px),linear-gradient(90deg,#1b1b22 1px,transparent 1px)}
html[data-theme="dark"] .filter{background:#0f0f12;border-color:#2c2c33;color:#f2f2f4}
html[data-theme="dark"] .filter:hover{background:#1a1a20}
html[data-theme="dark"] .filter[aria-pressed="true"]{background:#f2f2f4;border-color:#f2f2f4;color:#111114}
html[data-theme="dark"] .post{background:#0f0f12;border-color:#2c2c33}
html[data-theme="dark"] .post:hover{background:#15151a}
html[data-theme="dark"] .post p,html[data-theme="dark"] .featured p,html[data-theme="dark"] .meta,html[data-theme="dark"] .grid-head span,html[data-theme="dark"] .hero p,html[data-theme="dark"] .empty{color:#a5a5b0}
html[data-theme="dark"] .read{color:#b7a6ff}
@media(max-width:900px){
  .featured{grid-template-columns:1fr}
  .featured-media{min-height:180px}
  .posts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .post:nth-child(3n){border-right:1px solid #2c2c33}
  .post:nth-child(2n){border-right:0}
  .post:nth-last-child(-n+3){border-bottom:1px solid #2c2c33}
  .post:nth-last-child(-n+2){border-bottom:0}
}
@media(max-width:600px){
  .posts{grid-template-columns:1fr}
  .post{border-right:0!important;border-bottom:1px solid #e6e6ea!important}
  .post:last-child{border-bottom:0!important}
  html[data-theme="dark"] .post{border-bottom-color:#2c2c33!important}
  .newsletter{padding:24px 20px}
}
`;