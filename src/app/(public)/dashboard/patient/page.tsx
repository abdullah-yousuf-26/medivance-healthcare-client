import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { loadAccount } from "../../../../lib/load-account";
import PatientPanels from "./patient-panels";

export const metadata: Metadata = { title: "Patient Dashboard | MediVance Healthcare" };

async function PatientDashboardContent() {
  const user = await loadAccount();

  if (!user) {
    return <p role="alert" className="mt-4">Account temporarily unavailable. Refresh to try again.</p>;
  }

  if (user.role !== "user") {
    return (
      <p className="mt-4">
        Sign in with a Patient account to open this dashboard.{" "}
        <Link href="/account" className="font-semibold text-brand-primary underline">Back to My account</Link>
      </p>
    );
  }

  return (
    <>
      <p className="mt-2 text-sm text-brand-muted">Appointments and payments use Bangladesh time.</p>
      <nav aria-label="Patient dashboard sections" className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-brand-primary">
        <Link href="#appointments" className="underline underline-offset-4">Appointments</Link>
        <Link href="#payments" className="underline underline-offset-4">Payment history</Link>
        <Link href="/specialists" className="underline underline-offset-4">Find specialists</Link>
      </nav>
      <PatientPanels key={user.email} />
    </>
  );
}

export default function PatientDashboardPage() {
  return (
    <section aria-labelledby="patient-dashboard" className="mx-auto max-w-4xl">
      <h1 id="patient-dashboard" className="text-3xl font-extrabold sm:text-4xl">Patient dashboard</h1>
      <Suspense fallback={<p role="status" className="mt-4 text-brand-muted">Loading your dashboard…</p>}>
        <PatientDashboardContent />
      </Suspense>
    </section>
  );
}
