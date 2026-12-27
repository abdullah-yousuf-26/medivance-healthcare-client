"use client";

import { useState } from "react";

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

const buttonClass = "min-h-11 rounded-lg border border-brand-border bg-white px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary";

export default function PatientTestimonials() {
  const [selected, setSelected] = useState(0);
  const total = testimonials.length;

  function move(direction: -1 | 1) {
    setSelected((current) => (current + direction + total) % total);
  }

  return (
    <section aria-labelledby="testimonials-heading" aria-roledescription="carousel" className="mt-12 rounded-3xl border border-brand-border bg-brand-accent/50 p-5 sm:mt-16 sm:p-8">
      <h2 id="testimonials-heading" className="text-2xl font-extrabold sm:text-3xl">Patient testimonials</h2>
      <p className="mt-2 text-sm text-brand-muted">Illustrative testimonials for the MediVance demo.</p>

      <div id="testimonial-slides" className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-white">
        <div
          className="flex transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: "translateX(-" + selected * 100 + "%)" }}
        >
          {testimonials.map(({ topic, quote }, index) => (
            <div
              key={topic}
              role="group"
              aria-roledescription="slide"
              aria-label={(index + 1) + " of " + total}
              aria-hidden={selected !== index}
              className="w-full shrink-0 px-5 py-6 sm:px-8 sm:py-8"
            >
              <figure className="max-w-3xl">
                <blockquote className="font-heading text-lg font-semibold leading-relaxed text-brand-ink sm:text-2xl">
                  <p>“{quote}”</p>
                </blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-brand-primary">{topic}</figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-brand-muted tabular-nums" aria-live="polite" aria-atomic="true">
          {selected + 1} of {total}
          <span className="sr-only">{". " + testimonials[selected].quote}</span>
        </p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous testimonial" aria-controls="testimonial-slides" onClick={() => move(-1)} className={buttonClass}>
            Previous
          </button>
          <button type="button" aria-label="Next testimonial" aria-controls="testimonial-slides" onClick={() => move(1)} className={buttonClass}>
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
