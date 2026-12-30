import Image from "next/image";
import styles from "./medivance-home.module.css";

export const homepageImages: {
  hero: string | null;
  departments: Record<string, string>;
  specialists: Record<string, string>;
} = {
  hero: "/images/home/hero-home.png", 
  departments: {
  "Cardiology": "/images/home/cardiology.png",
  "Neurology": "/images/home/neurology.png",
  "Pediatrics": "/images/home/pediatrics.png",
  "Dermatology": "/images/home/dermatology.png",
  "Orthopedics": "/images/home/orthopedics.png",
  "General Medicine": "/images/home/general-medicine.png",
},
  specialists: {
  "demo-01": "/images/home/farhana-karim.png",
  "demo-07": "/images/home/nabila-sultana.png",
  "demo-03": "/images/home/nusrat-jahan.png",
  "demo-02": "/images/home/imran-hossain.png"
},
};

export default function HomepageImage({
  src,
  kind,
  initials,
}: {
  src?: string | null;
  kind: "hero" | "department" | "specialist";
  initials?: string;
}) {
  const imageKind = {
    hero: styles.heroImage,
    department: styles.departmentImage,
    specialist: styles.specialistImage,
  }[kind];

  return (
    <span className={styles.image + " " + imageKind} aria-hidden="true">
      <span className={styles.imageMark}>{initials || "+"}</span>
      {src && (
        <Image
          src={src}
          alt=""
          fill
          loading={kind === "hero" ? "eager" : "lazy"}
          sizes={kind === "hero"
            ? "(min-width: 1100px) 400px, (min-width: 900px) 40vw, 90vw"
            : "(min-width: 1024px) 350px, (min-width: 640px) 45vw, 90vw"}
          className={styles.imageAsset}
        />
      )}
    </span>
  );
}