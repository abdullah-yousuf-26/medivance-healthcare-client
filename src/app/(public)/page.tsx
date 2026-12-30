import DepartmentCarousel from "./department-carousel";
import FeaturedSpecialists from "./featured-specialists";
import HomeHero from "./home-hero";
import styles from "./medivance-home.module.css";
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
    <div className={styles.home + " medi-home"}>
      <HomeHero departments={departments.map(({ name }) => name)} />

      <FeaturedSpecialists />

      <DepartmentCarousel departments={departments} />

      <section
        id="how-it-works"
        tabIndex={-1}
        aria-labelledby="booking-heading"
        className={styles.section + " " + styles.booking + " scroll-mt-24"}
      >
        <div className={styles.sectionInner}>
          <h2 id="booking-heading" className={styles.sectionHeading}>
            How it works
          </h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bookingSteps.map(({ title, description }, index) => (
              <li key={title} className={styles.bookingStep}>
                <span aria-hidden="true" className={styles.stepNumber}>
                  {index + 1}
                </span>
                <h3 className="mt-3 font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-indigo-100">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="consultation-options"
        tabIndex={-1}
        aria-labelledby="consultation-heading"
        className={styles.section + " " + styles.consultations + " scroll-mt-24"}
      >
        <div className={styles.sectionInner}>
          <h2 id="consultation-heading" className={styles.sectionHeading}>
            Consultation options
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {consultationOptions.map(({ title, description }) => (
              <li key={title} className={styles.consultationCard + " rounded-2xl bg-white p-6"}>
                <h3 className="text-lg font-bold text-brand-primary">{title}</h3>
                <p className="mt-2 leading-relaxed text-brand-muted">{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className={styles.section + " " + styles.feedback}>
        <div className={styles.sectionInner + " grid gap-12 lg:gap-16"}>
          <PatientTestimonials />
          <TrustMetrics />
        </div>
      </div>

      <div className={styles.section + " " + styles.feedback}>
        <div className={styles.sectionInner}>
          
        </div>
      </div>
    </div>
  );
}