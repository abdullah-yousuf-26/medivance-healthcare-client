import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | MediVance Healthcare",
  description: "Learn how MediVance connects patients with specialists and makes consultation booking easier to follow.",
};

const standards = [
  {
    title: "Credential review",
    text: "Operators submit their license documents for Admin review before their profiles are approved for the specialist directory.",
  },
  {
    title: "Clear booking details",
    text: "Patients can see the consultation mode, time, and fee before booking. Their dashboard shows the booking status and payment receipt.",
  },
  {
    title: "Private consultation records",
    text: "Patients can view their own appointment records. Operators access the consultations assigned to them.",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl border border-brand-border bg-linear-to-br from-white to-brand-accent px-6 py-12 sm:px-12 sm:py-16">
        <h1 className="max-w-2xl text-4xl font-extrabold sm:text-5xl">About MediVance Healthcare</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-muted">
          MediVance brings specialist search, appointment booking, and online or in-clinic consultations into one place. It is designed around the information patients need to choose and book an appointment.
        </p>
        <Link href="/specialists" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary">
          Browse specialists
        </Link>
      </section>

      <section aria-labelledby="about-purpose" className="grid gap-4 sm:grid-cols-2">
        <h2 id="about-purpose" className="sr-only">Vision and mission</h2>
        <article className="rounded-2xl border border-brand-border bg-white p-6">
          <h3 className="text-xl font-bold">Our vision</h3>
          <p className="mt-2 leading-relaxed text-brand-muted">
            Make it easier for patients to find specialist care that fits their location, budget, and schedule.
          </p>
        </article>
        <article className="rounded-2xl border border-brand-border bg-white p-6">
          <h3 className="text-xl font-bold">Our mission</h3>
          <p className="mt-2 leading-relaxed text-brand-muted">
            Give patients clear information about who they are booking with, what the appointment costs, and what happens next.
          </p>
        </article>
      </section>

      <section aria-labelledby="about-standards">
        <h2 id="about-standards" className="text-2xl font-bold sm:text-3xl">Platform standards</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {standards.map(({ title, text }) => (
            <li key={title} className="rounded-2xl border border-brand-border bg-white p-6">
              <h3 className="font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-clinics" className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
        <h2 id="about-clinics" className="text-2xl font-bold">Advisory team and clinic partners</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="font-bold">Advisory roles</h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              The MediVance demo models two advisory roles. Clinical advisers guide specialty coverage. Patient advocates review how appointment information is presented.
            </p>
          </div>
          <div>
            <h3 className="font-bold">Clinic operators</h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted">
              Participating clinic operators manage their affiliation, schedules, and consultation modes. Browse the specialist directory to check current listings.
            </p>
          </div>
        </div>
        <Link href="/contact" className="mt-4 inline-block rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary">
          Contact MediVance support
        </Link>
      </section>
    </div>
  );
}
