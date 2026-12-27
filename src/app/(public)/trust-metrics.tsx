import { Suspense } from "react";

type Metrics = {
  completedConsultations: number;
  verifiedSpecialists: number;
  averageRating: number | null;
  ratingCount: number;
};

const countFormat = new Intl.NumberFormat("en-BD");
const ratingFormat = new Intl.NumberFormat("en-BD", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

async function loadMetrics(): Promise<Metrics | null> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

  try {
    const response = await fetch(apiUrl + "/api/trust-metrics", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const metrics = (await response.json()) as Metrics | null;
    if (!metrics || !Number.isSafeInteger(metrics.completedConsultations) || metrics.completedConsultations < 0
      || !Number.isSafeInteger(metrics.verifiedSpecialists) || metrics.verifiedSpecialists < 0
      || !Number.isSafeInteger(metrics.ratingCount) || metrics.ratingCount < 0
      || (metrics.averageRating !== null && (!Number.isFinite(metrics.averageRating)
        || metrics.averageRating < 1 || metrics.averageRating > 5))) {
      return null;
    }
    return metrics;
  } catch {
    return null;
  }
}

async function MetricCards() {
  const data = await loadMetrics();
  if (!data) {
    return <p className="mt-4 text-sm text-brand-muted">Trust metrics are temporarily unavailable.</p>;
  }

  const counts = [
    { label: "Completed consultations", value: countFormat.format(data.completedConsultations) },
    { label: "Verified specialists", value: countFormat.format(data.verifiedSpecialists) },
  ];

  return (
    <dl className="mt-5 grid gap-4 sm:grid-cols-3">
      {counts.map(({ label, value }) => (
        <div key={label} className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
          <dt className="text-sm font-semibold text-brand-muted">{label}</dt>
          <dd className="mt-2 font-heading text-3xl font-extrabold tabular-nums text-brand-primary sm:text-4xl">{value}</dd>
        </div>
      ))}
      <div className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
        <dt className="text-sm font-semibold text-brand-muted">Average patient rating</dt>
        <dd className="mt-2">
          {data.averageRating === null ? (
            <span className="font-heading text-xl font-bold text-brand-primary">Awaiting ratings</span>
          ) : (
            <>
              <span className="font-heading text-3xl font-extrabold tabular-nums text-brand-primary sm:text-4xl">
                {ratingFormat.format(data.averageRating)} <span className="text-xl">/ 5</span>
              </span>
              <span className="mt-1 block text-sm text-brand-muted">
                From {countFormat.format(data.ratingCount)} {data.ratingCount === 1 ? "rating" : "ratings"}
              </span>
            </>
          )}
        </dd>
      </div>
    </dl>
  );
}

export default function TrustMetrics() {
  return (
    <section aria-labelledby="trust-metrics-heading" className="mt-12 sm:mt-16">
      <h2 id="trust-metrics-heading" className="text-2xl font-extrabold sm:text-3xl">MediVance in numbers</h2>
      <Suspense fallback={<p role="status" className="mt-4 text-sm text-brand-muted">Loading trust metrics…</p>}>
        <MetricCards />
      </Suspense>
    </section>
  );
}
