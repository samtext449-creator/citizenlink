"use client";

import { useEffect, useRef, useState } from "react";
import ToolModal, { type ModalTool } from "./ToolModal";

// Replace "#" with actual page addresses.
const links = [
  ["Pricing", "/pricing"],
];

// Products dropdown
const products = [
  {
    heading: "Tax tools",
    items: [
      ["Find my KRA PIN", "Get your PIN with your ID details", "#tools"],
      ["Verify a KRA PIN", "Check that a PIN is valid and active", "#tools"],
      ["Tax obligations", "See what is active on a PIN", "#tools"],
    ],
  },
  {
    heading: "Automation",
    items: [
      ["Turnover tax", "From sales records to PRN", "#turnover"],
      ["Nil returns", "Up to 5 KRA PINs on one account", "#nil-returns"],
      ["Solora AI", "Describe a task in plain English", "#"],
    ],
  },
];

// Point these to real blog articles instead of "#"
const guides = [
  ["File your nil return by 30 April 2027", "/blog/file-nil-return-30-april-2027"],
  ["How turnover tax works", "/blog/how-turnover-tax-works-kenya"],
  ["Getting started with eTIMS", "/blog/getting-started-etims-invoicing"],
];

// Map Services dropdown titles to the modal titles / actions / icons used in ToolModal's forms
const serviceToolMap: Record<string, ModalTool> = {
  "Nil Returns": {
    title: "File my returns",
    action: "File return",
    icon: "M7 3h7l4 4v14H7zM14 3v4h4M12 18v-7M9 14l3-3 3 3",
  },
  "Turnover Tax": {
    title: "My tax obligations",
    action: "Check obligations",
    icon: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  },
  "Tax Obligations": {
    title: "My tax obligations",
    action: "Check obligations",
    icon: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",
  },
  "Tax Exemption": {
    title: "Tax exemption status",
    action: "Check exemption",
    icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6",
  },
  "Compliance Services": {
    title: "Verify certificates and invoices",
    action: "Verify document",
    icon: "M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 3-4",
  },
  "KRA PIN Lookup": {
    title: "Find my KRA PIN",
    action: "Find PIN",
    icon: "M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5",
  },
  "KRA PIN Verification": {
    title: "Verify a KRA PIN",
    action: "Verify PIN",
    icon: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  },
  "PIN Certificate Request": {
    title: "Get a PIN certificate",
    action: "Request certificate",
    icon: "M12 3v12M7 10l5 5 5-5M4 20h16",
  },
  "eTIMS Invoice Verification": {
    title: "Verify certificates and invoices",
    action: "Verify document",
    icon: "M7 3h7l4 4v14H7zM14 3v4h4M10 14l2 2 3-4",
  },
};

// Services dropdown
const services = [
  {
    heading: "Tax Filing & Returns",
    description: "Prepare and process your tax returns.",
    items: [
      ["Nil Returns", "Prepare and file nil tax returns", "#nil-returns"],
      ["Turnover Tax", "Simplify turnover tax preparation", "#turnover"],
    ],
  },
  {
    heading: "Tax Compliance",
    description: "Manage your tax obligations and compliance.",
    items: [
      ["Tax Obligations", "Check active tax obligations", "#obligations"],
      ["Tax Exemption", "Access tax exemption services", "#exemption"],
      ["Compliance Services", "Access essential compliance services", "#compliance"],
    ],
  },
  {
    heading: "Taxpayer Lookup & Verification",
    description: "Retrieve and verify taxpayer information.",
    items: [
      ["KRA PIN Lookup", "Find a KRA PIN using ID details", "#tools"],
      ["KRA PIN Verification", "Verify taxpayer PIN information", "#tools"],
      ["PIN Certificate Request", "Request a KRA PIN certificate", "#certificate"],
      ["eTIMS Invoice Verification", "Verify eTIMS invoice details", "#etims"],
    ],
  },
];

