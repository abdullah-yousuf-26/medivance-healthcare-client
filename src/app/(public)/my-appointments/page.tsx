"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { appointmentRequest, type Appointment } from "../../../lib/appointments";
import { authClient } from "../../../lib/auth-client";

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const feeFormat = new Intl.NumberFormat("en-BD");
const linkClass = "rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary";

function PatientAppointments() {
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    appointmentRequest<{ appointments: Appointment[] }>()
      .then((data) => {
        if (active) setAppointments(data.appointments);
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load appointments.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function cancel(id: string) {
    setCancelId(id);
    setError("");

    try {
      await appointmentRequest(`/${encodeURIComponent(id)}/cancel`, { method: "PATCH" });
      setAppointments((current) =>
        current?.map((item) => item.id === id ? { ...item, status: "Cancelled" } : item) ?? null,
      );
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not cancel the appointment.");
    } finally {
      setCancelId(null);
    }
  }

  const hasAppointments = Boolean(appointments?.length);

  return (
    <div className="mt-5">
      {error && <p role="alert" className="mb-4 rounded-xl bg-brand-accent p-4">{error}</p>}
      {!appointments && !error && <p role="status" className="text-brand-muted">Loading appointments…</p>}
      {appointments && !hasAppointments && <p className="text-brand-muted">You have no appointments yet.</p>}

      {hasAppointments && (
        <ul className="grid gap-4">
          {appointments?.map((appointment) => (
            <li key={appointment.id} className="rounded-2xl border border-brand-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{appointment.specialistName}</h2>
                  <p className="mt-1 text-sm text-brand-muted">
                    <time dateTime={appointment.startsAt}>
                      {dateFormat.format(new Date(appointment.startsAt))}
                    </time>
                    {" · "}{appointment.mode}
                  </p>
                  <p className="mt-2 font-semibold text-brand-primary">৳{feeFormat.format(appointment.fee)}</p>
                </div>
                <span className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold">
                  {appointment.status}
                </span>
              </div>

              {appointment.status === "Pending" && (
                <button
                  type="button"
                  disabled={cancelId !== null}
                  onClick={() => cancel(appointment.id)}
                  className="mt-4 min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60"
                >
                  {cancelId === appointment.id ? "Cancelling…" : "Cancel appointment"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MyAppointmentsPage() {
  const { data, isPending } = authClient.useSession();

  return (
    <section className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold sm:text-4xl">My appointments</h1>
        <Link href="/specialists" className={linkClass}>Find specialists</Link>
      </div>
      <p className="mt-2 text-sm text-brand-muted">Times are shown in Bangladesh time.</p>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your session…</p>
      ) : data?.user ? (
        <PatientAppointments key={data.user.id} />
      ) : (
        <p className="mt-5"><Link href="/login" className={linkClass}>Log in</Link> to view your appointments.</p>
      )}
    </section>
  );
}
