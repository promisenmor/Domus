"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { messages } from "@/lib/i18n";

function responseError(data: unknown, status: number) {
  if (typeof data === "object" && data !== null) {
    const message = Object.values(data)
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .filter((value): value is string => typeof value === "string")
      .join(" ");
    if (message) return message;
  }
  return `We couldn't send your enquiry (${status}).`;
}

export function PropertyEnquiryForm({ propertyId, propertyTitle, locale = "en" }: { propertyId: number; propertyTitle: string; locale?: Locale }) {
  const text = messages[locale].detail;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, property: propertyId }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        setError(responseError(data, response.status));
        return;
      }
      form.reset();
      setSent(true);
    } catch {
      setError(text.connectionError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="property-enquiry-card" id="enquire">
      <p className="content-eyebrow">{text.enquiryTitle}</p>
      <h2>{text.enquiryQuestion}</h2>
      <p>{text.enquiryIntro}</p>
      {sent ? (
        <div className="property-enquiry-success" role="status">
          <CheckCircle2 size={21} />
          <span>{text.success} {propertyTitle} {text.sent}</span>
        </div>
      ) : (
        <form className="property-enquiry-form" onSubmit={submit}>
          <label>{text.name}<input name="name" autoComplete="name" required maxLength={255} /></label>
          <label>{text.email}<input name="email" type="email" autoComplete="email" required /></label>
          <label>{text.phone} <span>{text.optional}</span><input name="phone_number" type="tel" autoComplete="tel" maxLength={30} /></label>
          <label>{text.message}<textarea name="message" rows={5} required maxLength={5000} defaultValue={text.defaultMessage.replace("this property", propertyTitle)} /></label>
          {error && <p className="property-enquiry-error" role="alert">{error}</p>}
          <button type="submit" className="account-primary-button" disabled={busy}>{busy ? text.sending : text.send}{!busy && <ArrowRight size={16} />}</button>
        </form>
      )}
    </section>
  );
}
