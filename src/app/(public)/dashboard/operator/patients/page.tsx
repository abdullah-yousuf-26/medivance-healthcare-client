"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Appointment } from "../../../../../lib/appointments";
import { authenticatedRequest } from "../../../../../lib/authenticated-api";
import { authClient } from "../../../../../lib/auth-client";

type QueueAction = "start" | "absent" | "complete" | "share";
type View = "open" | "history";
type Visit = {
  id: string;
  startsAt: string;
  mode: Appointment["mode"];
  symptoms?: string;
  consultationNotes?: string;
  prescription?: string;
};
type QueueItem = Visit & {
  patientName: string;
  status: Appointment["status"];
  attendance?: "Present" | "Absent";
};
type Queue = { appointments: QueueItem[]; page: number; hasMore: boolean };

const queuePath = "/api/operator/queue";
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const primary = "min-h-10 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const secondary = "min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";
const textarea = "mt-2 w-full rounded-lg border border-brand-border p-3 font-normal focus:outline-2 focus:outline-brand-primary";

function VisitDetails({ visit }: { visit: Visit }) {
  return (
    <dl className="mt-3 grid gap-3 text-sm">
      {visit.symptoms && <div>
        <dt className="font-semibold">Symptoms shared by the patient</dt>
        <dd className="mt-1 whitespace-pre-wrap break-words text-brand-muted">{visit.symptoms}</dd>
      </div>}
      {visit.consultationNotes && <div>
        <dt className="font-semibold">Shared consultation notes</dt>
        <dd className="mt-1 whitespace-pre-wrap break-words text-brand-muted">{visit.consultationNotes}</dd>
      </div>}
      {visit.prescription && <div>
        <dt className="font-semibold">Shared prescription</dt>
        <dd className="mt-1 whitespace-pre-wrap break-words text-brand-muted">{visit.prescription}</dd>
      </div>}
    </dl>
  );
}

