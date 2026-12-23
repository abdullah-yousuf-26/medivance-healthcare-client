"use client";

import Link from "next/link";
import { authClient } from "../../../lib/auth-client";
import AppointmentsPanel from "./appointments-panel";

const linkClass = "rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary";

export default function MyAppointmentsPage() {
  const { data, isPending } = authClient.useSession();

  return (
    <section className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-3xl font-extrabold sm:text-4xl">My appointments</h1>
        <div className="flex flex-wrap gap-4">
          <Link href="/specialists" className={linkClass}>Find specialists</Link>
          {data?.user && (
            <Link href="/dashboard/patient#payments" className={linkClass}>Payment history</Link>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm text-brand-muted">Times are shown in Bangladesh time.</p>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your session…</p>
      ) : data?.user ? (
        <AppointmentsPanel key={data.user.id} />
      ) : (
        <p className="mt-5"><Link href="/login" className={linkClass}>Log in</Link> to view your appointments.</p>
      )}
    </section>
  );
}
