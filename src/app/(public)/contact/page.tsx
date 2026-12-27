import type { Metadata } from "next";
import ContactForm from "./contact-form";

export const metadata: Metadata = {
  title: "Contact | MediVance Healthcare",
  description: "Send a support ticket for an appointment, account, or payment question.",
};

const linkClass = "font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary";
const dhakaMap = "https://www.openstreetmap.org/export/embed.html?bbox=90.326%2C23.691%2C90.475%2C23.875&layer=mapnik";

export default function ContactPage() {
  return (
    <section aria-labelledby="contact-title">
      <h1 id="contact-title" className="text-4xl font-extrabold sm:text-5xl">Contact MediVance</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-brand-muted">
        Send a ticket for help with your account, an appointment, or a payment.
      </p>
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <ContactForm />
        <div className="space-y-5">
          <section aria-labelledby="hotlines-title" className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <h2 id="hotlines-title" className="text-xl font-bold">Bangladesh helplines</h2>
            <dl className="mt-4 grid gap-4 text-sm">
              <div>
                <dt className="font-semibold">National emergency service</dt>
                <dd className="mt-1 text-brand-muted">Call <a href="tel:999" className={linkClass}>999</a> for emergency police, fire, or ambulance services.</dd>
              </div>
              <div>
                <dt className="font-semibold">Health Batayan</dt>
                <dd className="mt-1 text-brand-muted">Call <a href="tel:16263" className={linkClass}>16263</a> for the government health advice line.</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="map-title" className="rounded-2xl border border-brand-border bg-white p-5 sm:p-6">
            <h2 id="map-title" className="text-xl font-bold">Explore Dhaka</h2>
            <iframe title="Interactive OpenStreetMap of Dhaka" src={dhakaMap} loading="lazy" className="mt-4 h-64 w-full rounded-xl border border-brand-border" />
            <a href="https://www.openstreetmap.org/#map=12/23.783/90.401" className={"mt-3 inline-block text-sm " + linkClass}>Open larger map</a>
          </section>
        </div>
      </div>
    </section>
  );
}
