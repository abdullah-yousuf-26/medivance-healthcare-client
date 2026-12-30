import Image from "next/image";
import { Suspense } from "react";
import { homepageImages } from "./homepage-images";
import styles from "./medivance-home.module.css";

type DirectoryOptions = {
  departments: string[];
  cities: string[];
};

const defaultCities = ["Chattogram", "Dhaka", "Sylhet"];

function isOptionList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

async function loadDirectoryOptions(fallback: DirectoryOptions): Promise<DirectoryOptions> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

  try {
    const response = await fetch(apiUrl + "/api/specialists", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return fallback;

    const data: { options?: { departments?: unknown; cities?: unknown } } | null = await response.json();
    const options = data?.options;
    if (!isOptionList(options?.departments) || !isOptionList(options?.cities)) {
      return fallback;
    }

    return { departments: options.departments, cities: options.cities };
  } catch {
    return fallback;
  }
}

function SearchForm({ options, loading = false }: { options: DirectoryOptions; loading?: boolean }) {
  return (
    <form action="/specialists" method="get" aria-label="Find a specialist">
      <fieldset disabled={loading} className={styles.searchFields}>
        <legend className="sr-only">Specialist search filters</legend>
        <label className={styles.searchField}>
          Specialty
          <select name="department" className={styles.select} defaultValue="">
            <option value="">Any specialty</option>
            {options.departments.map((department) => (
              <option key={department} value={department}>{department}</option>
            ))}
          </select>
        </label>
        <label className={styles.searchField}>
          City
          <select name="city" className={styles.select} defaultValue="">
            <option value="">Any city</option>
            {options.cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>
        <button type="submit" className={styles.searchButton}>
          {loading ? "Loading…" : "Search"}
        </button>
      </fieldset>
      {loading && <span role="status" className="sr-only">Loading search filters.</span>}
    </form>
  );
}

async function DirectorySearch({ fallback }: { fallback: DirectoryOptions }) {
  return <SearchForm options={await loadDirectoryOptions(fallback)} />;
}

export default function HomeHero({ departments }: { departments: string[] }) {
  const fallback = { departments, cities: defaultCities };

  return (
    <section aria-labelledby="home-heading" className={styles.hero}>
      <div className={styles.heroBackdrop} aria-hidden="true">
        {homepageImages.hero && (
          <Image
            src={homepageImages.hero}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className={styles.heroBackgroundImage}
          />
        )}
      </div>

      <div className={styles.heroInner}>
        <div className={styles.heroContent}>
          <h1 id="home-heading">
            Specialist Care, <span className="block">Online or in person</span>
          </h1>
          <p className=" mt-4 max-w-lg text-base leading-relaxed text-indigo-100 sm:text-lg">
            Meet with a medical specialist by video or visit a clinic, whichever fits your needs and schedule.
          </p>

          <div className={styles.heroActions}>
            <a href="#departments" className={styles.heroLink + " " + styles.heroLinkPrimary}>Browse departments</a>
            <a href="#consultation-options" className={styles.heroLink + " " + styles.heroLinkSecondary}>View consultation options</a>
          </div>
        </div>
      </div>

      <div className={styles.searchStrip}>
        <Suspense fallback={<SearchForm options={fallback} loading />}>
          <DirectorySearch fallback={fallback} />
        </Suspense>
      </div>
    </section>
  );
}