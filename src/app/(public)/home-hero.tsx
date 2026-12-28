import Image from "next/image";
import { Suspense } from "react";
import styles from "./home-hero.module.css";

type SearchOptions = {
  departments: string[];
  cities: string[];
};

const fallbackCities = ["Chattogram", "Dhaka", "Sylhet"];
const selectClass = "mt-1.5 block min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm font-normal text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

function isOptionList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

async function loadSearchOptions(fallback: SearchOptions): Promise<SearchOptions> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

  try {
    const response = await fetch(apiUrl + "/api/specialists", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;

    const body: { options?: { departments?: unknown; cities?: unknown } } | null = await response.json();
    const options = body?.options;
    if (!isOptionList(options?.departments) || !isOptionList(options?.cities)) {
      return fallback;
    }

    return { departments: options.departments, cities: options.cities };
  } catch {
    return fallback;
  }
}

function HeroSearchForm({
  options,
  loading = false,
}: {
  options: SearchOptions;
  loading?: boolean;
}) {
  return (
    <form
      action="/specialists"
      method="get"
      aria-label="Find a specialist"
      className="mt-7 max-w-xl rounded-2xl border border-brand-border bg-white p-4 shadow-sm"
    >
      <fieldset disabled={loading} className="grid min-w-0 gap-3 sm:grid-cols-2">
        <legend className="sr-only">Specialist search filters</legend>
        <label className="min-w-0 text-sm font-semibold">
          Specialty
          <select name="department" defaultValue="" className={selectClass}>
            <option value="">Any specialty</option>
            {options.departments.map((department) => (
              <option key={department} value={department}>{department}</option>
            ))}
          </select>
        </label>
        <label className="min-w-0 text-sm font-semibold">
          City
          <select name="city" defaultValue="" className={selectClass}>
            <option value="">Any city</option>
            {options.cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60 sm:col-span-2"
        >
          {loading ? "Loading search filters…" : "Search specialists"}
        </button>
      </fieldset>
      {loading && <p role="status" className="sr-only">Loading search filters.</p>}
    </form>
  );
}

async function LiveHeroSearch({ fallback }: { fallback: SearchOptions }) {
  const options = await loadSearchOptions(fallback);
  return <HeroSearchForm options={options} />;
}

export default function HomeHero({ departments }: { departments: string[] }) {
  const fallback = { departments, cities: fallbackCities };

  return (
    <section
      aria-labelledby="home-heading"
      className="grid gap-8 overflow-hidden rounded-3xl border border-brand-border bg-linear-to-br from-white to-brand-accent p-5 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10 lg:p-10"
    >
      <div className={styles.content}>
        <h1
          id="home-heading"
          className="text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl xl:text-6xl"
        >
          Specialist care, <span className="text-brand-primary">online or in person</span>
        </h1>
        <p className="mt-4 max-w-lg leading-relaxed text-brand-muted sm:text-lg">
          Meet with a medical specialist by video or visit a clinic, whichever fits your needs and schedule.
        </p>

        <Suspense fallback={<HeroSearchForm options={fallback} loading />}>
          <LiveHeroSearch fallback={fallback} />
        </Suspense>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
          <a
            href="#departments"
            className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            Browse departments
          </a>
          <a
            href="#consultation-options"
            className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            View consultation options
          </a>
        </div>
      </div>

      <div className="relative min-h-56 overflow-hidden rounded-2xl bg-brand-accent sm:min-h-72 lg:min-h-0">
        <Image
          src="/images/medivance-hero.webp"
          alt=""
          fill
          preload
          sizes="(min-width: 1152px) 420px, (min-width: 1024px) 38vw, (min-width: 640px) calc(100vw - 128px), calc(100vw - 80px)"
          className={styles.photo + " object-cover object-center"}
        />
      </div>
    </section>
  );
}
