"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";
import { bdtFormat, countFormat, Metric, reportButton } from "../../report-ui";

type Overview = {
  users: number;
  appointments: number;
  active: number;
  revenue: number;
  specialties: { department: string; appointments: number }[];
};
const states = ["Paid", "Unpaid", "Review", "Failed", "Cancelled", "Expired"] as const;
type TransactionState = (typeof states)[number];
type Transaction = {
  id: string;
  appointmentId: string;
  amount: number;
  currency: "BDT";
  state: TransactionState;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  bankTransactionId?: string;
};
type AuditPage = { page: number; hasMore: boolean; transactions: Transaction[] };
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const inputClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal focus:outline-2 focus:outline-brand-primary";
const stateLabel = (state: TransactionState) => state === "Review" ? "Under review" : state;

function TransactionAudit({ refresh }: { refresh: number }) {
  const [result, setResult] = useState<AuditPage | null>(null);
  const [query, setQuery] = useState({ id: "", state: "", page: 1 });
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ id: query.id, state: query.state, page: String(query.page) });
    authenticatedRequest<AuditPage>(`/api/admin/transactions?${params}`)
      .then((data) => {
        if (active) {
          setResult(data);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load the transaction audit.");
      });
    return () => { active = false; };
  }, [query, refresh]);

  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setResult(null);
    setError("");
    setQuery({ id: String(form.get("id") || "").trim(), state: String(form.get("state") || ""), page: 1 });
  }

  function goTo(page: number) {
    setResult(null);
    setError("");
    setQuery((current) => ({ ...current, page }));
  }

  return (
    <section aria-labelledby="transaction-audit" className="mt-8">
      <h2 id="transaction-audit" className="text-xl font-bold">Transaction audit</h2>
      <p className="mt-2 text-sm text-brand-muted">SSLCommerz sandbox transactions · Bangladesh time</p>
      <form method="post" onSubmit={filter} className="mt-4 grid items-end gap-3 rounded-2xl border border-brand-border bg-white p-5 sm:grid-cols-[1fr_10rem_auto]">
        <label className="text-sm font-semibold">
          Transaction ID
          <input name="id" maxLength={50} placeholder="Enter the exact ID" className={inputClass} />
        </label>
        <label className="text-sm font-semibold">
          Payment status
          <select name="state" defaultValue="" className={inputClass}>
            <option value="">All statuses</option>
            {states.map((state) => <option key={state} value={state}>{stateLabel(state)}</option>)}
          </select>
        </label>
        <button type="submit" className={reportButton}>Apply filters</button>
      </form>

      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-4">{error}</p>}
      {!result && !error && <p role="status" className="mt-4 text-brand-muted">Loading transactions…</p>}
      {result?.transactions.length === 0 && <p className="mt-4 text-brand-muted">No transactions match these filters.</p>}

      {result && result.transactions.length > 0 && (
        <ul className="mt-4 grid gap-3">
          {result.transactions.map((row) => (
            <li key={row.id} className="min-w-0 rounded-xl border border-brand-border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="min-w-0 break-all font-semibold">{row.id}</h3>
                <span className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold">{stateLabel(row.state)}</span>
              </div>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-brand-muted">Amount</dt><dd>{bdtFormat.format(row.amount)}</dd></div>
                <div><dt className="text-brand-muted">Booking reference</dt><dd className="break-all">{row.appointmentId}</dd></div>
                <div><dt className="text-brand-muted">Started</dt><dd>{dateFormat.format(new Date(row.createdAt))}</dd></div>
                <div><dt className="text-brand-muted">{row.paidAt ? "Paid at" : "Updated"}</dt>
                  <dd>{dateFormat.format(new Date(row.paidAt ?? row.updatedAt))}</dd></div>
                {row.bankTransactionId && (
                  <div><dt className="text-brand-muted">Bank transaction reference</dt><dd className="break-all">{row.bankTransactionId}</dd></div>
                )}
              </dl>
            </li>
          ))}
        </ul>
      )}

      {result && (result.page > 1 || result.hasMore) && (
        <nav aria-label="Transaction pages" className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={reportButton} disabled={result.page === 1} onClick={() => goTo(result.page - 1)}>
            Previous
          </button>
          <span className="text-sm text-brand-muted">Page {result.page}</span>
          <button type="button" className={reportButton} disabled={!result.hasMore} onClick={() => goTo(result.page + 1)}>
            Next
          </button>
        </nav>
      )}
    </section>
  );
}

function AdminReports() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    authenticatedRequest<Overview>("/api/admin/analytics")
      .then((data) => {
        if (active) {
          setOverview(data);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load platform analytics.");
      });
    return () => { active = false; };
  }, [refresh]);

  return (
    <>
      <button type="button" className={`mt-5 ${reportButton}`} onClick={() => {
        setError("");
        setRefresh((count) => count + 1);
      }}>
        Refresh reports
      </button>
      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-4">{error}</p>}
      {!overview && !error && <p role="status" className="mt-4 text-brand-muted">Loading platform analytics…</p>}

      {overview && (
        <>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Verified sandbox revenue" value={bdtFormat.format(overview.revenue)} />
            <Metric label="Total users" value={countFormat.format(overview.users)} />
            <Metric label="Total appointments" value={countFormat.format(overview.appointments)} />
            <Metric label="Active appointments" value={countFormat.format(overview.active)} />
          </dl>
          <section aria-labelledby="top-specialties" className="mt-7 rounded-2xl border border-brand-border bg-white p-5">
            <h2 id="top-specialties" className="text-xl font-bold">Top specialties by appointments</h2>
            {overview.specialties.length === 0 ? (
              <p className="mt-3 text-sm text-brand-muted">Specialties will appear here as patients make bookings.</p>
            ) : (
              <ol className="mt-3 divide-y divide-brand-border">
                {overview.specialties.map((row) => (
                  <li key={row.department} className="flex items-center justify-between gap-4 py-2 text-sm">
                    <span className="break-words">{row.department}</span><strong>{countFormat.format(row.appointments)}</strong>
                  </li>
                ))}
              </ol>
            )}
          </section>
          <TransactionAudit refresh={refresh} />
        </>
      )}
    </>
  );
}

export default function AdminAnalyticsPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="analytics-heading" className="mx-auto max-w-5xl">
      <Link href="/dashboard/admin" className="text-sm font-semibold text-brand-primary underline">Admin dashboard</Link>
      <h1 id="analytics-heading" className="mt-3 text-3xl font-extrabold">Platform analytics</h1>
      {isPending ? (
        <p role="status" className="mt-4 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <AdminReports key={data.user.id} />
      ) : (
        <p className="mt-4">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Admin account.
        </p>
      )}
    </section>
  );
}
