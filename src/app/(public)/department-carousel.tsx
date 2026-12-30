"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import HomepageImage, { homepageImages } from "./homepage-images";
import styles from "./medivance-home.module.css";

type Department = {
  name: string;
  description: string;
};

const departmentIcons: Record<string, string> = {
  Cardiology: "/images/home/icons/cardiology.png",
  Neurology: "/images/home/icons/neurology.png",
  Pediatrics: "/images/home/icons/pediatrics.png",
  Dermatology: "/images/home/icons/dermatology.png",
  Orthopedics: "/images/home/icons/orthopedics.png",
  "General Medicine": "/images/home/icons/general-medicine.png",
};

const motionQuery = "(prefers-reduced-motion: reduce)";
const slideInterval = 6500;
const slideDuration = 1500;

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

export default function DepartmentCarousel({
  departments,
}: {
  departments: Department[];
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstListRef = useRef<HTMLUListElement>(null);
  const secondListRef = useRef<HTMLUListElement>(null);

  const [groupCount, setGroupCount] = useState(2);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [touching, setTouching] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    prefersReducedMotion,
    () => true,
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstList = firstListRef.current;
    const secondList = secondListRef.current;

    if (!viewport || !firstList || !secondList) return;

    const observer = new ResizeObserver(() => {
      const span = secondList.offsetLeft - firstList.offsetLeft;

      if (span > 0) {
        setGroupCount(Math.ceil(viewport.clientWidth / span) + 2);
      }
    });

    observer.observe(viewport);
    observer.observe(firstList);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || pointerInside || focusInside || touching || departments.length < 2) {
      return;
    }

    const viewport = viewportRef.current;
    const firstList = firstListRef.current;
    const secondList = secondListRef.current;

    if (!viewport || !firstList || !secondList) return;

    let animationFrame = 0;
    const originalSnap = viewport.style.scrollSnapType;

    const timer = window.setInterval(() => {
      const span =
        secondList.getBoundingClientRect().left - firstList.getBoundingClientRect().left;

      if (span <= 0 || viewport.scrollWidth - viewport.clientWidth < span) {
        return;
      }

      const step = span / departments.length;
      const offset = (viewport.scrollLeft % span + span) % span;
      const index = Math.round(offset / step) % departments.length;
      const start = index * step;

      viewport.style.scrollSnapType = "none";
      viewport.scrollTo({ left: start, behavior: "instant" });

      const startedAt = performance.now();

      const glide = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / slideDuration));
        const eased = progress * progress * (3 - 2 * progress);

        viewport.scrollTo({
          left: start + step * eased,
          behavior: "instant",
        });

        if (progress < 1) {
          animationFrame = window.requestAnimationFrame(glide);
        } else {
          viewport.style.scrollSnapType = originalSnap;
        }
      };

      animationFrame = window.requestAnimationFrame(glide);
    }, slideInterval);

    return () => {
      window.clearInterval(timer);
      window.cancelAnimationFrame(animationFrame);
      viewport.style.scrollSnapType = originalSnap;
    };
  }, [departments.length, focusInside, pointerInside, reducedMotion, touching]);

  function renderCards(copy: boolean) {
    return departments.map(({ name, description }) => {
      const iconSrc = departmentIcons[name];

      return (
        <li key={name} className={styles.departmentSlide}>
          <Link
            href={{ pathname: "/specialists", query: { department: name } }}
            tabIndex={copy ? -1 : undefined}
            onMouseDown={copy ? (event) => event.preventDefault() : undefined}
            className={styles.departmentSlideLink}
          >
            <div className={styles.departmentPhoto}>
              <HomepageImage
                kind="department"
                src={homepageImages.departments[name]}
              />

              <span className={styles.departmentBadge} aria-hidden="true">
                {iconSrc ? (
                  <Image src={iconSrc} alt="" width={40} height={40} />
                ) : (
                  name.split(" ").map((word) => word[0]).join("")
                )}
              </span>
            </div>

            <h3>{name}</h3>
            <p>{description}</p>
          </Link>
        </li>
      );
    });
  }

  return (
    <section
      id="departments"
      tabIndex={-1}
      aria-labelledby="departments-heading"
      aria-roledescription="carousel"
      className={styles.section + " " + styles.departments + " scroll-mt-24"}
    >
      <div className={styles.sectionInner}>
        <div className={styles.departmentHeading}>
          <h2 id="departments-heading" className={styles.sectionHeading}>
            Browse by department
          </h2>
        </div>

        <div className={styles.departmentCarousel}>
          <div
            id="department-carousel"
            ref={viewportRef}
            className={styles.departmentViewport}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setPointerInside(true);
            }}
            onPointerLeave={() => setPointerInside(false)}
            onTouchStart={() => setTouching(true)}
            onTouchEnd={() => setTouching(false)}
            onTouchCancel={() => setTouching(false)}
            onFocusCapture={() => setFocusInside(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setFocusInside(false);
              }
            }}
          >
            <div className={styles.departmentTrack}>
              <ul ref={firstListRef} className={styles.departmentList}>
                {renderCards(false)}
              </ul>

              {Array.from({ length: groupCount - 1 }, (_, index) => (
                <ul
                  key={index}
                  ref={index === 0 ? secondListRef : undefined}
                  className={styles.departmentList}
                  aria-hidden="true"
                >
                  {renderCards(true)}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}