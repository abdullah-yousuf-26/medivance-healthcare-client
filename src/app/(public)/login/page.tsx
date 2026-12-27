import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "../auth-controls";
import GoogleSignIn from "./google-sign-in";

export const metadata: Metadata = { title: "Log In | MediVance Healthcare" };

export default function LoginPage() {
  return (
    <section aria-labelledby="login-heading" className="mx-auto max-w-md rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="login-heading" className="text-3xl font-extrabold">Log in</h1>
      <AuthForm mode="login" />
      <div className="mt-6 border-t border-brand-border pt-5">
        <Suspense fallback={<div aria-hidden="true" className="min-h-11" />}>
          <GoogleSignIn />
        </Suspense>
      </div>
      <p className="mt-5 text-sm text-brand-muted">
        New to MediVance?{" "}
        <Link href="/register" className="font-semibold text-brand-primary underline">Create an account</Link>
      </p>
    </section>
  );
}