// Developer integrations dropdown
const integrations = [
  {
    heading: "Developer APIs",
    description: "Connect your applications to TaxFlow services.",
    items: [
      ["API Overview", "Explore the TaxFlow API platform", "#"],
      ["Available APIs", "Discover available API services", "#"],
      ["Authentication", "Understand API authentication", "#"],
      ["API Credentials", "Manage developer access credentials", "#"],
    ],
  },
  {
    heading: "Documentation",
    description: "Technical references for building integrations.",
    items: [
      ["API Reference", "Explore endpoints and request formats", "#"],
      ["Getting Started", "Set up your first integration", "#"],
      ["Integration Guides", "Follow implementation guides", "#"],
      ["Webhooks", "Learn about event notifications", "#"],
    ],
  },
  {
    heading: "Developer Resources",
    description: "Tools and support for development teams.",
    items: [
      ["Code Examples", "Explore integration examples", "#"],
      ["API Updates", "Review platform changes and updates", "/api-updates"],
      ["Developer Support", "Get help with your integration", "#"],
    ],
  },
];

// eTIMS dropdown
const etims = [
  {
    heading: "eTIMS Invoicing",
    description: "Create and manage electronic tax invoices.",
    items: [
      ["Create eTIMS Invoice", "Generate electronic tax invoices", "#etims-invoicing"],
      ["Manage Invoices", "Access and manage invoice records", "#etims-invoicing"],
      ["Invoice Records", "Review your invoicing activity", "#etims-invoicing"],
    ],
  },
  {
    heading: "eTIMS Integration",
    description: "Connect your business systems to eTIMS.",
    items: [
      ["Integration Overview", "Explore eTIMS integration options", "#etims-integration"],
      ["Business System Integration", "Connect your existing applications", "#etims-integration"],
      ["Integration Support", "Get assistance with integration", "#etims-integration"],
    ],
  },
  {
    heading: "Invoice Verification",
    description: "Check the validity of electronic invoices.",
    items: [
      ["Verify an Invoice", "Verify eTIMS invoice details", "#invoice-verification"],
      ["Invoice Verification Guide", "Understand the verification process", "#invoice-verification"],
    ],
  },
];

// Resources dropdown
const resources = [
  {
    heading: "Learn",
    description: "Insights, updates and learning materials.",
    items: [
      ["Blog", "Read tax and technology insights", "/blog"],
      ["FAQs", "Find answers to common questions", "/faqs"],
      ["Changelog", "See the latest platform improvements", "/changelog"],
      ["API Updates", "Follow developer platform updates", "/api-updates"],
    ],
  },
  {
    heading: "Company",
    description: "Learn more about TaxFlow Africa.",
    items: [
      ["About Us", "Discover our company and mission", "/about"],
      ["Our Partners", "Explore our technology partnerships", "/partners"],
      ["Careers", "Explore opportunities to work with us", "/careers"],
      ["Contact Us", "Get in touch with our team", "/contact"],
    ],
  },
  {
    heading: "Legal",
    description: "Policies governing the use of our platform.",
    items: [
      ["Terms and Conditions", "General terms governing our services", "/terms"],
      ["Terms of Service", "Rules for using the TaxFlow platform", "/terms-of-service"],
      ["Privacy Policy", "Understand how we handle personal data", "/privacy"],
      ["Cookie Policy", "Learn how we use cookies", "/cookies"],
    ],
  },
  {
    heading: "Support",
    description: "Assistance, security and service information.",
    items: [
      ["System Status", "Check platform availability", "/status"],
      ["Security", "Learn about our security practices", "/security"],
    ],
  },
];

