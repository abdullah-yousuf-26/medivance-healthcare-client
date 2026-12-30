import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import cardStyles from "../medivance-home.module.css";
import SpecialistCard, { type SpecialistCardData } from "../specialist-card";
import styles from "./specialist-directory.module.css";

export const metadata: Metadata = {
  title: "Find Specialists | MediVance Healthcare",
};

type DirectoryOptions = {
  departments: string[];
  cities: string[];
};

type DirectoryData = {
  specialists: SpecialistCardData[];
  total: number;
  page: number;
  totalPages: number;
  options: DirectoryOptions;
};

type DirectoryResult = {
  options: DirectoryOptions;
  data?: DirectoryData;
  error?: string;
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const emptyOptions: DirectoryOptions = { departments: [], cities: [] };
const countFormat = new Intl.NumberFormat("en-BD");

const fieldClass =
  "min-h-11 w-full min-w-0 rounded-xl border border-brand-border bg-white px-3 text-sm font-normal text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

const searchFieldClass =
  "min-h-11 w-full min-w-0 rounded-full bg-brand-background px-4 text-sm text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

const primaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-brand-primary px-5 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

const outlineButton =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-brand-border bg-white px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

async function loadDirectory(filters: URLSearchParams): Promise<DirectoryResult> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const url = new URL(`${base.replace(/\/+$/, "")}/api/specialists`);
    url.search = filters.toString();

    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (response.status === 400) {
      const body = (await response.json()) as {
        options?: DirectoryOptions;
        message?: string;
      };

      return {
        options: body.options ?? emptyOptions,
        error: body.message ?? "Check your filters and try again.",
      };
    }

    if (!response.ok) throw new Error("Specialist request failed");

    const data = (await response.json()) as DirectoryData;
    return { options: data.options, data };
  } catch {
    return {
      options: emptyOptions,
      error: "The specialist directory is temporarily unavailable. Refresh to try again.",
    };
  }
}

