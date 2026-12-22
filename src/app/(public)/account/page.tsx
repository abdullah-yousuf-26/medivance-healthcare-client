import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "../auth-controls";

export const metadata: Metadata = { title: "My Account | MediVance Healthcare" };

type Account = { name: string; email: string; role: string };

async function loadAccount() {
  const cookie = (await headers()).get("cookie");
  if (!cookie) redirect("/login");

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
  const response = await fetch(`${apiUrl}/api/account`, {
    headers: { cookie },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);

  if (response?.status === 401) redirect("/login");
  if (!response?.ok) return null;

  const data = (await response.json()) as { user: Account };
  return data.user;
}

async function AccountDetails() {
  const user = await loadAccount();

  if (!user) {
    return <p role="alert" className="mt-4">Account temporarily unavailable. Refresh to try again.</p>;
  }

  const dashboards: Record<string, { role: string; href: string; label: string } | undefined> = {
    user: { role: "Patient", href: "/my-appointments", label: "My appointments" },
    operator: { role: "Operator", href: "/dashboard/operator", label: "Operator dashboard" },
    admin: { role: "Admin", href: "/dashboard/admin", label: "Admin dashboard" },
  };
  const dashboard = dashboards[user.role];

  return (
    <>
      <dl className="mt-5 grid gap-3">
        <div><dt className="text-sm text-brand-muted">Name</dt><dd>{user.name}</dd></div>
        <div><dt className="text-sm text-brand-muted">Email</dt><dd className="break-all">{user.email}</dd></div>
        <div><dt className="text-sm text-brand-muted">Role</dt><dd>{dashboard?.role ?? user.role}</dd></div>
      </dl>
      {dashboard && (
        <Link
          href={dashboard.href}
          className="mt-5 inline-block rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary"
        >
          {dashboard.label}
        </Link>
      )}
      <SignOutButton />
    </>
  );
}

export default function AccountPage() {
  return (
    <section aria-labelledby="account-heading" className="mx-auto max-w-xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="account-heading" className="text-3xl font-extrabold">My account</h1>
      <Suspense fallback={<p role="status" className="mt-4 text-brand-muted">Loading your account…</p>}>
        <AccountDetails />
      </Suspense>
    </section>
  );
}