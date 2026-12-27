"use client";

import { useRef, useState, type FormEvent } from "react";

const fieldClass = "mt-1.5 block w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal text-brand-ink focus:outline-2 focus:outline-brand-primary";

export default function ContactForm() {
  const attempt = useRef<{ fields: string; reference: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const details = {
      name: String(fields.get("name") ?? "").trim(),
      email: String(fields.get("email") ?? "").trim().toLowerCase(),
      subject: String(fields.get("subject") ?? "").trim(),
      message: String(fields.get("message") ?? "").trim(),
    };
    setSending(true);
    setError("");
    setReference("");

    try {
      const serializedDetails = JSON.stringify(details);
      if (attempt.current?.fields !== serializedDetails) {
        attempt.current = { fields: serializedDetails, reference: crypto.randomUUID() };
      }
      const result = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, reference: attempt.current.reference }),
        signal: AbortSignal.timeout(12_000),
      });
      const body = await result.json().catch(() => null) as { reference?: string; message?: string } | null;
      if (!result.ok || !body?.reference) {
        throw new Error(body?.message || "Could not submit your ticket. Please try again.");
      }
      setReference(body.reference);
      attempt.current = null;
      form.reset();
    } catch (failure) {
      const message = failure instanceof Error && failure.name !== "TimeoutError" && failure.name !== "TypeError"
        ? failure.message
        : "Support did not respond. Try sending the same message again.";
      setError(message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form method="post" className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6" onSubmit={submit}>
      <h2 className="text-xl font-bold">Submit a support ticket</h2>
      <p id="support-note" className="mt-2 text-sm text-brand-muted">
        Tell us about an account, appointment, or payment issue. Leave out medical records and card details.
      </p>
      <fieldset disabled={sending} className="mt-5 grid gap-4">
        <legend className="sr-only">Ticket details</legend>
        <label className="text-sm font-semibold">
          Name
          <input name="name" autoComplete="name" required minLength={2} maxLength={100} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={254} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Subject
          <input name="subject" required minLength={3} maxLength={120} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Message
          <textarea name="message" rows={5} required minLength={10} maxLength={2000} aria-describedby="support-note" className={fieldClass} />
        </label>
        <button className="min-h-11 justify-self-start rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60" type="submit">
          {sending ? "Sending…" : "Send ticket"}
        </button>
      </fieldset>
      {error && <p role="alert" className="mt-4 rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      {reference && (
        <div role="status" className="mt-4 rounded-lg bg-brand-accent p-3 text-sm">
          <p className="font-semibold">Ticket submitted</p>
          <p className="mt-1">Save your ticket reference.</p>
          <p className="mt-1 break-all font-mono">{reference}</p>
        </div>
      )}
    </form>
  );
}
