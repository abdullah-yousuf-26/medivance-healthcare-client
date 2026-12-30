import Link from "next/link";
import HomepageImage, { homepageImages } from "./homepage-images";
import styles from "./medivance-home.module.css";

export type SpecialistCardData = {
  id: string;
  name: string;
  department: string;
  city: string;
  fee: number;
  modes?: string[];
  rating?: number | null;
  verified?: boolean;
};

const feeFormat = new Intl.NumberFormat("en-BD");

function initials(name: string) {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toUpperCase();
}

export default function SpecialistCard({
  specialist,
}: {
  specialist: SpecialistCardData;
}) {
  const { id, name, department, city, fee, modes, rating, verified } = specialist;

  return (
    <li className={styles.specialistCard}>
      <div className={styles.specialistMedia}>
        <HomepageImage
          kind="specialist"
          src={homepageImages.specialists[id]}
          initials={initials(name)}
        />

        {typeof rating === "number" && Number.isFinite(rating) && (
          <span className={styles.specialistRating} aria-label={`${rating.toFixed(1)} out of 5`}>
            <span aria-hidden="true">★</span> {rating.toFixed(1)}
          </span>
        )}
      </div>

      <div className={styles.specialistContent}>
        <div className={styles.specialistMeta}>
          <span className={styles.specialistDepartment}>{department}</span>
          {verified && (
            <span className={styles.specialistVerification}>
              {id.startsWith("demo-") ? "Verified demo" : "Verified"}
            </span>
          )}
        </div>

        <h3>{name}</h3>

        <p className={styles.specialistLocation}>
          {city}{modes?.length ? ` · ${modes.join(" / ")}` : ""}
        </p>

        <div className={styles.specialistFooter}>
          <p>
            <span>Consultation fee</span>
            <strong>৳{feeFormat.format(fee)}</strong>
          </p>

          <Link
            href={`/specialists/${encodeURIComponent(id)}`}
            className={styles.specialistAction}
          >
            View profile<span className="sr-only"> for {name}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </li>
  );
}
