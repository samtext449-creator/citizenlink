"use client";

import { useState } from "react";
import {
  AtSign,
  CheckCircle2,
  MessageCircle,
  MinusCircle,
  Phone,
  PlusCircle,
} from "lucide-react";

// --------------------------------------------------
// Contact details
// --------------------------------------------------

const CONTACT_EMAIL = "xecoafrica@gmail.com";
const PHONE_LOCAL = "0184790476";
const PHONE_INTL = `254${PHONE_LOCAL.slice(1)}`;
const PHONE_DISPLAY = "0184 790 476";

const TEL_LINK = `tel:+${PHONE_INTL}`;

const WHATSAPP_LINK = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(
  "Hello Taxflow, I need help with "
)}`;

const INK = "#0B1B36";
const BLUE = "#2563EB";
const LINE = "#DDE2EA";

// --------------------------------------------------
// Frequently asked questions
// --------------------------------------------------

const FAQ = [
  {
    q: "Who can use Taxflow?",
    a: "Individuals and businesses with a valid KRA PIN. You choose Individual or Business when you verify your PIN during setup.",
  },
  {
    q: "Which returns can Taxflow file for me?",
    a: "Nil returns, Turnover Tax, PAYE, VAT, Income Tax, Rental Income, Withholding Tax and Corporation Tax. Each one is its own automation, so you only set up what applies to you.",
  },
  {
    q: "What do I need to get started?",
    a: "A valid KRA PIN registered for the obligation you want to automate, and an active Taxflow subscription that covers the service. We verify your PIN with iTax before anything is set up.",
  },
  {
    q: "What if my KRA PIN doesn't match the automation?",
    a: "We tell you which obligation the PIN is registered for and ask you to enter a PIN that matches the automation you chose. Nothing is filed until the PIN and obligation agree.",
  },
  {
    q: "How do I pay for an automation?",
    a: "The service fee is paid by M-Pesa STK Push when you activate an automation. Card payments are coming soon.",
  },
  {
    q: "Can I review returns before they are filed?",
    a: "Yes. You can review each return before it goes to KRA, or let it file automatically. Every workflow needs your authorization, and manual filing outside Taxflow is not supported.",
  },
  {
    q: "Where do I find my acknowledgement receipt?",
    a: "After a return is filed, download the acknowledgement receipt from the Documents page.",
  },
];

// --------------------------------------------------
// Types and validation
// --------------------------------------------------

type FormState = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

type Status = "idle" | "sent";

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

// --------------------------------------------------
// Help and Support page
// --------------------------------------------------

export default function HelpSupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [viaEmailApp, setViaEmailApp] = useState(false);

  // ------------------------------------------------
  // Form field updates
  // ------------------------------------------------

  function updateField<K extends keyof FormState>(
    key: K,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setErrors((current) => {
      if (!current[key]) return current;

      return {
        ...current,
        [key]: undefined,
      };
    });
  }

  // ------------------------------------------------
  // Form validation
  // ------------------------------------------------

  function validateForm(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Please enter your name";
    }

    if (!EMAIL_FORMAT.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }

    if (form.message.trim().length < 10) {
      nextErrors.message = "Add a little more detail so we can help";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  // ------------------------------------------------
  // Form submission
  // ------------------------------------------------

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) return;

    const cleanForm: FormState = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
    };

    const body = [
      `Name: ${cleanForm.name}`,
      `Email: ${cleanForm.email}`,
      cleanForm.phone
        ? `Phone / WhatsApp: ${cleanForm.phone}`
        : null,
      "",
      cleanForm.message,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    const subject = `Taxflow enquiry from ${cleanForm.name}`;

    const mailtoUrl =
      `mailto:${CONTACT_EMAIL}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    setViaEmailApp(true);
    setStatus("sent");

    window.location.href = mailtoUrl;
  }

  // ------------------------------------------------
  // Reset form
  // ------------------------------------------------

  function resetForm() {
    setForm(INITIAL_FORM);
    setErrors({});
    setViaEmailApp(false);
    setStatus("idle");
  }

  // ------------------------------------------------
  // Shared input styles
  // ------------------------------------------------

  const inputClassName =
    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0B1B36] focus:ring-1 focus:ring-[#0B1B36]";

  // ------------------------------------------------
  // Contact channels
  // ------------------------------------------------

  const channels = [
    {
      icon: Phone,
      title: "Call us",
      label: "Phone:",
      text: PHONE_DISPLAY,
      href: TEL_LINK,
      external: false,
    },
    {
      icon: MessageCircle,
      title: "WhatsApp us",
      label: "WhatsApp:",
      text: PHONE_DISPLAY,
      href: WHATSAPP_LINK,
      external: true,
    },
    {
      icon: AtSign,
      title: "Write us",
      label: "Email:",
      text: CONTACT_EMAIL,
      href: `mailto:${CONTACT_EMAIL}`,
      external: false,
    },
  ];

  // ------------------------------------------------
  // Render
  // ------------------------------------------------

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 sm:py-14">
      <h1
        className="text-3xl font-bold tracking-tight sm:text-[34px]"
        style={{ color: INK }}
      >
        Help &amp; Support
      </h1>

      {/* Contact panel */}

      <section
        aria-label="Contact information"
        className="mt-8 grid gap-10 rounded-xl bg-[#F6F7F9] px-8 py-9 sm:grid-cols-3 sm:px-10"
      >
        {channels.map((channel) => {
          const Icon = channel.icon;

          return (
            <div key={channel.title} className="min-w-0">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100"
                style={{ color: BLUE }}
                aria-hidden="true"
              >
                <Icon size={18} />
              </span>

              <h2 className="mt-4 text-lg font-semibold text-slate-700">
                {channel.title}
              </h2>

              <p className="mt-3 text-sm text-slate-700">
                {channel.label}
              </p>

              <a
                href={channel.href}
                {...(channel.external
                  ? {
                      target: "_blank",
                      rel: "noopener noreferrer",
                    }
                  : {})}
                className="mt-1.5 inline-block break-all text-[15px] font-semibold tracking-wide hover:underline"
                style={{ color: BLUE }}
              >
                {channel.text}
              </a>
            </div>
          );
        })}
      </section>

      {/* Send us a message */}

      <section className="mt-14 max-w-3xl">
        <h2
          className="text-2xl font-bold tracking-tight"
          style={{ color: INK }}
        >
          Send us a message
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Tell us a little about your practice or business and we&rsquo;ll
          get back to you.
        </p>

        <div
          className="mt-5 rounded-2xl bg-white p-6 sm:p-8"
          style={{ border: `1px solid ${LINE}` }}
        >
          {status === "sent" ? (
            <div className="py-10 text-center">
              <span
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
                aria-hidden="true"
              >
                <CheckCircle2 size={28} />
              </span>

              <h3
                className="mt-5 text-xl font-bold"
                style={{ color: INK }}
              >
                Your email app should be opening
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                Press send there to reach us. If nothing opened, write to{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold underline"
                  style={{ color: BLUE }}
                >
                  {CONTACT_EMAIL}
                </a>{" "}
                or message us on WhatsApp.
              </p>

              <button
                type="button"
                onClick={resetForm}
                className="mt-6 rounded-full px-5 py-2.5 text-sm font-semibold transition hover:bg-slate-50"
                style={{
                  border: `1px solid ${LINE}`,
                  color: INK,
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}

                <div>
                  <label
                    htmlFor="h-name"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: INK }}
                  >
                    Name
                  </label>

                  <input
                    id="h-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    placeholder="Your name"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "h-name-error" : undefined
                    }
                    className={inputClassName}
                    style={{
                      borderColor: errors.name ? "#DC2626" : LINE,
                    }}
                  />

                  {errors.name && (
                    <p
                      id="h-name-error"
                      className="mt-1.5 text-xs font-medium text-red-600"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}

                <div>
                  <label
                    htmlFor="h-email"
                    className="mb-2 block text-sm font-semibold"
                    style={{ color: INK }}
                  >
                    Email
                  </label>

                  <input
                    id="h-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "h-email-error" : undefined
                    }
                    className={inputClassName}
                    style={{
                      borderColor: errors.email ? "#DC2626" : LINE,
                    }}
                  />

                  {errors.email && (
                    <p
                      id="h-email-error"
                      className="mt-1.5 text-xs font-medium text-red-600"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Phone */}

              <div>
                <label
                  htmlFor="h-phone"
                  className="mb-2 block text-sm font-semibold"
                  style={{ color: INK }}
                >
                  Phone / WhatsApp{" "}
                  <span className="font-normal text-slate-400">
                    (optional)
                  </span>
                </label>

                <input
                  id="h-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  placeholder="+254 7XX XXX XXX"
                  autoComplete="tel"
                  className={inputClassName}
                  style={{ borderColor: LINE }}
                />
              </div>

              {/* Message */}

              <div>
                <label
                  htmlFor="h-message"
                  className="mb-2 block text-sm font-semibold"
                  style={{ color: INK }}
                >
                  Message
                </label>

                <textarea
                  id="h-message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={(event) =>
                    updateField("message", event.target.value)
                  }
                  placeholder="Tell us about your filings: how many clients or staff, which returns, and what you use today."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "h-message-error" : undefined
                  }
                  className={`${inputClassName} resize-y`}
                  style={{
                    borderColor: errors.message ? "#DC2626" : LINE,
                  }}
                />

                {errors.message && (
                  <p
                    id="h-message-error"
                    className="mt-1.5 text-xs font-medium text-red-600"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Submit */}

              <div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  style={{ backgroundColor: INK }}
                >
                  Send message
                </button>

                <p className="mt-4 text-xs text-slate-500">
                  We use your details only to reply to this enquiry.
                </p>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* FAQs */}

      <section className="mt-14">
        <h2
          className="text-2xl font-bold tracking-tight"
          style={{ color: INK }}
        >
          FAQs
        </h2>

        <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
          {FAQ.map((item, index) => {
            const isOpen = openFaq === index;
            const Icon = isOpen ? MinusCircle : PlusCircle;

            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() =>
                    setOpenFaq(isOpen ? null : index)
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 px-2 py-7 text-left transition hover:bg-slate-50 sm:px-8"
                >
                  <span className="text-[17px] font-medium text-slate-600">
                    {item.q}
                  </span>

                  <Icon
                    size={26}
                    strokeWidth={1.5}
                    className="shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <p className="max-w-3xl px-2 pb-7 text-[15px] leading-relaxed text-slate-600 sm:px-8">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}