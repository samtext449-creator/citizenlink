export type PostBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "callout"; text: string };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  metaDescription: string;
  keywords: string[];
  category: string;
  date: string;
  isoDate: string;
  readTime: string;
  author: string;
  featured?: boolean;
  body: PostBlock[];
};

export const categories = [
  "All",
  "KRA PIN",
  "Nil returns",
  "Turnover tax",
  "eTIMS",
  "Tax compliance",
  "Product updates",
];

export const posts: Post[] = [
  {
    slug: "how-to-find-kra-pin-online",
    title: "How to find your KRA PIN online using your ID (iTax or Taxflow)",
    excerpt:
      "Lost your KRA PIN? You can retrieve it in minutes using your national ID or passport number. This guide covers both the official KRA iTax portal and Taxflow at taxflow.co.ke, including what to do if your details don't match.",
    metaDescription:
      "Lost your KRA PIN? Learn how to find it online using your ID or passport via KRA iTax or Taxflow (taxflow.co.ke). Step-by-step, free, and safe.",
    keywords: ["find KRA PIN", "lost KRA PIN", "KRA PIN lookup", "retrieve KRA PIN", "KRA PIN via iTax", "Taxflow KRA PIN"],
    category: "KRA PIN",
    date: "6 Dec 2026",
    isoDate: "2026-12-06",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "If you have lost your KRA PIN, you do not need to visit a KRA office. You can retrieve it online using your national ID or passport number. There are two common ways: through the official KRA iTax portal (itax.kra.go.ke), or through a third-party tool like Taxflow (taxflow.co.ke)." },
      { type: "callout", text: "New to Taxflow? Taxflow is a Kenyan tax automation platform that gives you free KRA tools (PIN lookup, PIN verification, obligation checks) and can automate turnover tax and nil return filing. You can use it at https://taxflow.co.ke." },
      { type: "h2", text: "Method 1: Find your KRA PIN on the KRA iTax portal" },
      { type: "ol", items: [
        "Open https://itax.kra.go.ke in your browser.",
        "On the login page, click \"Forgot PIN\" or \"Recover PIN\" (depending on the current layout).",
        "Choose \"Individual\" and enter your national ID or passport number.",
        "Enter the email address or phone number registered on your KRA account.",
        "Submit the request and follow the verification step (OTP or email link).",
        "Your KRA PIN will be displayed, and a recovery message will be sent to your registered contact.",
      ] },
      { type: "h3", text: "If iTax says your details do not match" },
      { type: "ul", items: [
        "The ID number you entered may not be the one on your KRA record (e.g. old ID vs new ID).",
        "The registered email or phone number may no longer be active. If so, you need to update your details at a KRA service centre or through the iTax support process.",
        "For businesses, the PIN recovery is usually tied to the director's PIN or the company email, not an individual ID.",
      ] },
      { type: "h2", text: "Method 2: Find your KRA PIN on Taxflow (taxflow.co.ke)" },
      { type: "ol", items: [
        "Open https://taxflow.co.ke and go to the Tax tools section.",
        "Click \"Find my KRA PIN\".",
        "Enter your ID or passport number and select the taxpayer type (Kenyan Citizen or Alien Resident).",
        "Tick the consent box confirming the details are accurate and that you are the owner or have permission to submit them.",
        "Click \"Find PIN\" and wait for the result.",
      ] },
      { type: "p", text: "Taxflow returns the PIN associated with the ID details you provide. Because PINs are sensitive, you should only run a lookup with your own ID, or with the owner's explicit permission." },
      { type: "h2", text: "What to do after you find your PIN" },
      { type: "ul", items: [
        "Verify the PIN is registered and active (use Verify a KRA PIN on Taxflow).",
        "Check your tax obligations to see whether income tax, turnover tax, or VAT is active.",
        "Download a PIN certificate if you need it for a bank, employer, or tender.",
        "If you manage family or clients, link up to 5 PINs on Taxflow so you can file returns from one account.",
      ] },
      { type: "h2", text: "Is it safe to use a third-party lookup?" },
      { type: "p", text: "A legitimate lookup tool only needs the ID details to match the PIN. It should not ask for your iTax password. Taxflow processes data in line with the Kenya Data Protection Act, 2019. Never share your iTax password or one-time codes with anyone." },
      { type: "quote", text: "Use iTax if you want the official portal. Use Taxflow if you want a faster free lookup and the option to automate filings afterwards." },
    ],
  },
  {
    slug: "file-nil-return-30-april-2027",
    title: "File your nil return by 30 April 2027: what you need to know",
    excerpt:
      "Nil returns for the 2026 tax year are due by 30 April 2027. This guide explains who must file, how Taxflow checks eligibility, how to file on iTax or Taxflow, and what happens if you miss the deadline.",
    metaDescription:
      "Nil return deadline for 2026 is 30 April 2027. Learn who must file a KRA nil return, how to file via iTax or Taxflow (taxflow.co.ke), and penalties for late filing.",
    keywords: ["KRA nil return", "nil return deadline 2027", "file nil return Kenya", "KRA returns", "nil return iTax", "Taxflow nil return"],
    category: "Nil returns",
    date: "12 Jan 2027",
    isoDate: "2027-01-12",
    readTime: "7 min read",
    author: "Taxflow Team",
    featured: true,
    body: [
      { type: "p", text: "Every individual registered for income tax in Kenya is expected to file an annual return, even when they earned no taxable income during the year. That is what a nil return is: a formal declaration that you had no income to report for the period." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) lets you check whether a KRA PIN qualifies for a nil return and file up to 5 PINs from one account. If you just received this article on WhatsApp and you are not sure what Taxflow is, start with the free KRA tools on the site." },
      { type: "h2", text: "Who must file a nil return" },
      { type: "p", text: "If you hold a KRA PIN with an active income tax obligation and did not earn taxable income in 2026, you still need to file. This includes students, dependants, people between jobs, and business owners whose turnover fell below the taxable threshold." },
      { type: "ul", items: [
        "You have a KRA PIN and an active income tax obligation.",
        "You earned no taxable income (no salary, no business income, no rental income) during 2026.",
        "You were not filing a full income tax return for the year.",
      ] },
      { type: "h2", text: "The 2026 deadline" },
      { type: "p", text: "Nil returns for the 2026 tax year are due by 30 April 2027. Filing after the deadline can attract penalties, and KRA may flag your PIN as non-compliant. A non-compliant PIN can block applications for a Tax Compliance Certificate, which is often needed for jobs, tenders, and bank services." },
      { type: "h2", text: "How to file a nil return on iTax" },
      { type: "ol", items: [
        "Log in to https://itax.kra.go.ke with your KRA PIN and password.",
        "Go to Returns, then select Income Tax Return (Individual).",
        "Choose the relevant year of income (2026).",
        "Select the nil return option and confirm there was no income.",
        "Submit the return and download or save the acknowledgement receipt.",
      ] },
      { type: "h2", text: "How Taxflow handles nil returns" },
      { type: "p", text: "Taxflow (https://taxflow.co.ke) automates the checks and the filing for up to 5 KRA PINs on one account. Before filing, it verifies:" },
      { type: "ul", items: [
        "The PIN is registered and active.",
        "The taxpayer name matches KRA records.",
        "The income tax obligation is active.",
        "No income has been reported that would require a full return.",
      ] },
      { type: "p", text: "Only taxpayers who meet the checks proceed to nil return filing. If a taxpayer has income, Taxflow stops and asks for a full return instead. Receipts are delivered by WhatsApp or email." },
      { type: "h2", text: "What if you miss the deadline?" },
      { type: "p", text: "File as soon as possible. Late filing can attract penalties, and the longer a return stays unfiled, the more likely it is to affect your compliance status. If you are unsure whether you qualify for a nil return, check your obligations first before filing." },
      { type: "h2", text: "Managing multiple PINs" },
      { type: "p", text: "If you manage returns for family members or clients, Taxflow lets you link up to 5 KRA PINs with the owner's permission. Every linked PIN records a consent confirmation, and you can unlink it at any time." },
    ],
  },
  {
    slug: "how-turnover-tax-works-kenya",
    title: "How turnover tax works in Kenya (1.5% explained)",
    excerpt:
      "A practical breakdown of the 1.5% turnover tax: who it applies to, how taxable sales are calculated, due dates, PRN payment, and how Taxflow automates filing from sales records.",
    metaDescription:
      "Understand Kenya turnover tax at 1.5%: who must register, how sales are calculated, due dates, PRN, and how to automate filing with Taxflow (taxflow.co.ke).",
    keywords: ["turnover tax Kenya", "1.5% turnover tax", "KRA turnover tax", "PRN Kenya", "automate turnover tax"],
    category: "Turnover tax",
    date: "8 Jan 2027",
    isoDate: "2027-01-08",
    readTime: "8 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Turnover tax is a simplified tax for small businesses in Kenya. It is charged at 1.5% of gross sales and replaces the need to track every business expense for income tax purposes." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) connects your sales system or uploaded file to the KRA filing process: it calculates 1.5%, files the return, and delivers the PRN automatically." },
      { type: "h2", text: "Who turnover tax applies to" },
      { type: "p", text: "Turnover tax applies to resident businesses with annual sales below the VAT registration threshold. Once your sales exceed that threshold, you are expected to register for VAT instead." },
      { type: "h2", text: "How turnover tax is calculated" },
      { type: "p", text: "The calculation is simple: total taxable sales for the month multiplied by 1.5%. For example, KES 400,000 in December sales gives KES 6,000 in turnover tax." },
      { type: "h2", text: "Filing and payment deadlines" },
      { type: "p", text: "Turnover tax returns are due by the 20th of the following month. When you file, KRA issues a Payment Registration Number (PRN), which you use to pay through M-Pesa or your bank." },
      { type: "h2", text: "How to file on iTax" },
      { type: "ol", items: [
        "Log in to https://itax.kra.go.ke.",
        "Go to Returns, then select Turnover Tax Return.",
        "Enter your total sales for the period.",
        "Submit the return and note the PRN generated.",
        "Pay using M-Pesa (Paybill) or your bank, quoting the PRN.",
      ] },
      { type: "h2", text: "How Taxflow automates turnover tax" },
      { type: "ol", items: [
        "Connect your sales system, eTIMS, or upload an Excel/CSV file of sales.",
        "Taxflow validates records and flags duplicates or mismatches.",
        "It calculates 1.5% of total sales.",
        "It prepares and files the return with KRA.",
        "It delivers the PRN and filing confirmation on WhatsApp and email.",
      ] },
      { type: "h2", text: "What you still need to do" },
      { type: "ul", items: [
        "Keep accurate sales records for the month.",
        "Review any flagged issues before filing.",
        "Pay the tax due using the PRN by the deadline.",
      ] },
      { type: "quote", text: "You keep records of sales. Taxflow handles the calculation, the filing, and the PRN." },
    ],
  },
  {
    slug: "getting-started-etims-invoicing",
    title: "Getting started with eTIMS invoicing in Kenya",
    excerpt:
      "What eTIMS is, why electronic tax invoices matter, how to onboard (online portal, mobile app, or system integration), and how Taxflow connects to eTIMS so invoices feed your returns.",
    metaDescription:
      "Beginner guide to KRA eTIMS: electronic tax invoices, onboarding steps, integration options, and how to connect eTIMS to Taxflow (taxflow.co.ke).",
    keywords: ["eTIMS Kenya", "eTIMS invoicing", "KRA eTIMS", "electronic tax invoice", "eTIMS integration"],
    category: "eTIMS",
    date: "3 Jan 2027",
    isoDate: "2027-01-03",
    readTime: "8 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "eTIMS stands for electronic Tax Invoice Management System. It is KRA's platform for issuing and validating electronic tax invoices." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) can pull eTIMS invoices directly, match them to sales records, and use them to prepare returns. If you are new to Taxflow, start with the free invoice verification tool on the site." },
      { type: "h2", text: "Why eTIMS matters" },
      { type: "p", text: "Businesses that issue eTIMS invoices have their sales recorded in a way that matches their tax returns. That reduces disputes, makes compliance easier, and helps buyers verify invoices before payment." },
      { type: "h2", text: "Onboarding options" },
      { type: "ul", items: [
        "Online portal (eTIMS web): for small businesses issuing invoices manually.",
        "Mobile app: for businesses that invoice from a phone.",
        "System integration: connect your POS, ERP, or accounting system to eTIMS.",
        "Third-party integrators: platforms that connect your systems to eTIMS for you.",
      ] },
      { type: "h2", text: "Step-by-step onboarding" },
      { type: "ol", items: [
        "Confirm your KRA PIN and tax obligations are active.",
        "Choose an eTIMS option (portal, app, or integration).",
        "Register on eTIMS and configure your business details.",
        "Set up your invoice template and tax rates.",
        "Issue a test invoice and verify it appears correctly.",
        "Train the staff who will issue and verify invoices.",
      ] },
      { type: "h2", text: "Connecting eTIMS to Taxflow" },
      { type: "p", text: "When Taxflow is connected to your eTIMS data, it can match invoices to sales, check for missing invoices, and prepare turnover tax or VAT returns without manual data entry." },
      { type: "h2", text: "Common mistakes" },
      { type: "ul", items: [
        "Issuing invoices outside eTIMS when you are required to use it.",
        "Not verifying buyer details.",
        "Failing to keep invoice records for the required period.",
        "Ignoring failed or unverified invoices.",
      ] },
    ],
  },
  {
    slug: "verify-kra-pin-and-tcc",
    title: "How to verify a KRA PIN and Tax Compliance Certificate (TCC)",
    excerpt:
      "Verify a KRA PIN and check whether a Tax Compliance Certificate is genuine before you sign a contract, hire a supplier, or accept a tender document. Covers iTax and Taxflow verification.",
    metaDescription:
      "Verify KRA PIN status and check Tax Compliance Certificate (TCC) authenticity. Learn how to verify on iTax or Taxflow (taxflow.co.ke).",
    keywords: ["verify KRA PIN", "Tax Compliance Certificate check", "TCC verification", "KRA PIN status"],
    category: "KRA PIN",
    date: "28 Dec 2026",
    isoDate: "2026-12-28",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Verifying a KRA PIN and a Tax Compliance Certificate (TCC) is basic due diligence. It protects you from dealing with non-compliant suppliers and from accepting fake documents." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) provides free PIN verification and document checks. Enter the PIN or certificate details and Taxflow checks them against KRA records." },
      { type: "h2", text: "Verifying a KRA PIN" },
      { type: "ol", items: [
        "On Taxflow (https://taxflow.co.ke), open the Tax tools section and click \"Verify a KRA PIN\".",
        "Enter the KRA PIN and submit.",
        "Review the result: registered, valid, active, and the taxpayer name.",
      ] },
      { type: "h2", text: "Checking a TCC" },
      { type: "p", text: "A TCC confirms that a taxpayer is compliant with filing and payment obligations. TCCs have a validity period, so an expired certificate is not proof of current compliance." },
      { type: "ul", items: [
        "The PIN format is valid and the status is active.",
        "The taxpayer name matches the entity you are dealing with.",
        "The TCC has not expired.",
        "Where relevant, invoice details match the eTIMS record.",
      ] },
      { type: "h2", text: "Red flags" },
      { type: "ul", items: [
        "The name on the certificate does not match the business or individual.",
        "The certificate number cannot be verified.",
        "The certificate has expired.",
        "The supplier pressures you to skip verification.",
      ] },
      { type: "p", text: "If a document fails verification, do not proceed until it is corrected. Keep a record of your verification check." },
    ],
  },
  {
    slug: "managing-nil-returns-five-pins",
    title: "Managing nil returns for up to 5 KRA PINs on one account",
    excerpt:
      "How to link family or client PINs with the owner's permission, verify eligibility before filing, and keep receipts in one place using Taxflow.",
    metaDescription:
      "Manage nil returns for up to five KRA PINs from one account with Taxflow (taxflow.co.ke). Learn how consent, verification, and filing receipts work.",
    keywords: ["manage KRA PINs", "multiple nil returns", "family KRA PIN", "client KRA PIN"],
    category: "Nil returns",
    date: "19 Dec 2026",
    isoDate: "2026-12-19",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "If you manage returns for family members or clients, logging in to iTax for each person is slow and error-prone. Taxflow lets you link up to 5 KRA PINs to a single account." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) is a Kenyan tax automation platform. Linking a PIN is free to start and requires the owner's permission." },
      { type: "h2", text: "Permission comes first" },
      { type: "p", text: "A KRA PIN can only be linked with the explicit permission of the person it belongs to. Taxflow records that consent, and you can unlink a PIN at any time." },
      { type: "h2", text: "How to link a PIN" },
      { type: "ol", items: [
        "Create or sign in to your Taxflow account at https://taxflow.co.ke.",
        "Go to Linked PINs and click Add PIN.",
        "Enter the PIN and confirm you have the owner's permission.",
        "Complete the verification step.",
        "Repeat for up to 5 PINs.",
      ] },
      { type: "h2", text: "How filing works" },
      { type: "ol", items: [
        "Taxflow checks each PIN against KRA records.",
        "It confirms the taxpayer name and active status.",
        "It checks whether the taxpayer qualifies for a nil return.",
        "Only qualifying taxpayers proceed to filing.",
        "Receipts are sent by WhatsApp or email.",
      ] },
      { type: "h2", text: "If a PIN needs attention" },
      { type: "p", text: "If a linked PIN has an issue (for example, an inactive PIN or income reported), Taxflow alerts you and pauses filing for that PIN until you resolve it." },
    ],
  },
  {
    slug: "product-update-smart-review-checks",
    title: "Product update: smarter review checks before filing",
    excerpt:
      "Taxflow now flags duplicate sales, mismatched totals, and missing obligations before a return is submitted to KRA iTax.",
    metaDescription:
      "Taxflow (taxflow.co.ke) now flags duplicate sales, mismatched totals, and missing tax obligations before a return is submitted to KRA iTax.",
    keywords: ["Taxflow update", "smart review", "tax filing checks", "KRA iTax"],
    category: "Product updates",
    date: "10 Dec 2026",
    isoDate: "2026-12-10",
    readTime: "4 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "We have added a smart review step that runs before any return is submitted to KRA. It checks sales records, totals, and obligations so common errors are caught early." },
      { type: "callout", text: "If you are new to Taxflow, the smart review runs automatically when you automate filings at https://taxflow.co.ke." },
      { type: "h2", text: "What it checks" },
      { type: "ul", items: [
        "Duplicate sales entries.",
        "Mismatched totals between records and the return.",
        "Missing or inactive tax obligations.",
        "Unusual changes compared with previous periods.",
      ] },
      { type: "h2", text: "What happens when a check fails" },
      { type: "p", text: "Taxflow stops the submission and shows you what to review. Nothing is filed until the checks pass or you approve the change." },
    ],
  },
  {
    slug: "kra-pin-registration-guide",
    title: "KRA PIN registration: requirements and steps",
    excerpt:
      "What documents you need, who can register, and how to get a KRA PIN for an individual or business in Kenya. Includes what to do after registration.",
    metaDescription:
      "Complete guide to KRA PIN registration in Kenya for individuals and businesses: requirements, documents, and step-by-step process.",
    keywords: ["KRA PIN registration", "how to register KRA PIN", "business KRA PIN", "individual KRA PIN"],
    category: "KRA PIN",
    date: "2 Dec 2026",
    isoDate: "2026-12-02",
    readTime: "7 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "A KRA PIN is required for employment, business, land transactions, and many financial services in Kenya. Registration can be done online." },
      { type: "h2", text: "Individual registration" },
      { type: "ul", items: [
        "National ID or passport.",
        "Email address and phone number.",
        "Date of birth and residential address.",
      ] },
      { type: "ol", items: [
        "Go to https://itax.kra.go.ke and select New PIN Registration.",
        "Choose Individual.",
        "Fill in your personal details and ID number.",
        "Verify your email and phone number.",
        "Submit and save your PIN and certificate.",
      ] },
      { type: "h2", text: "Business registration" },
      { type: "ul", items: [
        "Certificate of incorporation or business registration.",
        "Directors' KRA PINs.",
        "Physical business address.",
        "Business email and phone number.",
      ] },
      { type: "h2", text: "After registration" },
      { type: "p", text: "Once your PIN is issued, verify it is active and check which tax obligations apply. You can use Taxflow (https://taxflow.co.ke) to check obligations, verify the PIN, and download a PIN certificate." },
      { type: "h2", text: "Common mistakes" },
      { type: "ul", items: [
        "Using an email you no longer access.",
        "Entering an ID number that does not match your documents.",
        "Forgetting to check which obligations are active after registration.",
      ] },
    ],
  },
  {
    slug: "etims-invoice-verification-guide",
    title: "How to verify an eTIMS invoice",
    excerpt:
      "A practical guide for buyers and finance teams to confirm an eTIMS invoice is genuine before processing payment or claiming expenses.",
    metaDescription:
      "Verify eTIMS invoices before payment. Learn what details to check, signs of fake invoices, and how to verify via KRA or Taxflow (taxflow.co.ke).",
    keywords: ["verify eTIMS invoice", "eTIMS verification", "fake eTIMS invoice", "invoice verification Kenya"],
    category: "eTIMS",
    date: "27 Nov 2026",
    isoDate: "2026-11-27",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Buyers and finance teams need to confirm that an eTIMS invoice is genuine before processing payment. A fake invoice can cost you in both cash and compliance." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) includes an invoice verification tool. Paste the invoice details and check them against KRA records before approving payment." },
      { type: "h2", text: "What to verify" },
      { type: "ul", items: [
        "The seller's KRA PIN is active.",
        "The invoice number exists in eTIMS.",
        "The invoice amount and tax match the record.",
        "The buyer details match your business.",
      ] },
      { type: "h2", text: "How to verify" },
      { type: "ol", items: [
        "Open Taxflow's Verify certificates and invoices tool at https://taxflow.co.ke.",
        "Choose eTIMS invoice as the document type.",
        "Enter the invoice number and submit.",
        "Review the result before approving payment.",
      ] },
      { type: "h2", text: "Red flags" },
      { type: "ul", items: [
        "The invoice cannot be verified.",
        "The seller's PIN is inactive.",
        "The amounts look inconsistent with the purchase.",
        "The supplier asks you to pay before verification.",
      ] },
    ],
  },
  {
    slug: "kra-tax-obligations-explained",
    title: "KRA tax obligations explained: VAT, turnover tax and more",
    excerpt:
      "What it means when a tax obligation is active on your PIN, how to check which returns you must file, and what to do if an obligation is wrong.",
    metaDescription:
      "Understand KRA tax obligations on your PIN: VAT, turnover tax, income tax, PAYE, and how to check them via iTax or Taxflow (taxflow.co.ke).",
    keywords: ["KRA tax obligations", "VAT obligations", "income tax Kenya", "turnover tax obligation"],
    category: "Tax compliance",
    date: "20 Nov 2026",
    isoDate: "2026-11-20",
    readTime: "7 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Your tax obligations tell you which returns you must file. If an obligation is active on your PIN, you are expected to file that return for each period." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) has a free My tax obligations tool that shows what is active on a PIN." },
      { type: "h2", text: "Common obligations" },
      { type: "ul", items: [
        "Income tax — annual individual or business return.",
        "Turnover tax — monthly for small businesses.",
        "VAT — monthly once registered.",
        "PAYE — monthly if you employ staff.",
      ] },
      { type: "h2", text: "How to check your obligations" },
      { type: "ol", items: [
        "Open https://taxflow.co.ke and click My tax obligations.",
        "Enter the KRA PIN and submit.",
        "Review the list of active obligations.",
      ] },
      { type: "h2", text: "If an obligation is wrong" },
      { type: "p", text: "If an obligation is active that should not be, contact KRA before the filing deadline. Filing a return for an obligation you should not have can create confusion; ignoring one that is active can lead to penalties." },
    ],
  },
  {
    slug: "tax-exemption-status-kenya",
    title: "Tax exemption status in Kenya: who qualifies",
    excerpt:
      "How income tax exemption works in Kenya, who can apply, what documents support exemption, and how to check an organisation's status.",
    metaDescription:
      "Learn how income tax exemption works in Kenya, who can apply, required documents, and how to check exemption status via Taxflow (taxflow.co.ke).",
    keywords: ["tax exemption Kenya", "income tax exemption", "KRA exemption status", "exempt organisation"],
    category: "Tax compliance",
    date: "15 Nov 2026",
    isoDate: "2026-11-15",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Some organisations are exempt from income tax, usually because of their charitable, educational, or public-benefit purpose." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) includes a free Tax exemption status tool to check whether an organisation is exempt." },
      { type: "h2", text: "Who can qualify" },
      { type: "p", text: "Exemption is not automatic. An organisation must apply and receive approval from KRA before it can be treated as exempt." },
      { type: "h2", text: "Supporting documents" },
      { type: "ul", items: [
        "Certificate of registration.",
        "Constitution or governing documents.",
        "KRA exemption approval letter.",
      ] },
      { type: "h2", text: "Checking status" },
      { type: "ol", items: [
        "Open https://taxflow.co.ke and click Tax exemption status.",
        "Enter the KRA PIN of the organisation.",
        "Review the result before relying on the exemption status for a transaction.",
      ] },
    ],
  },
  {
    slug: "avoid-late-filing-penalties",
    title: "How to avoid KRA late filing penalties",
    excerpt:
      "Why returns are filed late, how penalties accumulate, and how reminders and automation help you stay ahead of deadlines.",
    metaDescription:
      "Avoid KRA late filing penalties with reminders, automation, and a clear filing calendar. Learn how penalties work and how Taxflow helps.",
    keywords: ["KRA penalties", "late filing penalty", "KRA deadlines", "tax compliance Kenya"],
    category: "Tax compliance",
    date: "10 Nov 2026",
    isoDate: "2026-11-10",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Late filing penalties are avoidable. Most late returns happen because of missed deadlines, missing records, or uncertainty about which returns apply." },
      { type: "h2", text: "Why returns are filed late" },
      { type: "ul", items: [
        "Deadlines are forgotten.",
        "Records are incomplete.",
        "The taxpayer is unsure which obligation applies.",
        "Multiple PINs are managed manually.",
      ] },
      { type: "h2", text: "How automation helps" },
      { type: "p", text: "Taxflow (https://taxflow.co.ke) schedules runs, checks PINs and obligations, and files returns automatically. You get receipts and alerts when a PIN needs attention." },
      { type: "ol", items: [
        "Connect your sales records or link your PINs.",
        "Set your filing preferences (for example, auto-file turnover tax).",
        "Taxflow checks eligibility and prepares the return.",
        "You review anything flagged, then Taxflow files and delivers the PRN.",
      ] },
      { type: "h2", text: "Build a filing calendar" },
      { type: "ul", items: [
        "Nil returns (2026 tax year): 30 April 2027.",
        "Turnover tax: 20th of each following month.",
        "VAT: 20th of each following month.",
        "PAYE: 9th of each following month.",
      ] },
    ],
  },
  {
    slug: "vat-return-filing-deadlines",
    title: "VAT return filing deadlines in Kenya",
    excerpt:
      "VAT returns are due by the 20th of the following month. What records to keep, how to file, and how to avoid penalties.",
    metaDescription:
      "VAT return filing in Kenya: due dates, required records, how to file, and how to avoid late VAT penalties.",
    keywords: ["VAT return Kenya", "VAT deadlines", "VAT filing", "KRA VAT"],
    category: "Tax compliance",
    date: "4 Nov 2026",
    isoDate: "2026-11-04",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "VAT returns are filed monthly and are due by the 20th of the following month. Missing the deadline can attract penalties and interest." },
      { type: "h2", text: "Records to keep" },
      { type: "ul", items: [
        "Sales invoices issued.",
        "Purchase invoices received.",
        "Credit and debit notes.",
        "Import and export documents.",
      ] },
      { type: "h2", text: "How to file on time" },
      { type: "ol", items: [
        "Reconcile your sales and purchase records before the deadline.",
        "Log in to https://itax.kra.go.ke and open the VAT return.",
        "Enter your figures and submit.",
        "Pay any VAT due using the PRN generated by KRA.",
        "Save the acknowledgement and payment confirmation.",
      ] },
      { type: "h2", text: "Where Taxflow fits" },
      { type: "p", text: "If you use eTIMS or a sales system connected to Taxflow (https://taxflow.co.ke), your invoices and sales records can be matched before filing, reducing the risk of mismatched totals." },
    ],
  },
  {
    slug: "how-to-pay-kra-using-prn",
    title: "How to pay KRA using a Payment Registration Number (PRN)",
    excerpt:
      "What a PRN is, how to generate one when you file, and how to pay via M-Pesa, bank, or card. Includes how to confirm payment.",
    metaDescription:
      "Pay KRA tax using a PRN via M-Pesa or bank. Learn what a PRN is, how to generate one, and how to confirm payment.",
    keywords: ["PRN Kenya", "pay KRA", "Payment Registration Number", "M-Pesa KRA"],
    category: "Tax compliance",
    date: "29 Oct 2026",
    isoDate: "2026-10-29",
    readTime: "5 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "A Payment Registration Number (PRN) is a reference KRA issues when you file or need to pay tax. You use it to pay through M-Pesa, your bank, or the KRA portal." },
      { type: "h2", text: "How to pay" },
      { type: "ol", items: [
        "Generate the PRN when you file, or from iTax if you need to pay an existing liability.",
        "Select the payment channel: M-Pesa, bank, or card.",
        "Enter the PRN and the amount.",
        "Keep the confirmation message as your receipt.",
      ] },
      { type: "h2", text: "Confirming payment" },
      { type: "p", text: "After payment, confirm that the amount reflects against the PRN. If it does not, contact KRA with your payment confirmation." },
      { type: "callout", text: "When you automate filings on Taxflow (https://taxflow.co.ke), the PRN is delivered to you on WhatsApp and email as soon as the return is filed." },
    ],
  },
  {
    slug: "etims-onboarding-checklist",
    title: "eTIMS onboarding checklist for Kenyan businesses",
    excerpt:
      "Everything you need before onboarding to eTIMS: business details, system choice, invoice controls, and staff training.",
    metaDescription:
      "Prepare for eTIMS onboarding with a complete checklist: KRA requirements, system options, invoice controls, and staff training.",
    keywords: ["eTIMS onboarding", "eTIMS checklist", "KRA eTIMS setup", "eTIMS integration"],
    category: "eTIMS",
    date: "22 Oct 2026",
    isoDate: "2026-10-22",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Onboarding to eTIMS is easier when you prepare in advance. Use this checklist to make sure nothing is missed." },
      { type: "h2", text: "Before onboarding" },
      { type: "ul", items: [
        "Confirm your KRA PIN is active.",
        "Confirm your tax obligations.",
        "Choose an eTIMS option: portal, mobile app, or integration.",
        "Decide who will issue and verify invoices.",
      ] },
      { type: "h2", text: "During onboarding" },
      { type: "ul", items: [
        "Set up your business details and invoice template.",
        "Issue a test invoice and verify it.",
        "Train staff who handle invoices.",
      ] },
      { type: "h2", text: "After onboarding" },
      { type: "p", text: "Keep invoice records, monitor for errors, and connect your sales system so invoices feed your returns automatically. Taxflow (https://taxflow.co.ke) can match eTIMS invoices with sales records before filing." },
    ],
  },
  {
    slug: "nil-return-vs-income-tax-return",
    title: "Nil return vs income tax return: what's the difference?",
    excerpt:
      "Who qualifies for a nil return, when you need a full income tax return, and what happens if you file the wrong one.",
    metaDescription:
      "Understand the difference between a KRA nil return and a full income tax return, who should file each, and common mistakes.",
    keywords: ["nil return vs income tax", "KRA nil return", "income tax return Kenya"],
    category: "Nil returns",
    date: "16 Oct 2026",
    isoDate: "2026-10-16",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "A nil return declares that you had no income for the period. A full income tax return reports actual income and expenses. Filing the wrong one can cause problems." },
      { type: "h2", text: "When a nil return applies" },
      { type: "p", text: "If you had no taxable income during the year and your income tax obligation is active, you file a nil return." },
      { type: "h2", text: "When a full return applies" },
      { type: "p", text: "If you earned income from employment, business, rental, or other sources, you need a full return with the corresponding details." },
      { type: "h2", text: "Common mistakes" },
      { type: "ul", items: [
        "Filing a nil return when you had income.",
        "Filing a full return when a nil return was required.",
        "Forgetting to file at all.",
      ] },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) checks the taxpayer's eligibility before filing a nil return, and stops if income has been reported." },
    ],
  },
  {
    slug: "turnover-tax-vs-vat",
    title: "Turnover tax vs VAT: which applies to your business?",
    excerpt:
      "When turnover tax applies, when you must register for VAT, and how to plan for both as your sales grow.",
    metaDescription:
      "Compare turnover tax and VAT in Kenya: thresholds, rates, filing obligations, and how to know which applies to your business.",
    keywords: ["turnover tax vs VAT", "VAT registration Kenya", "turnover tax threshold"],
    category: "Turnover tax",
    date: "9 Oct 2026",
    isoDate: "2026-10-09",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Turnover tax and VAT are different taxes with different rates and thresholds. Knowing which applies helps you file the right return." },
      { type: "h2", text: "Turnover tax" },
      { type: "p", text: "Turnover tax is 1.5% of gross sales for small businesses below the VAT threshold." },
      { type: "h2", text: "VAT" },
      { type: "p", text: "VAT is charged on taxable supplies once a business exceeds the VAT registration threshold. VAT-registered businesses file monthly returns." },
      { type: "h2", text: "Planning ahead" },
      { type: "ul", items: [
        "Monitor your sales against the VAT threshold.",
        "Keep records that support both turnover tax and VAT.",
        "Plan for the switch to VAT before you cross the threshold.",
      ] },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) helps small businesses track sales and automate turnover tax filings; as you grow, the same sales records help you prepare for VAT." },
    ],
  },
  {
    slug: "how-to-check-tcc-status",
    title: "How to check your Tax Compliance Certificate status",
    excerpt:
      "When a TCC is needed, how to check its validity, and what to do if it has expired.",
    metaDescription:
      "Check Tax Compliance Certificate (TCC) status online. Learn why TCCs matter for tenders, contracts, and compliance.",
    keywords: ["TCC status Kenya", "Tax Compliance Certificate", "check TCC online"],
    category: "Tax compliance",
    date: "2 Oct 2026",
    isoDate: "2026-10-02",
    readTime: "5 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "A Tax Compliance Certificate (TCC) shows that you are up to date with your tax obligations. It is often required for tenders, contracts, and some financial services." },
      { type: "h2", text: "When a TCC is needed" },
      { type: "ul", items: [
        "Government tenders.",
        "Some private contracts.",
        "Certain licence applications.",
      ] },
      { type: "h2", text: "Checking validity" },
      { type: "p", text: "Verify the TCC through KRA's systems or Taxflow's verification tool at https://taxflow.co.ke. Check the expiry date and that the taxpayer details match." },
      { type: "h2", text: "If it has expired" },
      { type: "p", text: "File any outstanding returns, pay any tax due, and apply for a new certificate." },
    ],
  },
  {
    slug: "how-to-download-kra-pin-certificate",
    title: "How to download your KRA PIN certificate",
    excerpt:
      "Request and download a PDF copy of your KRA PIN certificate for bank, tender, or employment requirements.",
    metaDescription:
      "Download a KRA PIN certificate as PDF. Learn when you need one and how to request it via iTax or Taxflow (taxflow.co.ke).",
    keywords: ["KRA PIN certificate download", "KRA PIN PDF", "PIN certificate Kenya"],
    category: "KRA PIN",
    date: "25 Sep 2026",
    isoDate: "2026-09-25",
    readTime: "5 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "A KRA PIN certificate is a PDF that shows your PIN and taxpayer details. Banks, employers, and tender committees often ask for it." },
      { type: "h2", text: "Requesting a certificate" },
      { type: "ol", items: [
        "Open https://taxflow.co.ke and click Get a PIN certificate.",
        "Enter your KRA PIN and submit.",
        "Download the generated PDF certificate.",
      ] },
      { type: "h2", text: "When you need one" },
      { type: "ul", items: [
        "Opening a bank account.",
        "Applying for a job.",
        "Bidding for tenders.",
        "Registering a business.",
      ] },
    ],
  },
  {
    slug: "tax-station-and-service-office",
    title: "How to find your assigned KRA tax station",
    excerpt:
      "Your tax station determines where you get in-person support. Learn how to find yours and what services are available.",
    metaDescription:
      "Find your assigned KRA tax station and service office. Learn how stations are assigned and what services they offer.",
    keywords: ["KRA tax station", "KRA service office", "tax station lookup"],
    category: "Tax compliance",
    date: "18 Sep 2026",
    isoDate: "2026-09-18",
    readTime: "5 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Your tax station is the KRA office responsible for your PIN. It handles in-person support, document submissions, and some compliance matters." },
      { type: "h2", text: "Finding your station" },
      { type: "p", text: "Use the My tax station tool on Taxflow (https://taxflow.co.ke) to find your assigned station and service office." },
      { type: "h2", text: "What stations handle" },
      { type: "ul", items: [
        "Document submissions.",
        "PIN and obligation queries.",
        "Compliance support.",
        "Taxpayer education.",
      ] },
    ],
  },
  {
    slug: "automating-turnover-tax-filings",
    title: "How automating turnover tax filings saves time",
    excerpt:
      "From sales records to PRN in one flow: what automation handles and what you still review.",
    metaDescription:
      "Automate turnover tax filing in Kenya with Taxflow (taxflow.co.ke): connect sales data, calculate 1.5% tax, file, and receive your PRN automatically.",
    keywords: ["automate turnover tax", "tax automation Kenya", "turnover tax filing"],
    category: "Turnover tax",
    date: "11 Sep 2026",
    isoDate: "2026-09-11",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Turnover tax filing involves collecting sales, calculating 1.5%, filing the return, and paying via PRN. Automation connects these steps so you do not have to repeat them every month." },
      { type: "h2", text: "What automation handles" },
      { type: "ul", items: [
        "Collecting sales from your POS, eTIMS, or uploaded files.",
        "Validating records and removing duplicates.",
        "Calculating tax due.",
        "Filing the return and delivering the PRN.",
      ] },
      { type: "h2", text: "What you still review" },
      { type: "p", text: "You should still review unusual changes, approve filings if required by your rules, and keep an eye on notifications." },
      { type: "callout", text: "Try it at https://taxflow.co.ke — connect a sales file or sales system and see the flow from sales records to PRN." },
    ],
  },
  {
    slug: "product-update-api-integrations",
    title: "Product update: developer API integrations",
    excerpt:
      "Connect your POS, ERP, or eTIMS system to Taxflow for automated sales capture and filing.",
    metaDescription:
      "Taxflow developer APIs let you connect POS, ERP, and eTIMS systems for automated tax workflows.",
    keywords: ["Taxflow API", "tax API Kenya", "eTIMS integration", "POS tax integration"],
    category: "Product updates",
    date: "4 Sep 2026",
    isoDate: "2026-09-04",
    readTime: "5 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "We are opening developer APIs so businesses and integrators can connect their systems directly to Taxflow (https://taxflow.co.ke)." },
      { type: "h2", text: "What you can build" },
      { type: "ul", items: [
        "Push sales from a POS or ERP into Taxflow.",
        "Pull filing status and PRNs into your dashboards.",
        "Trigger filing runs from your own workflows.",
      ] },
      { type: "h2", text: "Security" },
      { type: "p", text: "Credentials are issued per integration. Keep them on your server and never expose them in client code." },
    ],
  },
  {
    slug: "etims-penalties-and-compliance",
    title: "eTIMS penalties and compliance: what to watch",
    excerpt:
      "What happens if you fail to onboard eTIMS, and how to stay compliant without disrupting operations.",
    metaDescription:
      "Understand eTIMS compliance requirements and penalties in Kenya, and how to keep invoices compliant.",
    keywords: ["eTIMS penalties", "eTIMS compliance", "KRA eTIMS penalty"],
    category: "eTIMS",
    date: "28 Aug 2026",
    isoDate: "2026-08-28",
    readTime: "6 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "eTIMS compliance is about issuing and keeping electronic tax invoices in the required format. Non-compliance can attract penalties." },
      { type: "h2", text: "Staying compliant" },
      { type: "ul", items: [
        "Issue invoices through an approved eTIMS option.",
        "Verify invoices before issuing.",
        "Keep records for the required period.",
        "Monitor for failed or unverified invoices.",
      ] },
      { type: "h2", text: "If something goes wrong" },
      { type: "p", text: "Correct errors promptly, keep evidence of corrections, and contact KRA if you cannot resolve an issue through the system." },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) can verify invoices and match eTIMS records to sales so mismatches are caught before filing." },
    ],
  },
  {
    slug: "nil-return-deadline-calendar",
    title: "KRA filing calendar: key dates for 2027",
    excerpt:
      "A single calendar of nil return, turnover tax, VAT, PAYE, and income tax deadlines for 2027.",
    metaDescription:
      "KRA filing deadlines 2027 calendar: nil returns, turnover tax, VAT, PAYE, and income tax due dates at a glance.",
    keywords: ["KRA deadlines 2027", "tax filing calendar Kenya", "KRA due dates"],
    category: "Nil returns",
    date: "21 Aug 2026",
    isoDate: "2026-08-21",
    readTime: "4 min read",
    author: "Taxflow Team",
    body: [
      { type: "p", text: "Keep this calendar handy. Missing a KRA deadline can lead to penalties and compliance issues." },
      { type: "h2", text: "2027 deadlines" },
      { type: "ul", items: [
        "Nil returns (2026 tax year): 30 April 2027.",
        "Turnover tax: 20th of each following month.",
        "VAT: 20th of each following month.",
        "PAYE: 9th of each following month.",
      ] },
      { type: "callout", text: "Taxflow (https://taxflow.co.ke) schedules turnover tax runs on the 1st of each month and delivers PRNs automatically." },
    ],
  },
];

export const getPostBySlug = (slug: string) => posts.find((p) => p.slug === slug);