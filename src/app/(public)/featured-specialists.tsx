import Link from "next/link";
import { Suspense } from "react";
import SpecialistCard from "./specialist-card";
import styles from "./medivance-home.module.css";


type FeaturedSpecialist = {
  id: string;
  name: string;
  department: string;
  city: string;
  fee: number;
  modes?: string[];
  rating?: number;
};

const feeFormat = new Intl.NumberFormat("en-BD");

async function loadFeatured(): Promise<FeaturedSpecialist[] | null> {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

  try {
    const response = await fetch(apiUrl + "/api/specialists/featured", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const data: { specialists?: FeaturedSpecialist[] } | null = await response.json();
    return Array.isArray(data?.specialists) ? data.specialists.slice(0, 4) : null;
  } catch {
    return null;
  }
}

function initials(name: string) {
  return name.replace(/^Dr\.?\s+/i, "").trim().split(/\s+/u).slice(0, 2)
    .map((word) => [...word][0] ?? "").join("").toUpperCase();
}

async function FeaturedCards() {
  const specialists = await loadFeatured();

  if (!specialists) {
    return <p className={styles.sectionNotice}>Featured specialists are temporarily unavailable.</p>;
  }

  if (specialists.length === 0) {
    return <p className={styles.sectionNotice}>Featured specialists will appear as profiles are verified.</p>;
  }

  return (
    <ul className={styles.specialistGrid}>
      {specialists.map((specialist) => (
        <SpecialistCard
          key={specialist.id}
          specialist={{ ...specialist, verified: true }}
        />
      ))}
    </ul>
  );
}

export default function FeaturedSpecialists() {
  return (
    <section aria-labelledby="featured-heading" className={styles.section + " " + styles.featured}>
      <div className={styles.sectionInner}>
        <div className={styles.sectionHeader}>
          <h2 id="featured-heading" className={styles.sectionHeading}>Featured specialists</h2>
          <Link href="/specialists" className={styles.textLink}>View all specialists</Link>
        </div>
        <Suspense fallback={<p role="status" className={styles.sectionNotice}>Loading featured specialists…</p>}>
          <FeaturedCards />
        </Suspense>
      </div>
    </section>
  );
}