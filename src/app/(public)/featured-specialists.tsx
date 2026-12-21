import Link from "next/link";
import { Suspense } from "react";

type FeaturedSpecialist = {
  id: string;
  name: string;
  department: string;
  city: string;
  fee: number;
  rating: number;
};

const feeFormat = new Intl.NumberFormat("en-BD");

async function loadFeatured(): Promise<FeaturedSpecialist[] | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const url = `${base.replace(/\/+$/, "")}/api/specialists/featured`;
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { specialists: FeaturedSpecialist[] };
    return data.specialists;
  } catch {
    return null;
  }
}

async function FeaturedCards() {
  const specialists = await loadFeatured();

  if (!specialists) {
    return <p className="mt-5 text-sm text-brand-muted">Featured specialists are temporarily unavailable.</p>;
  }

  if (!specialists.length) {
    return <p className="mt-5 text-sm text-brand-muted">Featured specialists will appear as profiles are verified.</p>;
  }

  return (
    <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {specialists.map((specialist) => (
        <li key={specialist.id} className="flex flex-col rounded-2xl border border-brand-border bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-sm font-semibold text-brand-primary">{specialist.department}</span>
            <span className="rounded-full bg-brand-accent px-2.5 py-1 text-xs font-semibold text-brand-primary">
              {specialist.id.startsWith("demo-") ? "Verified demo" : "Verified"}
            </span>
          </div>
          <h3 className="mt-3 text-lg font-bold">{specialist.name}</h3>
          <p className="mt-1 text-sm text-brand-muted">{specialist.city} · {specialist.rating.toFixed(1)}/5</p>
          <p className="mt-4 mb-4 text-sm">Consultation fee: <strong>৳{feeFormat.format(specialist.fee)}</strong></p>
          <Link
            href={`/specialists/${encodeURIComponent(specialist.id)}`}
            className="mt-auto self-start rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            View profile<span className="sr-only">: {specialist.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function FeaturedSpecialists() {
  return (
    <section aria-labelledby="featured-heading" className="mt-12 sm:mt-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="featured-heading" className="text-2xl font-extrabold sm:text-3xl">
          Featured specialists
        </h2>
        <Link
          href="/specialists"
          className="rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
        >
          View all specialists
        </Link>
      </div>
      <Suspense fallback={<p role="status" className="mt-5 text-sm text-brand-muted">Loading featured specialists…</p>}>
        <FeaturedCards />
      </Suspense>
    </section>
  );
}
