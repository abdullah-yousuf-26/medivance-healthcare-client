import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Find Specialists | MediVance Healthcare",
};

type DirectoryOptions = { departments: string[]; cities: string[] };

type Specialist = {
  id: string;
  name: string;
  department: string;
  city: string;
  fee: number;
  modes: string[];
};

type DirectoryData = {
  specialists: Specialist[];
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

const fieldClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 text-sm font-normal text-brand-ink focus:outline-2 focus:outline-brand-primary";
const outlineLink = "rounded-lg border border-brand-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";
const feeFormat = new Intl.NumberFormat("en-BD");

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
      const body = (await response.json()) as { options: DirectoryOptions; message: string };
      return { options: body.options, error: body.message };
    }
    if (!response.ok) throw new Error("Specialist request failed");

    const data = (await response.json()) as DirectoryData;
    return { options: data.options, data };
  } catch {
    return {
      options: { departments: [], cities: [] },
      error: "The specialist directory is unavailable. Check that the API is running, then refresh.",
    };
  }
}

async function Directory({ searchParams }: PageProps) {
  const incoming = await searchParams;
  const filters = new URLSearchParams();

  for (const key of ["q", "department", "city", "minFee", "maxFee", "sort", "page"]) {
    const value = incoming[key];
    if (typeof value === "string" && value.trim()) {
      filters.set(key, value.trim());
    }
  }

  const { data, error, options } = await loadDirectory(filters);

  function pageHref(page: number) {
    const nextFilters = new URLSearchParams(filters);
    nextFilters.set("page", String(page));
    return `/specialists?${nextFilters}`;
  }

  return (
    <>
      <form
        key={filters.toString()}
        action="/specialists"
        method="get"
        className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold">
            Search
            <input
              type="search"
              name="q"
              maxLength={100}
              defaultValue={filters.get("q") ?? ""}
              placeholder="Name, department, or city"
              className={fieldClass}
            />
          </label>
          <div>
            <label htmlFor="specialist-department" className="text-sm font-semibold">Department</label>
            <select id="specialist-department" name="department" defaultValue={filters.get("department") ?? ""} className={fieldClass}>
              <option value="">All departments</option>
              {options.departments.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="specialist-city" className="text-sm font-semibold">City</label>
            <select id="specialist-city" name="city" defaultValue={filters.get("city") ?? ""} className={fieldClass}>
              <option value="">All cities</option>
              {options.cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
          <label className="text-sm font-semibold">
            Minimum fee (৳)
            <input type="number" name="minFee" min={0} max={9999999} defaultValue={filters.get("minFee") ?? ""} className={fieldClass} />
          </label>
          <label className="text-sm font-semibold">
            Maximum fee (৳)
            <input type="number" name="maxFee" min={0} max={9999999} defaultValue={filters.get("maxFee") ?? ""} className={fieldClass} />
          </label>
          <div>
            <label htmlFor="specialist-sort" className="text-sm font-semibold">Sort by</label>
            <select id="specialist-sort" name="sort" defaultValue={filters.get("sort") ?? ""} className={fieldClass}>
              <option value="">Name</option>
              <option value="fee-asc">Fee: low to high</option>
              <option value="fee-desc">Fee: high to low</option>
            </select>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary">
            Apply filters
          </button>
          <Link href="/specialists" className={outlineLink}>Reset filters</Link>
        </div>
      </form>

      {error && <p role="alert" className="mt-6 rounded-xl bg-brand-accent p-4">{error}</p>}

      {data && (
        <section aria-label="Specialist results" className="mt-6">
          <p className="mb-4 text-sm text-brand-muted">
            {data.total} {data.total === 1 ? "specialist" : "specialists"} found
          </p>
          {data.specialists.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.specialists.map((specialist) => (
                <li key={specialist.id} className="flex flex-col rounded-2xl border border-brand-border bg-white p-5">
                  <p className="mb-2 text-sm font-semibold text-brand-primary">{specialist.department}</p>
                  <h2 className="text-lg font-bold">{specialist.name}</h2>
                  <p className="mt-1 text-sm text-brand-muted">{specialist.city}</p>
                  <p className="mt-3 mb-4 text-sm text-brand-muted">{specialist.modes.join(" · ")}</p>
                  <p className="mt-auto flex items-center justify-between gap-3 border-t border-brand-border pt-4 text-sm">
                    <span>Consultation fee</span>
                    <strong className="text-base text-brand-primary">৳{feeFormat.format(specialist.fee)}</strong>
                  </p>
                  <Link
                    href={`/specialists/${encodeURIComponent(specialist.id)}`}
                    className={`mt-4 inline-flex self-start ${outlineLink}`}
                  >
                    View profile<span className="sr-only">: {specialist.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border border-brand-border bg-white p-4">
              Try another search or reset your filters.
            </p>
          )}

          {data.totalPages > 1 && (
            <nav aria-label="Specialist pages" className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {data.page > 1 && <Link href={pageHref(data.page - 1)} className={outlineLink}>Previous</Link>}
              <span className="text-sm">Page {data.page} of {data.totalPages}</span>
              {data.page < data.totalPages && <Link href={pageHref(data.page + 1)} className={outlineLink}>Next</Link>}
            </nav>
          )}
        </section>
      )}
    </>
  );
}

export default function SpecialistsPage({ searchParams }: PageProps) {
  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Find specialists</h1>
      <p className="mt-3 mb-7 text-brand-muted">
        Browse sample profiles and consultation fees by department and city.
      </p>
      <Suspense fallback={<p role="status" className="text-brand-muted">Loading specialists…</p>}>
        <Directory searchParams={searchParams} />
      </Suspense>
    </>
  );
}