async function Directory({ searchParams }: PageProps) {
  const incoming = await searchParams;
  const filters = new URLSearchParams();

  for (const key of ["q", "city", "department", "minFee", "maxFee", "sort", "page"]) {
    const value = incoming[key];

    if (typeof value === "string" && value.trim()) {
      filters.set(key, value.trim());
    }
  }

  const { data, error, options } = await loadDirectory(filters);

  function pageHref(page: number) {
    const next = new URLSearchParams(filters);
    next.set("page", String(page));
    return `/specialists?${next.toString()}`;
  }

  const firstPage = data
    ? Math.max(1, Math.min(data.page - 2, data.totalPages - 4))
    : 1;

  const pages = data
    ? Array.from(
        { length: Math.min(5, data.totalPages) },
        (_, index) => firstPage + index,
      )
    : [];

  return (
    <>
      <form action="/specialists" method="get" key={filters.toString()}>
        <header className={styles.hero}>
          <div className={`${cardStyles.sectionInner} text-center`}>
            <nav aria-label="Breadcrumb" className="mb-3 text-sm">
              <Link href="/" className="font-semibold underline-offset-4 hover:underline">
                Home
              </Link>
              <span aria-hidden="true" className="mx-2">/</span>
              <span aria-current="page">Find specialists</span>
            </nav>

            <h1 className={cardStyles.sectionHeading}>Find specialists</h1>

            <div className="mx-auto mt-6 grid max-w-3xl gap-2 rounded-3xl border border-brand-primary/30 bg-white p-2 shadow-md sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto] sm:rounded-full">
              <label className="min-w-0">
                <span className="sr-only">Search by name, department, or city</span>
                <input
                  type="search"
                  name="q"
                  maxLength={100}
                  placeholder="Name, department, or city"
                  defaultValue={filters.get("q") ?? ""}
                  className={searchFieldClass}
                />
              </label>

              <label className="min-w-0">
                <span className="sr-only">City</span>
                <select
                  name="city"
                  defaultValue={filters.get("city") ?? ""}
                  className={searchFieldClass}
                >
                  <option value="">All cities</option>
                  {options.cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </label>

              <button type="submit" className={primaryButton}>Search</button>
            </div>
          </div>
        </header>

        <div className={`${cardStyles.sectionInner} pt-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="specialist-results-heading" className="text-lg font-extrabold text-brand-ink">
              {data ? (
                <>
                  <span className="text-brand-primary">
                    {countFormat.format(data.total)}
                  </span>
                  {" "}{data.total === 1 ? "specialist" : "specialists"} found
                </>
              ) : "Specialist results"}
            </h2>

            <label className="flex items-center gap-2 text-sm font-semibold text-brand-muted">
              <span className="shrink-0">Sort by</span>
              <select
                name="sort"
                defaultValue={filters.get("sort") ?? ""}
                className={fieldClass}
              >
                <option value="">Name</option>
                <option value="fee-asc">Fee (low to high)</option>
                <option value="fee-desc">Fee (high to low)</option>
              </select>
            </label>
          </div>

          <div className="mt-4 grid items-end gap-3 rounded-2xl border border-brand-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
            <label className="grid gap-1.5 text-sm font-semibold">
              Department
              <select
                name="department"
                defaultValue={filters.get("department") ?? ""}
                className={fieldClass}
              >
                <option value="">All departments</option>
                {options.departments.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-semibold">
              Minimum fee (৳)
              <input
                type="number"
                name="minFee"
                min={0}
                max={9999999}
                defaultValue={filters.get("minFee") ?? ""}
                className={fieldClass}
              />
            </label>

            <label className="grid gap-1.5 text-sm font-semibold">
              Maximum fee (৳)
              <input
                type="number"
                name="maxFee"
                min={0}
                max={9999999}
                defaultValue={filters.get("maxFee") ?? ""}
                className={fieldClass}
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button type="submit" className={primaryButton}>Apply filters</button>
              <Link href="/specialists" className={outlineButton}>Clear all</Link>
            </div>
          </div>
        </div>
      </form>

      <div className={cardStyles.sectionInner}>
        {error && (
          <p role="alert" className="mt-5 rounded-xl bg-brand-accent p-4 text-sm">
            {error}
          </p>
        )}

        {data && (
          <section aria-labelledby="specialist-results-heading" className="mt-6">
            {data.specialists.length > 0 ? (
              <ul className={cardStyles.specialistGrid}>
                {data.specialists.map((specialist) => (
                  <SpecialistCard key={specialist.id} specialist={specialist} />
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-brand-border bg-white p-6 text-brand-muted">
                No specialists match these filters. Try another search or clear your filters.
              </p>
            )}

            {data.totalPages > 1 && (
              <nav aria-label="Specialist pages" className="mt-7 flex flex-wrap justify-center gap-2">
                {data.page > 1 && (
                  <Link href={pageHref(data.page - 1)} className={outlineButton}>Previous</Link>
                )}

                {pages.map((page) =>
                  page === data.page ? (
                    <span key={page} aria-current="page" className={primaryButton}>{page}</span>
                  ) : (
                    <Link key={page} href={pageHref(page)} className={outlineButton}>{page}</Link>
                  ),
                )}

                {data.page < data.totalPages && (
                  <Link href={pageHref(data.page + 1)} className={outlineButton}>Next</Link>
                )}
              </nav>
            )}
          </section>
        )}
      </div>
    </>
  );
}

export default function SpecialistsPage({ searchParams }: PageProps) {
  return (
    <div className={`${cardStyles.home} ${cardStyles.featured} pb-12`}>
      <Suspense
        fallback={
          <div className={`${styles.hero} text-center`}>
            <h1 className={cardStyles.sectionHeading}>Find specialists</h1>
            <p role="status" className="mt-3">Loading specialists…</p>
          </div>
        }
      >
        <Directory searchParams={searchParams} />
      </Suspense>
    </div>
  );
}