"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";

type TicketStatus = "Open" | "Resolved";
type Ticket = {
  reference: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: TicketStatus;
  createdAt: string;
  resolvedAt?: string;
};
type TicketPage = { tickets: Ticket[]; page: number; totalPages: number };

const endpoint = "/api/admin/support";
const choices = ["Open", "Resolved"] as const;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const buttonClass = "min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary aria-pressed:bg-brand-accent disabled:opacity-60";
const linkClass = "rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary";

function SupportInbox() {
  const [view, setView] = useState<{ status: TicketStatus; page: number }>({ status: "Open", page: 1 });
  const [result, setResult] = useState<TicketPage | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ status: view.status, page: String(view.page) });
    authenticatedRequest<TicketPage>(endpoint + "?" + query)
      .then((value) => {
        if (active) setResult(value);
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load support tickets.");
      });
    return () => { active = false; };
  }, [view]);

  function load(status: TicketStatus, page: number) {
    setResult(null);
    setError("");
    setView({ status, page });
  }

  async function resolve(ticket: Ticket) {
    if (saving) return;
    setSaving(ticket.reference);
    setError("");
    setNotice("");
    try {
      await authenticatedRequest(endpoint + "/" + encodeURIComponent(ticket.reference) + "/resolve", {
        method: "PATCH",
      });
      setNotice("Ticket marked resolved.");
      load(view.status, result?.page ?? view.page);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not resolve the ticket.");
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Filter support tickets">
        {choices.map((status) => (
          <button
            key={status}
            type="button"
            className={buttonClass}
            disabled={saving !== null}
            aria-pressed={view.status === status}
            onClick={() => {
              setNotice("");
              load(status, 1);
            }}
          >
            {status}
          </button>
        ))}
        <button type="button" className={buttonClass} disabled={saving !== null} onClick={() => load(view.status, result?.page ?? view.page)}>
          Refresh
        </button>
      </div>

      {notice && <p role="status" className="mt-4 text-sm font-semibold text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      {!result && !error && <p role="status" className="mt-4 text-sm text-brand-muted">Loading support tickets…</p>}
      {result?.tickets.length === 0 && <p className="mt-4 text-sm text-brand-muted">There are no {view.status.toLowerCase()} tickets.</p>}

      {result && result.tickets.length > 0 && (
        <ul className="mt-5 space-y-4">
          {result.tickets.map((ticket) => (
            <li key={ticket.reference} className="min-w-0 rounded-2xl border border-brand-border bg-white p-5">
              <article>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="min-w-0 break-words text-lg font-bold">{ticket.subject}</h2>
                  <span className="rounded-full bg-brand-accent px-3 py-1 text-xs font-semibold text-brand-primary">{ticket.status}</span>
                </div>
                <p className="mt-2 break-words text-sm text-brand-muted">{ticket.name} · {ticket.email}</p>
                <p className="mt-1 text-sm text-brand-muted">{dateFormat.format(new Date(ticket.createdAt))}</p>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{ticket.message}</p>
                <p className="mt-3 break-all font-mono text-xs text-brand-muted">{ticket.reference}</p>
                {ticket.status === "Open" && (
                  <button type="button" className={"mt-4 " + buttonClass} disabled={saving !== null} onClick={() => void resolve(ticket)}>
                    {saving === ticket.reference ? "Saving…" : "Mark resolved"}
                  </button>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}

      {result && result.totalPages > 1 && (
        <nav aria-label="Support ticket pages" className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className={buttonClass} disabled={saving !== null || result.page <= 1} onClick={() => load(view.status, result.page - 1)}>Previous</button>
          <span className="text-sm text-brand-muted">Page {result.page} of {result.totalPages}</span>
          <button type="button" className={buttonClass} disabled={saving !== null || result.page >= result.totalPages} onClick={() => load(view.status, result.page + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}

export default function AdminSupportPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="support-title" className="mx-auto max-w-4xl">
      <Link href="/dashboard/admin" className={linkClass}>Admin dashboard</Link>
      <h1 id="support-title" className="mt-4 text-3xl font-extrabold sm:text-4xl">Support tickets</h1>
      {isPending ? (
        <p role="status" className="mt-4 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <SupportInbox key={data.user.id} />
      ) : (
        <p className="mt-4"><Link href="/login" className={linkClass}>Log in</Link> with an Admin account.</p>
      )}
    </section>
  );
}
