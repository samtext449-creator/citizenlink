import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../../components/Footer";
import Header from "../../../components/Header";
import ShareBar from "../../../components/ShareBar";
import SubscribeBox from "../../../components/SubscribeBox";
import { getPostBySlug, posts } from "../../../lib/posts";

const inter = Inter({ subsets: ["latin"] });

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<Params> },
): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Article not found – Taxflow" };
  }

  return {
    title: `${post.title} | Taxflow`,
    description: post.metaDescription,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.metaDescription,
      type: "article",
      url: `/blog/${post.slug}`,
      publishedTime: post.isoDate,
      authors: [post.author],
      tags: post.keywords,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.metaDescription,
    },
  };
}

const faqs = [
  {
    q: "Is VAT the same as sales tax?",
    a: "No. VAT (Value Added Tax) and sales tax are different systems. Sales tax is usually charged once at the final point of sale to the consumer. VAT is charged at each stage of the supply chain, and registered businesses can deduct the VAT they paid on purchases (input VAT) from the VAT they collect on sales (output VAT). In Kenya, VAT is governed by the VAT Act and administered by KRA.",
  },
  {
    q: "Who actually pays VAT?",
    a: "VAT is ultimately paid by the final consumer, because it is included in the price of goods and services. However, registered businesses act as collection agents: they charge VAT on their sales, claim credit for VAT paid on purchases, and remit the difference to KRA. If input VAT exceeds output VAT, a business may be entitled to a refund or carry forward the credit.",
  },
  {
    q: "Does every business need to register for VAT?",
    a: "No. VAT registration is required once a business's taxable sales exceed the threshold set by KRA. Businesses below the threshold are not required to register, though they can choose to register voluntarily if it makes sense for their customers. Small businesses below the threshold usually fall under turnover tax instead of VAT. Always check the current threshold on the KRA website before making a decision.",
  },
  {
    q: "What is the difference between input VAT and output VAT?",
    a: "Output VAT is the VAT a business charges on its sales and collects from customers. Input VAT is the VAT a business pays on its purchases and expenses. When filing a VAT return, a business subtracts input VAT from output VAT and pays the difference to KRA. If input VAT is higher than output VAT, the difference can be carried forward or claimed as a refund, subject to KRA rules.",
  },
];

