"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FormEvent, useState } from "react";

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

export function PropertyEnquiryForm({ propertyId, propertyTitle }: { propertyId: number; propertyTitle: string }) {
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
      setError("We couldn't connect to Domus. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="property-enquiry-card" id="enquire">
      <p className="content-eyebrow">MAKE AN ENQUIRY</p>
      <h2>Interested in this property?</h2>
      <p>Leave your details and the agent will be in touch.</p>
      {sent ? (
        <div className="property-enquiry-success" role="status">
          <CheckCircle2 size={21} />
          <span>Your enquiry about {propertyTitle} has been sent.</span>
        </div>
      ) : (
        <form className="property-enquiry-form" onSubmit={submit}>
          <label>Your name<input name="name" autoComplete="name" required maxLength={255} /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
          <label>Phone number <span>(optional)</span><input name="phone_number" type="tel" autoComplete="tel" maxLength={30} /></label>
          <label>Message<textarea name="message" rows={5} required maxLength={5000} defaultValue={`Hello, I'm interested in ${propertyTitle}. Please get in touch.`} /></label>
          {error && <p className="property-enquiry-error" role="alert">{error}</p>}
          <button type="submit" className="account-primary-button" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}{!busy && <ArrowRight size={16} />}</button>
        </form>
      )}
    </section>
  );
}
