"use client";

import { useRef } from "react";
import styles from "./medivance-home.module.css";

const testimonials = [
  {
    topic: "Booking an online consultation",
    quote: "Seeing the available times and consultation fee together helped me pick a video appointment that fit my schedule.",
  },
  {
    topic: "Choosing a clinic visit",
    quote: "I used the department and city filters to find a specialist I could visit in person.",
  },
  {
    topic: "Checking a booking",
    quote: "I could open my account to see whether the appointment was confirmed and find the payment receipt later.",
  },
];

const buttonClass =
  "min-h-11 rounded-full border border-brand-border bg-white px-5 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

export default function PatientTestimonials() {
  const trackRef = useRef<HTMLUListElement>(null);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const total = testimonials.length;
    const step = (track.scrollWidth - track.clientWidth) / (total - 1);
    if (step <= 0) return;

    const current = Math.round(track.scrollLeft / step);
    const next = (current + direction + total) % total;

    track.scrollTo({ left: next * step });
  }

  return (
    <section aria-labelledby="testimonials-heading">
      <h2 id="testimonials-heading" className={styles.sectionHeading + " text-center"}>
        Patient testimonials
      </h2>

      <p className="mt-2 text-center text-sm text-brand-muted">
        Illustrative testimonials for the MediVance demo.
      </p>

      <ul
        id="testimonial-track"
        ref={trackRef}
        className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 motion-reduce:scroll-auto md:grid md:grid-cols-3 md:gap-5 md:overflow-visible lg:gap-6"
      >
        {testimonials.map(({ topic, quote }) => (
          <li key={topic} className="w-full min-w-0 flex-none snap-start md:w-auto">
            <article className="group h-full rounded-2xl border border-brand-border border-t-4 border-t-teal-200 bg-white p-6 shadow-sm hover:border-t-teal-300 hover:bg-[#154e65] hover:shadow-lg motion-safe:transition motion-safe:duration-300 lg:p-8">
              <div className="mb-5 flex items-start justify-between gap-4">
                <span
                  role="img"
                  aria-label="Illustrative rating of 5 out of 5"
                  className="text-lg tracking-[0.16em] text-amber-700 group-hover:text-amber-300 motion-safe:transition-colors motion-safe:duration-300"
                >
                  ★★★★★
                </span>

                <span
                  aria-hidden="true"
                  className="text-5xl leading-none text-teal-700 group-hover:text-teal-100 motion-safe:transition-colors motion-safe:duration-300"
                >
                  “
                </span>
              </div>

              <h3 className="mb-3 text-lg font-bold text-brand-ink group-hover:text-white motion-safe:transition-colors motion-safe:duration-300">
                {topic}
              </h3>

              <blockquote className="leading-relaxed text-brand-muted group-hover:text-white motion-safe:transition-colors motion-safe:duration-300">
                <p>{quote}</p>
              </blockquote>
            </article>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex justify-center gap-2 md:hidden">
        <button
          type="button"
          className={buttonClass}
          aria-label="Previous testimonial"
          aria-controls="testimonial-track"
          onClick={() => move(-1)}
        >
          Previous
        </button>

        <button
          type="button"
          className={buttonClass}
          aria-label="Next testimonial"
          aria-controls="testimonial-track"
          onClick={() => move(1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}