function PreviousVisits({ id }: { id: string }) {
  const [visits, setVisits] = useState<Visit[] | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (visits) return;

    setLoading(true);
    setError("");
    try {
      const results = await authenticatedRequest<{ visits: Visit[] }>(`${queuePath}/${encodeURIComponent(id)}/history`);
      setVisits(results.visits);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not load previous visits.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button type="button" className={secondary} aria-expanded={open} onClick={() => void toggle()}>
        {open ? "Hide previous visits" : "Show previous visits"}
      </button>
      {open && (
        <div className="mt-3 rounded-xl bg-brand-background p-4">
          <h3 className="font-bold">Recent visits with you</h3>
          {loading && <p role="status" className="mt-2 text-sm">Loading previous visits…</p>}
          {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
          {visits?.length === 0 && <p className="mt-2 text-sm text-brand-muted">There are no previous completed visits.</p>}
          {visits && visits.length > 0 && (
            <ul className="mt-2 divide-y divide-brand-border">
              {visits.map((visit) => (
                <li key={visit.id} className="py-3">
                  <p className="text-sm font-semibold">{dateFormat.format(new Date(visit.startsAt))} · {visit.mode}</p>
                  <VisitDetails visit={visit} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function QueueCard({ item, onChanged }: { item: QueueItem; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function act(action: QueueAction, details: Record<string, FormDataEntryValue | null> = {}) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await authenticatedRequest(`${queuePath}/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ action, ...details }),
      });
      const messages = {
        start: "Consultation started.",
        absent: "Attendance marked absent.",
        complete: "Consultation completed. See this visit in History.",
        share: "Documents shared with the patient.",
      };
      setNotice(messages[action]);
      onChanged();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update the consultation.");
    } finally {
      setBusy(false);
    }
  }

  function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void act("share", {
      consultationNotes: form.get("consultationNotes"),
      prescription: form.get("prescription"),
    });
  }

  return (
    <li className="rounded-2xl border border-brand-border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="break-words text-lg font-bold">{item.patientName}</h2>
          <p className="mt-1 text-sm text-brand-muted">
            <time dateTime={item.startsAt}>{dateFormat.format(new Date(item.startsAt))}</time> · {item.mode}
          </p>
          {item.attendance && <p className="mt-1 text-sm text-brand-muted">Attendance {item.attendance}</p>}
        </div>
        <span className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold">{item.status}</span>
      </div>

      <VisitDetails visit={item} />
      {(item.status === "Confirmed" || item.status === "In progress" || item.status === "Completed") && (
        <PreviousVisits id={item.id} />
      )}

      {item.status === "Confirmed" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={primary} disabled={busy} onClick={() => void act("start")}>
            Start consultation
          </button>
          <button type="button" className={secondary} disabled={busy || item.attendance === "Absent"} onClick={() => void act("absent")}>
            Mark absent
          </button>
        </div>
      )}

      {item.status === "In progress" && (
        <div className="mt-4 grid gap-3 border-t border-brand-border pt-4">
          <form method="post" onSubmit={share}>
            <fieldset disabled={busy} className="grid gap-3">
              <legend className="mb-3 font-bold">Share consultation documents</legend>
              <label className="text-sm font-semibold">
                Consultation notes
                <textarea className={textarea} name="consultationNotes" rows={4} maxLength={6000} defaultValue={item.consultationNotes || ""} />
              </label>
              <label className="text-sm font-semibold">
                Prescription
                <textarea className={textarea} name="prescription" rows={4} maxLength={3000} defaultValue={item.prescription || ""} />
              </label>
              <button type="submit" className={`justify-self-start ${primary}`}>Share with patient</button>
            </fieldset>
          </form>
          <button type="button" className={`justify-self-start ${secondary}`} disabled={busy} onClick={() => void act("complete")}>
            Complete consultation
          </button>
        </div>
      )}
      {notice && <p role="status" className="mt-3 text-sm font-semibold text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
    </li>
  );
}

function PatientQueue() {
  const [view, setView] = useState<View>("open");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [queue, setQueue] = useState<Queue | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    authenticatedRequest<Queue>(`${queuePath}?view=${view}&page=${page}`)
      .then((result) => {
        if (active) {
          setQueue(result);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load your patient queue.");
      });

    return () => { active = false; };
  }, [view, page, refresh]);

  function changeView(next: View, nextPage = 1) {
    if (view === next && page === nextPage) return;
    setQueue(null);
    setError("");
    setView(next);
    setPage(nextPage);
  }

  const reload = () => setRefresh((count) => count + 1);

  return (
    <>
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Queue view">
        <button type="button" className={view === "open" ? primary : secondary} aria-pressed={view === "open"} onClick={() => changeView("open")}>
          Open appointments
        </button>
        <button type="button" className={view === "history" ? primary : secondary} aria-pressed={view === "history"} onClick={() => changeView("history")}>
          History
        </button>
        <button type="button" className={secondary} onClick={reload}>Refresh</button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-4 text-sm">{error}</p>}
      {!queue && !error && <p role="status" className="mt-4 text-brand-muted">Loading your appointments…</p>}
      {queue?.appointments.length === 0 && <p className="mt-4 text-brand-muted">No appointments in this view.</p>}
      {queue && queue.appointments.length > 0 && (
        <ul className="mt-5 grid gap-4">
          {queue.appointments.map((item) => <QueueCard key={item.id} item={item} onChanged={reload} />)}
        </ul>
      )}
      {queue && (queue.page > 1 || queue.hasMore) && (
        <nav aria-label="Patient queue pages" className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={secondary} disabled={queue.page === 1} onClick={() => changeView(view, queue.page - 1)}>
            Previous
          </button>
          <span className="text-sm text-brand-muted">Page {queue.page}</span>
          <button type="button" className={secondary} disabled={!queue.hasMore} onClick={() => changeView(view, queue.page + 1)}>
            Next
          </button>
        </nav>
      )}
    </>
  );
}

export default function OperatorPatientsPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="patients-heading" className="mx-auto max-w-4xl">
      <Link href="/dashboard/operator" className="text-sm font-semibold text-brand-primary underline">Operator dashboard</Link>
      <h1 id="patients-heading" className="mt-3 text-3xl font-extrabold">My patients</h1>
      <p className="mt-2 text-sm text-brand-muted">All times are in Bangladesh time.</p>
      {isPending ? (
        <p role="status" className="mt-4 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-4">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <PatientQueue key={data.user.id} />
      ) : (
        <p className="mt-4">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Operator account.
        </p>
      )}
    </section>
  );
}
