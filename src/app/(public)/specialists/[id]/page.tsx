import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AppointmentAvailability from "./availability";

export const metadata: Metadata = {
  title: "Specialist Profile | MediVance Healthcare",
};

type Specialist = {
  id: string;
  name: string;
  department: string;
  city: string;
  fee: number;
  modes: string[];
  verified?: boolean;
  rating?: number;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

type ProfileResult =
  | { status: "found"; specialist: Specialist }
  | { status: "missing" }
  | { status: "unavailable" };

const feeFormat = new Intl.NumberFormat("en-BD");

async function loadProfile(id: string): Promise<ProfileResult> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const url = `${base.replace(/\/+$/, "")}/api/specialists/${encodeURIComponent(id)}`;
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (response.status === 404) return { status: "missing" };
    if (!response.ok) return { status: "unavailable" };

    const data = (await response.json()) as { specialist: Specialist };
    return { status: "found", specialist: data.specialist };
  } catch {
    return { status: "unavailable" };
  }
}

async function Profile({ params }: PageProps) {
  const { id } = await params;
  const result = await loadProfile(id);

  if (result.status === "missing") notFound();

  if (result.status === "unavailable") {
    return (
      <section role="alert" className="mt-5 rounded-2xl border border-brand-border bg-white p-6">
        <h1 className="text-2xl font-extrabold">Specialist profile temporarily unavailable</h1>
        <p className="mt-2 text-brand-muted">Refresh the page to try again.</p>
      </section>
    );
  }

  const { specialist } = result;
  const isDemo = specialist.id.startsWith("demo-");
  const { rating } = specialist;
  const hasRating = typeof rating === "number" && rating >= 1 && rating <= 5;

  return (
    <>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-labelledby="specialist-name"
          className="rounded-3xl border border-brand-border bg-linear-to-br from-white to-brand-accent p-6 sm:p-9"
        >
          <p className="font-semibold text-brand-primary">{specialist.department}</p>
          <h1 id="specialist-name" className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {specialist.name}
          </h1>
          <p className="mt-2 text-brand-muted">{specialist.city}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {specialist.verified && (
              <span className="rounded-full bg-brand-primary px-3 py-1 text-sm font-semibold text-white">
                {isDemo ? "Verified demo" : "Verified"}
              </span>
            )}
            {hasRating && <p className="text-sm font-semibold text-brand-ink">Rating {rating.toFixed(1)}/5</p>}
          </div>

          {isDemo && (
            <p className="mt-5 text-sm text-brand-muted">
              Sample profile and consultation fee for the MediVance Healthcare demo.
            </p>
          )}
        </section>

        <section aria-labelledby="consultation-details" className="rounded-3xl border border-brand-border bg-white p-6">
          <h2 id="consultation-details" className="text-xl font-bold">Consultation details</h2>
          <dl className="mt-5 space-y-5">
            <div>
              <dt className="text-sm text-brand-muted">Consultation fee</dt>
              <dd className="mt-1 text-2xl font-bold text-brand-primary">৳{feeFormat.format(specialist.fee)}</dd>
            </div>
            <div>
              <dt className="text-sm text-brand-muted">Consultation modes</dt>
              <dd>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {specialist.modes.map((mode) => (
                    <li key={mode} className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold text-brand-ink">
                      {mode}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <a
            href="#availability"
            className="mt-5 inline-block rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            See appointment times
          </a>
        </section>
      </div>

      <AppointmentAvailability specialistId={specialist.id} />
    </>
  );
}

export default function SpecialistProfilePage({ params }: PageProps) {
  return (
    <>
      <Link
        href="/specialists"
        className="inline-flex rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
      >
        Back to specialists
      </Link>

      <Suspense fallback={<p role="status" className="mt-5 text-brand-muted">Loading specialist profile…</p>}>
        <Profile params={params} />
      </Suspense>
    </>
  );
}
