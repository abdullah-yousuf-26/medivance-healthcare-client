"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";
import { bdtFormat, countFormat, Metric, reportButton } from "../../report-ui";

type OperatorReport = {
  appointments: number;
  completed: number;
  revenue: number;
  averageRating: number | null;
  ratingCount: number;
  months: { month: string; appointments: number }[];
};
const monthLabel = new Intl.DateTimeFormat("en-BD", { month: "short", year: "numeric", timeZone: "UTC" });

function Earnings() {
  const [data, setData] = useState<OperatorReport | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    authenticatedRequest<OperatorReport>("/api/analytics/operator")
      .then((result) => {
        if (active) {
          setData(result);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load your earnings.");
      });
    return () => { active = false; };
  }, [refresh]);

  return (
    <>
      <button type="button" className={`mt-5 ${reportButton}`} onClick={() => {
        setError("");
        setRefresh((count) => count + 1);
      }}>
        Refresh earnings
      </button>

      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-4">{error}</p>}
      {!data && !error && <p role="status" className="mt-4 text-brand-muted">Loading your earnings…</p>}

      {data && (
        <>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Verified sandbox revenue" value={bdtFormat.format(data.revenue)} />
            <Metric label="Total appointments" value={countFormat.format(data.appointments)} />
            <Metric label="Completed consultations" value={countFormat.format(data.completed)} />
            <Metric label="Average patient rating"
              value={data.averageRating == null ? "Awaiting feedback" : `${data.averageRating.toFixed(1)} / 5`}
              detail={`${countFormat.format(data.ratingCount)} ${data.ratingCount === 1 ? "rating" : "ratings"}`} />
          </dl>
          <section aria-labelledby="monthly-volume" className="mt-8 rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <h2 id="monthly-volume" className="text-xl font-bold">Appointments by month</h2>
            <p className="mt-2 text-sm text-brand-muted">Scheduled dates over the last six months in Bangladesh time.</p>
            <ul className="mt-5 grid gap-3">
              {data.months.map((row) => {
                const max = Math.max(1, ...data.months.map((month) => month.appointments));
                return (
                  <li key={row.month} className="grid grid-cols-[5.75rem_1fr_2rem] items-center gap-3 text-sm">
                    <span>{monthLabel.format(new Date(`${row.month}-01T00:00:00Z`))}</span>
                    <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-brand-accent">
                      <div className="h-full rounded-full bg-brand-primary" style={{ width: `${100 * row.appointments / max}%` }} />
                    </div>
                    <span className="text-right font-semibold">{countFormat.format(row.appointments)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </>
  );
}

export default function OperatorEarningsPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="earnings-heading" className="mx-auto max-w-5xl">
      <Link href="/dashboard/operator" className="text-sm font-semibold text-brand-primary underline">Operator dashboard</Link>
      <h1 id="earnings-heading" className="mt-3 text-3xl font-extrabold">Earnings and feedback</h1>
      {isPending ? (
        <p role="status" className="mt-4 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <Earnings key={data.user.id} />
      ) : (
        <p className="mt-4">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Operator account.
        </p>
      )}
    </section>
  );
}
