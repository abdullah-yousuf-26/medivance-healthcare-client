import Link from "next/link";

export default function SpecialistNotFound() {
  return (
    <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-extrabold">Specialist profile not found</h1>
      <p className="mt-2 text-brand-muted">Browse the directory to find an available specialist profile.</p>
      <Link
        href="/specialists"
        className="mt-5 inline-block rounded-sm text-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
      >
        View specialist directory
      </Link>
    </div>
  );
}
