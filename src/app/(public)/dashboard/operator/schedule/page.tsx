"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";

type Slot = {
  id: string;
  startsAt: string;
  endsAt: string;
  mode: "Online" | "In person";
  fee: number;
  status: "available" | "reserved" | "booked";
  clinic?: string;
};

type Schedule = { canManage: boolean; slots: Slot[] };

const slotsPath = "/api/operator/slots";
const dayFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const feeFormat = new Intl.NumberFormat("en-BD");
const statusNames = { available: "Available", reserved: "Reserved", booked: "Booked" };
const inputClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal focus:outline-2 focus:outline-brand-primary";
const primary = "min-h-10 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const secondary = "min-h-10 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";

function dhakaDate(value: Date) {
  const parts = dayFormat.formatToParts(value);
  return ["year", "month", "day"].map((type) => parts.find((part) => part.type === type)?.value).join("-");
}

function ScheduleManager() {
  const [date, setDate] = useState(() => dhakaDate(new Date()));
  const [now, setNow] = useState(() => Date.now());
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<Slot | "new" | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!date) return;

    let active = true;
    authenticatedRequest<Schedule>(`${slotsPath}?date=${encodeURIComponent(date)}`)
      .then((result) => {
        if (active) {
          setSchedule(result);
          setNow(Date.now());
        }
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      });

    return () => { active = false; };
  }, [date, refresh]);

  function changeDate(nextDate: string) {
    setDate(nextDate);
    setSchedule(null);
    setEditor(null);
    setNotice("");
    setError("");
  }

  async function changeSlot(path: string, init: RequestInit, message: string, nextDate = date) {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await authenticatedRequest<{ id: string }>(path, init);
      setEditor(null);
      setDate(nextDate);
      setSchedule(null);
      setRefresh((count) => count + 1);
      setNotice(message);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not change the slot.");
    } finally {
      setSaving(false);
    }
  }

  function saveSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const nextDate = String(form.get("date") ?? "");
    const slot = editor === "new" ? null : editor;

    void changeSlot(slot ? `${slotsPath}/${encodeURIComponent(slot.id)}` : slotsPath, {
      method: slot ? "PATCH" : "POST",
      body: JSON.stringify({
        date: nextDate,
        startTime: form.get("startTime"),
        endTime: form.get("endTime"),
        fee: Number(form.get("fee")),
        mode: form.get("mode"),
      }),
    }, slot ? "Slot updated." : "Slot added.", nextDate);
  }

  const editingSlot = editor === "new" ? null : editor;
  const today = dhakaDate(new Date(now));

  return (
    <>
      <p className="mt-2 text-sm text-brand-muted">All times are in Bangladesh time.</p>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">
          Schedule date
          <input type="date" value={date} onChange={(event) => changeDate(event.target.value)} disabled={saving} className={inputClass} />
        </label>
        {schedule?.canManage && date >= today && (
          <button type="button" className={primary} disabled={saving} onClick={() => {
            setEditor("new");
            setError("");
          }}>
            Add slot
          </button>
        )}
      </div>

      {!date && <p className="mt-4 text-sm text-brand-muted">Choose a date to view your schedule.</p>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm font-semibold text-brand-primary">{notice}</p>}
      {date && !schedule && !error && <p className="mt-4 text-sm text-brand-muted">Loading schedule…</p>}
      {schedule && !schedule.canManage && (
        <p className="mt-4 text-sm text-brand-muted">Once an Admin approves your profile, you can manage your slots here.</p>
      )}

      {editor && schedule?.canManage && (
        <form
          key={editingSlot?.id ?? "new"}
          method="post"
          onSubmit={saveSlot}
          className="mt-5 rounded-2xl border border-brand-border p-4 sm:p-5"
        >
          <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-lg font-bold">{editingSlot ? "Edit slot" : "New slot"}</legend>
            <label className="text-sm font-semibold">
              Slot date
              <input type="date" name="date" required min={today} defaultValue={date} className={inputClass} />
            </label>
            <label className="text-sm font-semibold">
              Consultation mode
              <select name="mode" defaultValue={editingSlot?.mode ?? "Online"} className={inputClass}>
                <option value="Online">Online</option>
                <option value="In person">In person</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Start time
              <input type="time" name="startTime" required defaultValue={editingSlot ? timeFormat.format(new Date(editingSlot.startsAt)) : ""} className={inputClass} />
            </label>
            <label className="text-sm font-semibold">
              End time
              <input type="time" name="endTime" required defaultValue={editingSlot ? timeFormat.format(new Date(editingSlot.endsAt)) : ""} className={inputClass} />
            </label>
            <label className="text-sm font-semibold">
              Consultation fee (BDT)
              <input type="number" name="fee" required min={0} max={9_999_999} step={1} defaultValue={editingSlot?.fee} className={inputClass} />
            </label>
            <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
              <button type="submit" className={primary}>{saving ? "Saving…" : "Save slot"}</button>
              <button type="button" className={secondary} onClick={() => {
                setEditor(null);
                setError("");
              }}>
                Cancel edit
              </button>
            </div>
          </fieldset>
        </form>
      )}

      {schedule?.slots.length === 0 && <p className="mt-5 text-sm text-brand-muted">There are no slots on this date.</p>}
      {schedule && schedule.slots.length > 0 && (
        <ul aria-label="Consultation slots" className="mt-5 grid gap-3">
          {schedule.slots.map((slot) => {
            const start = new Date(slot.startsAt);
            const endedAvailability = start.getTime() <= now;
            const canEdit = schedule.canManage && slot.status === "available" && !endedAvailability;

            return (
              <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border p-4">
                <div>
                  <p className="font-semibold">
                    <time dateTime={slot.startsAt}>{timeFormat.format(start)}</time>
                    {" – "}
                    <time dateTime={slot.endsAt}>{timeFormat.format(new Date(slot.endsAt))}</time>
                  </p>
                  <p className="mt-1 text-sm text-brand-muted">{slot.mode} · ৳{feeFormat.format(slot.fee)}</p>
                  <p className="mt-1 text-sm font-semibold text-brand-primary">
                    {slot.status === "available" && endedAvailability ? "Past" : statusNames[slot.status]}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex gap-2">
                    <button type="button" className={secondary} disabled={saving} onClick={() => {
                      setEditor(slot);
                      setError("");
                    }}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className={secondary}
                      disabled={saving}
                      onClick={() => void changeSlot(`${slotsPath}/${encodeURIComponent(slot.id)}`, { method: "DELETE" }, "Slot removed.")}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function OperatorSchedulePage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="schedule-heading" className="mx-auto w-full max-w-3xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <Link href="/dashboard/operator" className="text-sm font-semibold text-brand-primary underline">
        Operator dashboard
      </Link>
      <h1 id="schedule-heading" className="mt-3 text-3xl font-extrabold">Manage schedule</h1>
      {isPending ? (
        <p role="status" className="mt-4 text-sm text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <ScheduleManager key={data.user.id} />
      ) : (
        <p className="mt-4">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Operator account.
        </p>
      )}
    </section>
  );
}
