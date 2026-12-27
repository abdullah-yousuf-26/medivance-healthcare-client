import Link from "next/link";
import FeaturedSpecialists from "./featured-specialists";
import PatientTestimonials from "./patient-testimonials";
import TrustMetrics from "./trust-metrics";

const departments = [
  { name: "Cardiology", description: "Care for the heart and blood vessels." },
  { name: "Neurology", description: "Care for the brain, spinal cord, and nerves." },
  { name: "Pediatrics", description: "Medical care for infants, children, and adolescents." },
  { name: "Dermatology", description: "Care for conditions affecting the skin, hair, and nails." },
  { name: "Orthopedics", description: "Care for bones, joints, muscles, and related injuries." },
  { name: "General Medicine", description: "Adult healthcare and follow-up for common or ongoing conditions." },
];

const bookingSteps = [
  { title: "Find a specialist", description: "Find a doctor in the department you need." },
  { title: "Pick a time", description: "Choose an available appointment that suits your schedule." },
  { title: "Pay for your appointment", description: "Review the fee and pay at checkout." },
  { title: "Attend the consultation", description: "Join by video or visit the clinic at your appointment time." },
];

const consultationOptions = [
  { title: "Online consultation", description: "Meet with a medical specialist over a video call." },
  { title: "In-person consultation", description: "Meet with a medical specialist face to face at a clinic." },
];

export default function Home() {
  return (
    <>
      <section
        aria-labelledby="home-heading"
        className="rounded-3xl border border-brand-border bg-linear-to-br from-white to-brand-accent px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
      >
        <h1 id="home-heading" className="max-w-3xl text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
          Specialist care, <span className="text-brand-primary">online or in person</span>
        </h1>
        <p className="mt-5 max-w-lg leading-relaxed text-brand-muted sm:text-lg">
          Meet with a medical specialist by video or visit a clinic, whichever fits your needs and schedule.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#departments"
            className="inline-flex min-h-11 items-center rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            Browse departments
          </a>
          <a
            href="#consultation-options"
            className="rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            View consultation options
          </a>
        </div>
      </section>

      <FeaturedSpecialists />

      <section
        id="departments"
        tabIndex={-1}
        aria-labelledby="departments-heading"
        className="mt-12 scroll-mt-24 sm:mt-16"
      >
        <h2 id="departments-heading" className="text-2xl font-extrabold sm:text-3xl">
          Browse by department
        </h2>
        <ul className="mt-5 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map(({ name, description }) => (
            <li key={name}>
              <details name="departments" className="group rounded-2xl border border-brand-border bg-white">
                <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 font-heading font-bold hover:bg-brand-accent/50 focus-visible:outline-2 focus-visible:outline-brand-primary [&::-webkit-details-marker]:hidden">
                  {name}
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-accent leading-none text-brand-primary group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="px-4 pb-4 text-sm leading-relaxed text-brand-muted">
                  <p>{description}</p>
                  <Link
                    href={{ pathname: "/specialists", query: { department: name } }}
                    className="mt-2 inline-block rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
                  >
                    Find specialists<span className="sr-only"> in {name}</span>
                  </Link>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section
        id="how-it-works"
        tabIndex={-1}
        aria-labelledby="booking-heading"
        className="mt-12 scroll-mt-24 rounded-3xl bg-brand-accent px-5 py-8 sm:mt-16 sm:px-8 sm:py-10"
      >
        <h2 id="booking-heading" className="text-2xl font-extrabold sm:text-3xl">
          How it works
        </h2>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bookingSteps.map(({ title, description }, index) => (
            <li key={title}>
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-brand-primary font-bold text-white">
                {index + 1}
              </span>
              <h3 className="mt-3 font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">{description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="consultation-options"
        tabIndex={-1}
        aria-labelledby="consultation-heading"
        className="mt-12 scroll-mt-24 sm:mt-16"
      >
        <h2 id="consultation-heading" className="text-2xl font-extrabold sm:text-3xl">
          Consultation options
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {consultationOptions.map(({ title, description }) => (
            <li key={title} className="rounded-2xl border border-brand-border bg-white p-6">
              <h3 className="text-lg font-bold text-brand-primary">{title}</h3>
              <p className="mt-2 leading-relaxed text-brand-muted">{description}</p>
            </li>
          ))}
        </ul>
      </section>
      <TrustMetrics />
      <PatientTestimonials />
    </>
  );
}
