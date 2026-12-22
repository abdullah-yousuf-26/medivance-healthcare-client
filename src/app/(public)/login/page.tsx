import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../auth-controls";

export const metadata: Metadata = { title: "Log In | MediVance Healthcare" };

export default function LoginPage() {
  return (
    <section aria-labelledby="login-heading" className="mx-auto max-w-md rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="login-heading" className="text-3xl font-extrabold">Log in</h1>
      <AuthForm mode="login" />
      <p className="mt-5 text-sm text-brand-muted">
        New to MediVance?{" "}
        <Link href="/register" className="font-semibold text-brand-primary underline">Create an account</Link>
      </p>
    </section>
  );
}
