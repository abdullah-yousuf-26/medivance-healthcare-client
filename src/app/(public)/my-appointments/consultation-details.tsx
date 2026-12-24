"use client";

import { useState, type FormEvent } from "react";
import type { Appointment } from "../../../lib/appointments";
import { authenticatedRequest } from "../../../lib/authenticated-api";
import { downloadPdf } from "../../../lib/download-pdf";

const buttonClass = "min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";

export default function ConsultationDetails({ appointment }: { appointment: Appointment }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const path = `/api/patient/consultations/${encodeURIComponent(appointment.id)}`;
  const canEdit = appointment.status === "Pending" || appointment.status === "Confirmed";
  const canRate = appointment.status === "Completed";

  async function saveSymptoms(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    setError("");

    try {
      await authenticatedRequest(`${path}/symptoms`, {
        method: "PUT",
        body: JSON.stringify({ symptoms: form.get("symptoms") }),
      });
      setNotice("Symptom notes saved.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save your symptom notes.");
    } finally {
      setBusy(false);
    }
  }

  async function saveRating(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    setError("");

    try {
      await authenticatedRequest(`${path}/rating`, {
        method: "PUT",
        body: JSON.stringify({ rating: Number(form.get("rating")) }),
      });
      setNotice("Rating saved.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save your rating.");
    } finally {
      setBusy(false);
    }
  }

  async function download(kind: "notes" | "prescription") {
    setBusy(true);
    setError("");
    try {
      await downloadPdf(`${path}/${kind}`, `MediVance-${kind}-${appointment.id}.pdf`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not download the document.");
    } finally {
      setBusy(false);
    }
  }

  if (!canEdit && !canRate && !appointment.notesAvailable && !appointment.prescriptionAvailable) return null;

  return (
    <div className="mt-4 border-t border-brand-border pt-4">
      {canEdit && (
        <details>
          <summary className="cursor-pointer text-sm font-semibold text-brand-primary">Symptom notes</summary>
          <form method="post" onSubmit={saveSymptoms} className="mt-3 grid gap-3">
            <label className="text-sm">
              Describe what you’d like the specialist to know.
              <textarea
                name="symptoms"
                maxLength={2000}
                rows={3}
                defaultValue={appointment.symptoms || ""}
                className="mt-2 w-full rounded-lg border border-brand-border p-3 focus:outline-2 focus:outline-brand-primary"
              />
            </label>
            <p className="text-sm text-brand-muted">Your specialist can read these notes once the appointment is confirmed.</p>
            <button type="submit" className={`justify-self-start ${buttonClass}`} disabled={busy}>
              Save symptom notes
            </button>
          </form>
        </details>
      )}
      {(appointment.notesAvailable || appointment.prescriptionAvailable) && (
        <div className="flex flex-wrap gap-2">
          {appointment.notesAvailable && (
            <button type="button" className={buttonClass} disabled={busy} onClick={() => void download("notes")}>
              Download consultation notes
            </button>
          )}
          {appointment.prescriptionAvailable && (
            <button type="button" className={buttonClass} disabled={busy} onClick={() => void download("prescription")}>
              Download prescription
            </button>
          )}
        </div>
      )}
      {canRate && (
        <form method="post" onSubmit={saveRating} className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-sm font-semibold">
            Rate this consultation
            <select name="rating" required defaultValue={appointment.rating ?? ""} className="mt-1.5 block rounded-lg border border-brand-border bg-white px-3 py-2 font-normal focus:outline-2 focus:outline-brand-primary">
              <option value="" disabled>Choose a rating</option>
              {[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score} out of 5</option>)}
            </select>
          </label>
          <button type="submit" className={buttonClass} disabled={busy}>Save rating</button>
        </form>
      )}
      {notice && <p role="status" className="mt-3 text-sm text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
    </div>
  );
}