export default async function BlogPostPage(
  { params }: { params: Promise<Params> },
) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const related = posts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.isoDate,
    author: { "@type": "Organization", name: post.author },
    publisher: {
      "@type": "Organization",
      name: "Taxflow",
      url: "https://taxflow.co.ke",
    },
    keywords: post.keywords.join(", "),
    articleSection: post.category,
  };

  // FAQ JSON-LD so Google can show rich results for the questions
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className={`tf ${inter.className}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <Header />

      <main className="w">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/blog">Blog</Link>
          <span aria-hidden="true">/</span>
          <span>{post.category}</span>
        </nav>

        <article className="post-wrap">
          <header className="post-head">
            <span className="badge">{post.category}</span>
            <h1>{post.title}</h1>
            <p className="lead">{post.excerpt}</p>
            <div className="meta">
              <span>{post.author}</span>
              <span className="dot" aria-hidden="true" />
              <time dateTime={post.isoDate}>{post.date}</time>
              <span className="dot" aria-hidden="true" />
              <span>{post.readTime}</span>
            </div>

            <ShareBar title={post.title} slug={post.slug} />
          </header>

          <aside className="explainer" aria-label="What is Taxflow">
            <b>New to Taxflow?</b>{" "}
            Taxflow is a Kenyan tax automation platform at{" "}
            <a href="https://taxflow.co.ke" target="_blank" rel="noopener noreferrer">
              taxflow.co.ke
            </a>{" "}
            with free KRA tools (PIN lookup, PIN verification, obligation checks) and automation
            for turnover tax and nil returns.
          </aside>

          <div className="prose">
            {post.body.map((block, i) => {
              if (block.type === "h2") return <h2 key={i}>{block.text}</h2>;
              if (block.type === "h3") return <h3 key={i}>{block.text}</h3>;
              if (block.type === "p") return <p key={i}>{block.text}</p>;
              if (block.type === "quote") return <blockquote key={i}>{block.text}</blockquote>;
              if (block.type === "callout")
                return (
                  <div className="callout" key={i}>
                    {block.text}
                  </div>
                );
              if (block.type === "ol")
                return (
                  <ol key={i}>
                    {block.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ol>
                );
              return (
                <ul key={i}>
                  {block.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              );
            })}
          </div>

          <footer className="post-foot">
            <div className="tags">
              {post.keywords.map((k) => (
                <span className="tag" key={k}>
                  {k}
                </span>
              ))}
            </div>
            <ShareBar title={post.title} slug={post.slug} compact />
          </footer>

          <div className="back-row">
            <Link href="/blog" className="back">
              ← Back to blog
            </Link>
          </div>
        </article>

        {/* Frequently Asked Questions */}
        <section className="faq" aria-label="Frequently Asked Questions">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {faqs.map((f, i) => (
              <details key={i} className="faq-item" open={i === 0}>
                <summary>{f.q}</summary>
                <div className="faq-answer">{f.a}</div>
              </details>
            ))}
          </div>
        </section>

        {/* Newsletter / Subscribe section */}
        <SubscribeBox />

        {related.length > 0 && (
          <section className="related" aria-label="Related articles">
            <h2>Related articles</h2>
            <div className="related-grid">
              {related.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="related-card">
                  <span className="badge">{p.category}</span>
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                  <span className="read">Read article →</span>
                </Link>
              ))}
            </div>
          </section>
        )}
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
.tf a:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.w{max-width:820px;margin:0 auto;padding:0 24px}
.tf p{margin:0;font-size:16px;line-height:1.7}
.muted{color:#62626a}
.crumbs{display:flex;align-items:center;gap:8px;padding:24px 0 0;font-size:13px;color:#62626a}
.crumbs a:hover{text-decoration:underline}
.post-wrap{padding:36px 0 24px}
.post-head{max-width:760px}
.badge{display:inline-block;font-size:12px;font-weight:600;padding:3px 8px;background:#eeeaff;color:#4b2fd1;letter-spacing:.02em}
.post-head h1{margin:14px 0 12px;font-size:clamp(28px,3.6vw,44px);font-weight:500;line-height:1.15;letter-spacing:-.03em;text-wrap:balance}
.lead{font-size:18px;color:#62626a;line-height:1.65}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:20px;font-size:13px;color:#62626a}
.meta .dot{width:3px;height:3px;border-radius:50%;background:#a1a1aa}
.explainer{margin-top:20px;padding:14px 16px;border:1px solid #e6e6ea;background:#f7f7f9;font-size:13.5px;line-height:1.6;color:#26262e}
.explainer b{font-weight:600}
.explainer a{color:#5b35e8;font-weight:600;text-decoration:underline}
.prose{padding-top:28px;max-width:720px;border-top:1px solid #e6e6ea;margin-top:24px}
.prose h2{margin:32px 0 12px;font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.25}
.prose h3{margin:22px 0 10px;font-size:18px;font-weight:600;letter-spacing:-.01em}
.prose p{margin:0 0 16px;color:#26262e}
.prose ul,.prose ol{margin:0 0 18px;padding-left:22px;display:flex;flex-direction:column;gap:8px}
.prose li{font-size:16px;line-height:1.65;color:#26262e}
.prose blockquote{margin:24px 0;padding:16px 20px;border-left:3px solid #6d4aff;background:#f7f7f9;font-size:16px;color:#17243a}
.callout{margin:24px 0;padding:16px 18px;border:1px solid #e6e6ea;background:#f7f7f9;font-size:14px;line-height:1.65;color:#26262e}
.callout a{color:#5b35e8;font-weight:600;text-decoration:underline}
.post-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-top:40px;padding-top:24px;border-top:1px solid #e6e6ea}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tag{font-size:11px;color:#5b35e8;background:#f3f0ff;padding:2px 8px}
.back-row{margin-top:22px}
.back{font-size:14px;font-weight:600;color:#5b35e8}
.back:hover{text-decoration:underline}

/* FAQ */
.faq{margin:56px 0 0;padding-top:32px;border-top:1px solid #e6e6ea}
.faq h2{margin:0 0 20px;font-size:24px;font-weight:600;letter-spacing:-.02em}
.faq-list{border-top:1px solid #e6e6ea}
.faq-item{border-bottom:1px solid #e6e6ea;padding:18px 0}
.faq-item summary{cursor:pointer;font-size:16px;font-weight:600;line-height:1.4;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary::after{content:"+";font-size:20px;font-weight:400;color:#62626a;flex:none}
.faq-item[open] summary::after{content:"−"}
.faq-answer{margin-top:12px;font-size:15px;line-height:1.7;color:#26262e;max-width:720px}

/* Related */
.related{margin:48px 0 24px;padding-top:32px;border-top:1px solid #e6e6ea}
.related h2{margin:0 0 20px;font-size:22px;font-weight:500;letter-spacing:-.02em}
.related-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.related-card{display:flex;flex-direction:column;padding:20px;border:1px solid #e6e6ea;background:#fff;transition:background .18s}
.related-card:hover{background:#fafafd}
.related-card h3{margin:12px 0 8px;font-size:16px;font-weight:600;line-height:1.35}
.related-card p{margin:0;font-size:13.5px;color:#62626a;flex:1}
.related-card .read{margin-top:14px;font-size:13.5px;font-weight:600;color:#5b35e8}

html[data-theme="dark"] .tf{background:#0f0f12;color:#f2f2f4}
html[data-theme="dark"] .meta,html[data-theme="dark"] .lead,html[data-theme="dark"] .crumbs,html[data-theme="dark"] .related-card p,html[data-theme="dark"] .faq-answer{color:#a5a5b0}
html[data-theme="dark"] .meta,html[data-theme="dark"] .post-foot,html[data-theme="dark"] .related,html[data-theme="dark"] .related-card,html[data-theme="dark"] .explainer,html[data-theme="dark"] .prose,html[data-theme="dark"] .callout,html[data-theme="dark"] .faq,html[data-theme="dark"] .faq-list,html[data-theme="dark"] .faq-item{border-color:#2c2c33}
html[data-theme="dark"] .explainer,html[data-theme="dark"] .callout{background:#17171c;color:#e4e4ec}
html[data-theme="dark"] .prose p,html[data-theme="dark"] .prose li{color:#e4e4ec}
html[data-theme="dark"] .prose blockquote{background:#17171c;color:#f2f2f4}
html[data-theme="dark"] .related-card{background:#0f0f12}
html[data-theme="dark"] .related-card:hover{background:#15151a}
html[data-theme="dark"] .tag{background:#1e1a35;color:#b7a6ff}
html[data-theme="dark"] .back,html[data-theme="dark"] .related-card .read,html[data-theme="dark"] .explainer a,html[data-theme="dark"] .callout a{color:#b7a6ff}
html[data-theme="dark"] .faq-item summary::after{color:#a5a5b0}

@media(max-width:700px){
  .related-grid{grid-template-columns:1fr}
  .post-head h1{font-size:clamp(26px,7vw,34px)}
}

/* Print styles */
@media print{
  .hd, .ft, .crumbs, .explainer, .share, .post-foot, .back-row, .related, .faq, .subscribe, .sub-note{display:none !important}
  .tf{background:#fff;color:#000}
  .w{max-width:100%;padding:0}
  .post-wrap{padding:0}
  .post-head h1{font-size:26px}
  .lead{font-size:14px;color:#333}
  .meta{color:#333;border-color:#ccc}
  .prose{border-top:1px solid #ccc;padding-top:16px}
  .prose h2{font-size:18px;page-break-after:avoid}
  .prose h3{font-size:16px;page-break-after:avoid}
  .prose p,.prose li{font-size:13px;line-height:1.55;color:#000}
  .prose blockquote,.callout{border:1px solid #ccc;background:#fff;color:#000}
  a{text-decoration:none;color:#000}
  a[href]::after{content:" (" attr(href) ")";font-size:11px;color:#555}
}
`;