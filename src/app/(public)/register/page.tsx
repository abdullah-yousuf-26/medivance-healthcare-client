import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../auth-controls";

export const metadata: Metadata = { title: "Register | MediVance Healthcare" };

export default function RegisterPage() {
  return (
    <section aria-labelledby="register-heading" className="mx-auto max-w-md rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="register-heading" className="text-3xl font-extrabold">Create a patient account</h1>
      <AuthForm mode="register" />
      <p className="mt-5 text-sm text-brand-muted">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link>
      </p>
    </section>
  );
}
