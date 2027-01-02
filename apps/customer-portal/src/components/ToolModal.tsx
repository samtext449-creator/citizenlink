"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Field = { name: string; label: string; placeholder?: string; options?: string[]; pin?: boolean };
type Config = { subtitle: string; fields: Field[] };

const pin: Field = { name: "pin", label: "KRA PIN", placeholder: "e.g. A123456789Z", pin: true };

// Keys must match the tool titles on the page.
const forms: Record<string, Config> = {
  "Find my KRA PIN": {
    subtitle: "Retrieve your KRA PIN using your ID",
    fields: [
      { name: "idNumber", label: "ID or passport number", placeholder: "e.g. 12345678" },
      { name: "taxpayerType", label: "Taxpayer type", options: ["Kenyan Citizen", "Alien Resident"] },
    ],
  },
  "Verify a KRA PIN": { subtitle: "Check that a PIN is registered and active", fields: [pin] },
  "Get a PIN certificate": { subtitle: "Request a PDF copy of your certificate", fields: [pin] },
  "My tax obligations": { subtitle: "See what is active on a PIN", fields: [pin] },
  "Verify certificates and invoices": {
    subtitle: "Check that a document is genuine",
    fields: [
      { name: "documentType", label: "Document type", options: ["Tax Compliance Certificate", "eTIMS invoice"] },
      { name: "documentNumber", label: "Certificate or invoice number" },
    ],
  },
  "Tax exemption status": { subtitle: "Check an organisation's income tax exemption", fields: [pin] },
  "File my returns": {
    subtitle: "Choose the return you want to file",
    fields: [pin, { name: "returnType", label: "Return type", options: ["Nil", "VAT", "Turnover tax", "Income tax"] }],
  },
  "My last filing year": { subtitle: "See the latest return period on record", fields: [pin] },
  "My tax station": { subtitle: "Find your KRA station and service office", fields: [pin] },
};

export type ModalTool = { title: string; action: string; icon: string };

type Props = {
  tool: ModalTool;
  onClose: () => void;
  // Connect this to your server. Return the message to show the user.
  onSubmit?: (title: string, values: Record<string, string>) => Promise<string>;
};

export default function ToolModal({ tool, onClose, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { subtitle, fields } = forms[tool.title];

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const close = () => ref.current?.close();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setMessage("");
    try {
      setMessage(onSubmit ? await onSubmit(tool.title, values) : "This service is not connected yet.");
    } catch {
      setMessage("We could not complete your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={ref}
      className="tm"
      aria-labelledby="tm-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="tm-card">
        <button type="button" className="tm-x" aria-label="Close" onClick={close}>×</button>
        <span className="tm-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tool.icon} /></svg>
        </span>
        <h2 id="tm-title">{tool.title}</h2>
        <p className="tm-sub">{subtitle}</p>
        <p className="tm-note">
          Your data is processed in line with the Kenya Data Protection Act, 2019.{" "}
          <a href="#">How we handle your data</a>
        </p>

        <form onSubmit={submit}>
          {fields.map((f) => (
            <label key={f.name} className="tm-field">
              {f.label}
              {f.options ? (
                <select name={f.name}>
                  {f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  name={f.name}
                  placeholder={f.placeholder}
                  required
                  autoComplete="off"
                  pattern={f.pin ? "[A-Za-z][0-9]{9}[A-Za-z]" : undefined}
                  title={f.pin ? "A letter, 9 digits, then a letter" : undefined}
                />
              )}
            </label>
          ))}
          <label className="tm-agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I confirm that the data provided is accurate, that I am the data subject or have obtained the data owner&apos;s explicit authorization to submit this information, and that I have read and agree to the <a href="#">Terms and Conditions</a>.
            </span>
          </label>
          <button className="tm-go" disabled={!agreed || busy}>
            {busy ? "Please wait..." : tool.action}
          </button>
          <p className="tm-msg" role="status">{message}</p>
        </form>
        <div className="tm-foot">Powered by <b>Xeco Group</b></div>
      </div>
    </dialog>
  );
}

const css = `
html:has(dialog.tm[open]){overflow:hidden}
.tf .tm{width:min(480px,calc(100% - 32px));max-height:calc(100dvh - 32px);padding:0;border:0;border-radius:0;overflow-y:auto;background:#fff;color:#111114;box-shadow:0 30px 70px -20px rgba(21,18,43,.5)}
.tf .tm::backdrop{background:rgba(21,18,43,.55);backdrop-filter:blur(3px)}
.tf .tm-card{position:relative;padding:28px}
.tf .tm-x{position:absolute;top:14px;right:14px;width:32px;height:32px;border:0;border-radius:0;background:transparent;color:#62626a;font-size:24px;cursor:pointer}
.tf .tm-icon{display:grid;place-items:center;width:56px;height:56px;margin:0 auto 14px;border-radius:0;background:#eeeaff}
.tf .tm-icon svg{width:26px;height:26px;fill:none;stroke:#5b35e8;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tf .tm h2{margin:0;font-size:26px;font-weight:600;text-align:center}
.tf .tm .tm-sub{margin:4px 0 20px;text-align:center;color:#62626a;font-size:15px}
.tf .tm .tm-note{margin:0 0 20px;padding:14px 16px;border:1px solid #e6e6ea;border-radius:0;background:#f7f7f9;font-size:13px}
.tf .tm a{text-decoration:underline;font-weight:600}
.tf .tm-field{display:block;margin-bottom:16px;font-size:13px;font-weight:600}
.tf .tm-field input,.tf .tm-field select{display:block;width:100%;height:48px;margin-top:6px;padding:0 14px;border:1px solid #d4d4dc;border-radius:0;background:#fff;color:inherit;font:inherit;font-size:16px;font-weight:400}
.tf .tm input:focus-visible,.tf .tm select:focus-visible,.tf .tm button:focus-visible{outline:2px solid #6d4aff;outline-offset:2px}
.tf .tm-agree{display:flex;align-items:flex-start;gap:10px;margin-bottom:16px;font-size:13px}
.tf .tm-agree input{width:16px;height:16px;margin:2px 0 0;accent-color:#5b35e8}
.tf .tm-go{width:100%;height:50px;border:0;border-radius:0;background:#15122b;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.tf .tm-go:disabled{background:#d4d4dc;cursor:not-allowed}
.tf .tm .tm-msg{margin:10px 0 0;font-size:14px;text-align:center}
.tf .tm-msg:empty{margin:0}
.tf .tm-foot{margin-top:18px;padding-top:16px;border-top:1px solid #e6e6ea;text-align:center;font-size:12px;color:#62626a}
html[data-theme="dark"] .tf .tm,html[data-theme="dark"] .tf .tm-field input,html[data-theme="dark"] .tf .tm-field select{background:#17171c;color:#f2f2f4}
html[data-theme="dark"] .tf .tm-note{background:#0f0f12}
html[data-theme="dark"] .tf .tm-note,html[data-theme="dark"] .tf .tm-foot,html[data-theme="dark"] .tf .tm-field input,html[data-theme="dark"] .tf .tm-field select{border-color:#2c2c33}
html[data-theme="dark"] .tf .tm-sub,html[data-theme="dark"] .tf .tm-foot,html[data-theme="dark"] .tf .tm-x{color:#a5a5b0}
html[data-theme="dark"] .tf .tm-go:not(:disabled){background:#5b35e8}
html[data-theme="dark"] .tf .tm-go:disabled{background:#2c2c33}
`;