const css = `
.hd {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #fff;
  border-bottom: 1px solid #E5E7EB;
  color: #17243A;
  font-size: 14px;
}

.hd * { box-sizing: border-box; }
.hd a { color: inherit; text-decoration: none; }

.hd a:focus-visible,
.hd button:focus-visible {
  outline: 2px solid #64748B;
  outline-offset: 3px;
}

.hd-bar {
  max-width: 1440px;
  height: 68px;
  margin: 0 auto;
  padding: 0 clamp(20px, 3vw, 40px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.hd-logo {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -.04em;
  color: #17243A;
  white-space: nowrap;
}

.hd-links {
  display: flex;
  align-items: center;
  gap: 24px;
  white-space: nowrap;
}

.hd-links > a:hover { color: #526780; }

.hd-drop {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.hd-drop:hover,
.hd-drop[aria-expanded="true"] { color: #526780; }

.hd-drop svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  transition: transform .2s ease;
}

.hd-drop[aria-expanded="true"] svg { transform: rotate(180deg); }

.hd-panel {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  width: min(900px, calc(100vw - 40px));
  background: #FFFFFF;
  color: #17243A;
  border: 1px solid #E1E5EA;
  border-radius: 0;
  box-shadow: 0 12px 30px -12px rgba(15, 23, 42, .18);
}

.hd-services-panel { width: min(1050px, calc(100vw - 40px)); }
.hd-integration-panel { width: min(1100px, calc(100vw - 40px)); }
.hd-etims-panel { width: min(1050px, calc(100vw - 40px)); }
.hd-resources-panel { width: min(1150px, calc(100vw - 40px)); }

.hd-grid {
  width: 100%;
  padding: 28px 32px;
  display: grid;
  grid-template-columns: 1fr 1fr 0.9fr;
  gap: 28px;
}

.hd-services-grid,
.hd-integration-grid,
.hd-etims-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
}

.hd-resources-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 26px;
}

.hd-title {
  display: block;
  margin-bottom: 14px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .07em;
  text-transform: uppercase;
  color: #64748B;
}

.hd-description {
  display: block;
  margin: -7px 0 12px;
  font-size: 12px;
  line-height: 1.5;
  color: #8792A2;
  white-space: normal;
}

.hd .hd-item {
  display: flex;
  align-items: flex-start;
  padding: 13px 12px;
  margin: 0 -12px;
  border-radius: 0;
  transition: background .18s ease;
  white-space: normal;
}

.hd button.hd-item {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.hd .hd-item:hover { background: #F1F3F5; }

.hd-item b {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #17243A;
  line-height: 1.5;
}

.hd-item small {
  display: block;
  font-size: 13px;
  line-height: 1.5;
  color: #64748B;
  margin-top: 2px;
}

.hd-side {
  border-left: 1px solid #E1E5EA;
  padding-left: 24px;
}

.hd .hd-side a {
  display: block;
  padding: 10px 0;
  font-size: 14px;
  line-height: 1.5;
  color: #344054;
}

.hd .hd-side a:hover { color: #526780; }

.hd-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.hd-actions a {
  padding: 10px 16px;
  border-radius: 5px;
  font-weight: 500;
}

.hd .hd-cta {
  background: #17243A;
  color: #fff;
  transition: background .2s ease;
}

.hd .hd-cta:hover { background: #344765; }

.hd-toggle {
  display: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid #DCE1E7;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.hd-toggle svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.hd-menu { display: none; }

html[data-theme="dark"] .hd {
  background: #0F172A;
  color: #F2F4F7;
  border-color: #293548;
}

html[data-theme="dark"] .hd .hd-logo { color: #F2F4F7; }

html[data-theme="dark"] .hd .hd-cta {
  background: #F2F4F7;
  color: #17243A;
}

html[data-theme="dark"] .hd-panel {
  background: #0F172A;
  color: #F2F4F7;
  border-color: #293548;
}

html[data-theme="dark"] .hd-item b { color: #F2F4F7; }

html[data-theme="dark"] .hd-item small,
html[data-theme="dark"] .hd-description,
html[data-theme="dark"] .hd-title { color: #A8B3C3; }

html[data-theme="dark"] .hd .hd-item:hover { background: #1E293B; }
html[data-theme="dark"] .hd .hd-side a { color: #D0D5DD; }
html[data-theme="dark"] .hd .hd-side { border-color: #293548; }

@media (max-width: 1200px) {
  .hd-links { gap: 16px; }
  .hd-bar { gap: 12px; }
}

@media (max-width: 1100px) and (min-width: 901px) {
  .hd-services-panel,
  .hd-integration-panel,
  .hd-etims-panel,
  .hd-resources-panel { width: min(900px, calc(100vw - 40px)); }

  .hd-services-grid,
  .hd-integration-grid,
  .hd-etims-grid,
  .hd-resources-grid {
    gap: 20px;
    padding: 24px;
  }
}

@media (max-width: 900px) {
  .hd-links { display: none; }
  .hd-toggle { display: grid; }
  .hd-panel { display: none; }

  .hd-menu {
    display: block;
    max-height: calc(100vh - 68px);
    overflow-y: auto;
    padding: 4px 24px 16px;
    border-top: 1px solid #E1E5EA;
    background: #fff;
  }

  .hd-menu a {
    display: block;
    padding: 13px 0;
    font-size: 15px;
    border-bottom: 1px solid #F0F1F3;
  }

  html[data-theme="dark"] .hd-menu { background: #0F172A; }
}

@media (max-width: 560px) {
  .hd-bar { padding: 0 16px; }
  .hd-actions .hd-signin { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .hd-drop svg,
  .hd .hd-item { transition: none; }
}
`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [serviceDrop, setServiceDrop] = useState(false);
  const [integrationDrop, setIntegrationDrop] = useState(false);
  const [etimsDrop, setEtimsDrop] = useState(false);
  const [resourceDrop, setResourceDrop] = useState(false);

  // Active tool for the self-contained modal
  const [activeTool, setActiveTool] = useState<ModalTool | null>(null);

  const close = () => {
    setOpen(false);
    setDrop(false);
    setServiceDrop(false);
    setIntegrationDrop(false);
    setEtimsDrop(false);
    setResourceDrop(false);
  };

  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        close();
      }
    };

    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  return (
    <>
      <header
        ref={ref}
        className="hd"
        onKeyDown={(e) => e.key === "Escape" && close()}
        onMouseLeave={() => {
          setDrop(false);
          setServiceDrop(false);
          setIntegrationDrop(false);
          setEtimsDrop(false);
          setResourceDrop(false);
        }}
        onBlur={(e) =>
          e.relatedTarget &&
          !e.currentTarget.contains(e.relatedTarget) &&
          close()
        }
      >
        <style dangerouslySetInnerHTML={{ __html: css }} />

        <div className="hd-bar">
          <a href="#" className="hd-logo">
            Taxflow.
          </a>

          <nav className="hd-links" aria-label="Main">
            {/* Products */}
            <button
              type="button"
              className="hd-drop"
              aria-expanded={drop}
              onMouseEnter={() => {
                setDrop(true);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
              onClick={() => {
                setDrop(!drop);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
            >
              Products
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>

            {/* Services */}
            <button
              type="button"
              className="hd-drop"
              aria-expanded={serviceDrop}
              onMouseEnter={() => {
                setServiceDrop(true);
                setDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
              onClick={() => {
                setServiceDrop(!serviceDrop);
                setDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
            >
              Services
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>

            {/* Developer Integrations */}
            <button
              type="button"
              className="hd-drop"
              aria-expanded={integrationDrop}
              onMouseEnter={() => {
                setIntegrationDrop(true);
                setDrop(false);
                setServiceDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
              onClick={() => {
                setIntegrationDrop(!integrationDrop);
                setDrop(false);
                setServiceDrop(false);
                setEtimsDrop(false);
                setResourceDrop(false);
              }}
            >
              Integrations
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>

            {/* eTIMS */}
            <button
              type="button"
              className="hd-drop"
              aria-expanded={etimsDrop}
              onMouseEnter={() => {
                setEtimsDrop(true);
                setDrop(false);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setResourceDrop(false);
              }}
              onClick={() => {
                setEtimsDrop(!etimsDrop);
                setDrop(false);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setResourceDrop(false);
              }}
            >
              eTIMS
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>

            {/* Resources */}
            <button
              type="button"
              className="hd-drop"
              aria-expanded={resourceDrop}
              onMouseEnter={() => {
                setResourceDrop(true);
                setDrop(false);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
              }}
              onClick={() => {
                setResourceDrop(!resourceDrop);
                setDrop(false);
                setServiceDrop(false);
                setIntegrationDrop(false);
                setEtimsDrop(false);
              }}
            >
              Resources
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>

            {links.map(([name, href]) => (
              <a key={name} href={href}>
                {name}
              </a>
            ))}
          </nav>

          <div className="hd-actions">
            <a href="/signin" className="hd-signin">
              Sign in
            </a>

            <a href="#" className="hd-cta">
              Get started
            </a>

            <button
              type="button"
              className="hd-toggle"
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d={
                    open
                      ? "M6 6l12 12M18 6L6 18"
                      : "M4 7h16M4 12h16M4 17h16"
                  }
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Products panel */}
        {drop && (
          <div className="hd-panel">
            <div className="hd-grid">
              {products.map((column) => (
                <div key={column.heading}>
                  <span className="hd-title">{column.heading}</span>

                  {column.items.map(([title, text, href]) => (
                    <a
                      key={title}
                      href={href}
                      className="hd-item"
                      onClick={close}
                    >
                      <span>
                        <b>{title}</b>
                        <small>{text}</small>
                      </span>
                    </a>
                  ))}
                </div>
              ))}

              <div className="hd-side">
                <span className="hd-title">Guides</span>
                {guides.map(([title, href]) => (
                  <a key={title} href={href} onClick={close}>
                    {title}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Services panel */}
        {serviceDrop && (
          <div className="hd-panel hd-services-panel">
            <div className="hd-grid hd-services-grid">
              {services.map((category) => (
                <div key={category.heading}>
                  <span className="hd-title">{category.heading}</span>
                  <small className="hd-description">
                    {category.description}
                  </small>

                  {category.items.map(([title, text, href]) => {
                    const mapped = serviceToolMap[title];
                    if (mapped) {
                      return (
                        <button
                          key={title}
                          type="button"
                          className="hd-item"
                          onClick={() => {
                            setActiveTool(mapped);
                            close();
                          }}
                        >
                          <span>
                            <b>{title}</b>
                            <small>{text}</small>
                          </span>
                        </button>
                      );
                    }

                    return (
                      <a
                        key={title}
                        href={href}
                        className="hd-item"
                        onClick={close}
                      >
                        <span>
                          <b>{title}</b>
                          <small>{text}</small>
                        </span>
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Integrations panel */}
        {integrationDrop && (
          <div className="hd-panel hd-integration-panel">
            <div className="hd-grid hd-integration-grid">
              {integrations.map((category) => (
                <div key={category.heading}>
                  <span className="hd-title">{category.heading}</span>
                  <small className="hd-description">
                    {category.description}
                  </small>

                  {category.items.map(([title, text, href]) => (
                    <a
                      key={title}
                      href={href}
                      className="hd-item"
                      onClick={close}
                    >
                      <span>
                        <b>{title}</b>
                        <small>{text}</small>
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* eTIMS panel */}
        {etimsDrop && (
          <div className="hd-panel hd-etims-panel">
            <div className="hd-grid hd-etims-grid">
              {etims.map((category) => (
                <div key={category.heading}>
                  <span className="hd-title">{category.heading}</span>
                  <small className="hd-description">
                    {category.description}
                  </small>

                  {category.items.map(([title, text, href]) => (
                    <a
                      key={title}
                      href={href}
                      className="hd-item"
                      onClick={close}
                    >
                      <span>
                        <b>{title}</b>
                        <small>{text}</small>
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resources panel */}
        {resourceDrop && (
          <div className="hd-panel hd-resources-panel">
            <div className="hd-grid hd-resources-grid">
              {resources.map((category) => (
                <div key={category.heading}>
                  <span className="hd-title">{category.heading}</span>
                  <small className="hd-description">
                    {category.description}
                  </small>

                  {category.items.map(([title, text, href]) => (
                    <a
                      key={title}
                      href={href}
                      className="hd-item"
                      onClick={close}
                    >
                      <span>
                        <b>{title}</b>
                        <small>{text}</small>
                      </span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {open && (
          <nav className="hd-menu" aria-label="Mobile">
            {[
              ...products.flatMap((category) =>
                category.items.map(([title, , href]) => [title, href])
              ),
              ...services.flatMap((category) =>
                category.items.map(([title, , href]) => [title, href])
              ),
              ...integrations.flatMap((category) =>
                category.items.map(([title, , href]) => [title, href])
              ),
              ...etims.flatMap((category) =>
                category.items.map(([title, , href]) => [title, href])
              ),
              ...resources.flatMap((category) =>
                category.items.map(([title, , href]) => [title, href])
              ),
              ...links,
              ["Sign in", "/signin"],
            ].map(([name, href]) => (
              <a
                key={name}
                href={href}
                onClick={close}
              >
                {name}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Self-contained modal: opens straight from the Header */}
      {activeTool && (
        <ToolModal
          key={activeTool.title}
          tool={activeTool}
          onClose={() => setActiveTool(null)}
        />
      )}
    </>
  );
}