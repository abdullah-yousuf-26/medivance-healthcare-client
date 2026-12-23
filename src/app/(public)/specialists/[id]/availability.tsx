import { Suspense } from "react";
import RequestAppointment from "./request-appointment";

type AvailableSlot = {
  id: string;
  startsAt: string;
  endsAt: string;
  mode: "Online" | "In person";
  fee: number;
  isDemo?: boolean;
  clinic?: string;
};

const timeZone = "Asia/Dhaka";
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone,
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const feeFormat = new Intl.NumberFormat("en-BD");

async function loadSlots(specialistId: string): Promise<AvailableSlot[] | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const url = `${base.replace(/\/+$/, "")}/api/specialists/${encodeURIComponent(specialistId)}/slots`;
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { slots: AvailableSlot[] };
    return data.slots;
  } catch {
    return null;
  }
}

async function SlotList({ specialistId }: { specialistId: string }) {
  const slots = await loadSlots(specialistId);

  if (!slots) {
    return <p role="alert" className="mt-4 text-sm text-brand-muted">Appointment availability is temporarily unavailable.</p>;
  }

  if (!slots.length) {
    return <p className="mt-4 text-sm text-brand-muted">There are no upcoming appointment slots for this specialist.</p>;
  }

  return (
    <>
      {slots.some((slot) => slot.isDemo) && (
        <p className="mt-2 text-sm text-brand-muted">Sample slots are for testing.</p>
      )}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {slots.map((slot) => {
          const start = new Date(slot.startsAt);
          const end = new Date(slot.endsAt);

          return (
            <li key={slot.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-brand-border bg-brand-background p-4">
              <div>
                <time dateTime={slot.startsAt} className="font-semibold text-brand-ink">
                  {dateFormat.format(start)}
                </time>
                <p className="mt-1 text-sm text-brand-muted">{timeFormat.formatRange(start, end)}</p>
              </div>
              <div className="text-sm sm:text-right">
                <p className="font-semibold text-brand-ink">{slot.mode}</p>
                {slot.mode === "In person" && slot.clinic && (
                  <p className="mt-1 break-words text-brand-muted">{slot.clinic}</p>
                )}
                <p className="mt-1 font-bold text-brand-primary">৳{feeFormat.format(slot.fee)}</p>
                <RequestAppointment slotId={slot.id} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function AppointmentAvailability({ specialistId }: { specialistId: string }) {
  return (
    <section
      id="availability"
      tabIndex={-1}
      aria-labelledby="availability-heading"
      className="mt-6 scroll-mt-24 rounded-3xl border border-brand-border bg-white p-6"
    >
      <h2 id="availability-heading" className="text-xl font-bold">Upcoming availability</h2>
      <p className="mt-2 text-sm text-brand-muted">Times are shown in Bangladesh time.</p>
      <Suspense fallback={<p role="status" className="mt-4 text-sm text-brand-muted">Loading appointment times…</p>}>
        <SlotList specialistId={specialistId} />
      </Suspense>
    </section>
  );
}
