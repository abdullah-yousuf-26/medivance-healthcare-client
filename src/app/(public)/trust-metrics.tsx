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
    return (
      <p className="text-center text-sm text-brand-muted">
        Trust metrics are temporarily unavailable.
      </p>
    );
  }

  const metrics = [
    {
      label: "Completed consultations",
      value: countFormat.format(data.completedConsultations),
      accent: "decoration-emerald-500",
    },
    {
      label: "Verified specialists",
      value: countFormat.format(data.verifiedSpecialists),
      accent: "decoration-sky-500",
    },
    {
      label: "Average patient rating",
      value: data.averageRating === null ? (
        <>
          <span aria-hidden="true">—</span>
          <span className="sr-only">Awaiting ratings</span>
        </>
      ) : (
        <>
          {ratingFormat.format(data.averageRating)}
          <span className="ml-1 text-2xl">/ 5</span>
        </>
      ),
      accent: "decoration-indigo-500",
    },
  ];

  return (
    <dl className="grid gap-9 py-4 text-center sm:grid-cols-3">
      {metrics.map(({ label, value, accent }) => (
        <div key={label} className="flex flex-col items-center">
          <dt className="mt-4 text-base text-brand-muted">{label}</dt>
          <dd className="order-first text-5xl font-extrabold leading-none tabular-nums text-brand-ink lg:text-6xl">
            <span className={`underline decoration-4 underline-offset-8 ${accent}`}>
              {value}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function TrustMetrics() {
  return (
    <section aria-labelledby="trust-metrics-heading">
      <h2 id="trust-metrics-heading" className="sr-only">
        MediVance in numbers
      </h2>

      <Suspense
        fallback={
          <p role="status" className="text-center text-sm text-brand-muted">
            Loading trust metrics…
          </p>
        }
      >
        <MetricCards />
      </Suspense>
    </section>
  );
}
