"use client";

import { useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

type Status = { state: "idle" | "sending" | "sent" | "error"; text: string };

export default function ContactForm({ language = "en" }: { language?: string }) {
  const t = uiStringsFor(language);
  const [status, setStatus] = useState<Status>({ state: "idle", text: "" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email) {
      setStatus({ state: "error", text: t.contactNeedEmail });
      return;
    }
    if (!message) {
      setStatus({ state: "error", text: t.contactNeedMessage });
      return;
    }
    setStatus({ state: "sending", text: t.contactSending });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, message, path: location.pathname }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        setStatus({ state: "error", text: t.contactError });
        return;
      }
      form.reset();
      setStatus({ state: "sent", text: t.contactSuccess });
    } catch {
      setStatus({ state: "error", text: t.contactError });
    }
  }

  return (
    <form className="cf-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <label className="ss-field-label" htmlFor="cf-email">
        {t.contactEmailLabel}
      </label>
      <input
        id="cf-email"
        className="ss-field-control"
        type="email"
        name="email"
        autoComplete="email"
        required
      />
      <label className="ss-field-label" htmlFor="cf-message">
        {t.contactMessageLabel}
      </label>
      <textarea
        id="cf-message"
        className="ss-field-control cf-textarea"
        name="message"
        rows={6}
        required
        placeholder={t.contactMessagePlaceholder}
      />
      <button
        className="ss-primary cf-submit"
        type="submit"
        aria-busy={status.state === "sending" ? "true" : undefined}
      >
        {status.state === "sending" ? t.contactSending : t.contactSubmit}
      </button>
      <p className="cf-status" data-shipsite-status role="status" aria-live="polite">
        {status.text}
      </p>
    </form>
  );
}
