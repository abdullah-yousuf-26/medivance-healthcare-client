"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { appointmentRequest, type Appointment } from "../../../lib/appointments";
import { authenticatedRequest } from "../../../lib/authenticated-api";
import ConsultationDetails from "./consultation-details";

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const feeFormat = new Intl.NumberFormat("en-BD");
const primary = "min-h-10 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const secondary = "min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";

const returnNotices = new Map([
  ["success", "Checkout returned. Your verified appointment status appears below."],
  ["fail", "The checkout ended without a verified payment. You can retry from the appointment below."],
  ["cancel", "Sandbox checkout was cancelled. You can retry or cancel the appointment below."],
  ["pending", "Check the payment status below to see whether your payment was received."],
  ["review", "The payment is on hold for verification. Use Check payment status for updates."],
]);

function PaymentReturnNotice() {
  const params = useSearchParams();
  const message = returnNotices.get(params.get("payment") ?? "");
  if (!message) return null;

  return <p role="status" className="mt-4 rounded-xl bg-brand-accent p-4 text-sm">{message}</p>;
}

type Action = "checkout" | "check" | "cancel";

export default function AppointmentsPanel({ onUpdated }: { onUpdated?: () => void }) {
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [busy, setBusy] = useState<{ id: string; action: Action } | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let active = true;

    appointmentRequest<{ appointments: Appointment[] }>()
      .then((data) => {
        if (active) {
          setAppointments(data.appointments);
          setNow(Date.now());
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load appointments.");
      });

    return () => { active = false; };
  }, []);

  async function act(id: string, action: Action) {
    setBusy({ id, action });
    setError("");
    setNotice("");

    try {
      const appointmentId = encodeURIComponent(id);
      if (action === "cancel") {
        await appointmentRequest(`/${appointmentId}/cancel`, { method: "PATCH" });
        setNotice("Appointment cancelled.");
      } else {
        const result = await authenticatedRequest<{ checkoutUrl?: string; message?: string }>(
          `/api/payments/${appointmentId}/${action}`,
          { method: "POST" },
        );
        if (result.checkoutUrl) {
          window.location.assign(result.checkoutUrl);
          return;
        }
        if (result.message) setNotice(result.message);
      }

      const data = await appointmentRequest<{ appointments: Appointment[] }>();
      setAppointments(data.appointments);
      onUpdated?.();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update the appointment.");
    } finally {
      setBusy(null);
    }
  }

  const upcoming: Appointment[] = [];
  const history: Appointment[] = [];

  for (const appointment of appointments ?? []) {
    const active = appointment.status === "In progress" ||
      ((appointment.status === "Pending" || appointment.status === "Confirmed") && Date.parse(appointment.endsAt) > now);
    (active ? upcoming : history).push(appointment);
  }

  const byStartTime = (first: Appointment, second: Appointment) =>
    Date.parse(first.startsAt) - Date.parse(second.startsAt);
  const groups = [
    { title: "Upcoming appointments", items: upcoming.sort(byStartTime) },
    { title: "Appointment history", items: history.sort((first, second) => byStartTime(second, first)) },
  ];

  return (
    <div className="mt-5">
      <Suspense fallback={null}><PaymentReturnNotice /></Suspense>
      {notice && <p role="status" className="mb-4 rounded-xl bg-brand-accent p-4 text-sm">{notice}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl bg-brand-accent p-4 text-sm">{error}</p>}
      {!appointments && !error && <p role="status" className="text-brand-muted">Loading appointments…</p>}
      {appointments?.length === 0 && <p className="text-brand-muted">You have no appointments yet.</p>}

      {groups.filter((group) => group.items.length > 0).map((group) => (
        <div key={group.title} className="mt-5">
          <h2 className="text-xl font-bold">{group.title}</h2>
          <ul className="mt-3 grid gap-4">
            {group.items.map((appointment) => {
              const checkingOut = appointment.paymentStatus === "In progress";
              const underReview = appointment.paymentStatus === "Review";
              const opening = busy?.id === appointment.id && busy.action === "checkout";

              return (
                <li key={appointment.id} className="rounded-2xl border border-brand-border bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{appointment.specialistName}</h3>
                      <p className="mt-1 text-sm text-brand-muted">
                        <time dateTime={appointment.startsAt}>
                          {dateFormat.format(new Date(appointment.startsAt))}
                        </time>
                        {" · "}{appointment.mode}
                      </p>
                      <p className="mt-2 font-semibold text-brand-primary">৳{feeFormat.format(appointment.fee)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 text-sm font-semibold">
                      <span className="rounded-full bg-brand-accent px-3 py-1">{appointment.status}</span>
                      {appointment.paymentStatus === "Paid" && (
                        <span className="rounded-full border border-brand-border px-3 py-1 text-brand-primary">Paid</span>
                      )}
                    </div>
                  </div>

                  {appointment.status === "Pending" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {!underReview && (
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => void act(appointment.id, "checkout")}
                          className={primary}
                        >
                          {opening ? "Please wait…" : appointment.fee === 0 ? "Confirm free booking" :
                            checkingOut ? "Resume sandbox checkout" : "Pay in sandbox"}
                        </button>
                      )}
                      {checkingOut || underReview ? (
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => void act(appointment.id, "check")}
                          className={secondary}
                        >
                          Check payment status
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => void act(appointment.id, "cancel")}
                          className={secondary}
                        >
                          Cancel appointment
                        </button>
                      )}
                    </div>
                  )}
                  <ConsultationDetails appointment={appointment} />
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
