"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../../lib/authenticated-api";

type DocumentInfo = { size: number; uploadedAt: string };

const maxSize = 2 * 1024 * 1024;
const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const path = "/api/operator/license";

export default function LicenseUpload({
  isApproved,
  onUploaded,
}: {
  isApproved: boolean;
  onUploaded: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [document, setDocument] = useState<DocumentInfo | null>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    authenticatedRequest<{ document: DocumentInfo | null }>(path)
      .then((result) => {
        if (active) setDocument(result.document);
      })
      .catch((failure: unknown) => {
        if (active) {
          setError(failure instanceof Error ? failure.message : "Could not load the license status.");
        }
      });
    return () => { active = false; };
  }, []);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = input.current?.files?.[0];
    setNotice("");
    setError("");

    if (!file || !file.name.toLowerCase().endsWith(".pdf") || file.size === 0 || file.size > maxSize) {
      setError("Choose a PDF license document up to 2 MB.");
      return;
    }

    setSaving(true);
    try {
      const result = await authenticatedRequest<{ document: DocumentInfo }>(path, {
        method: "PUT",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      });
      setDocument(result.document);
      if (input.current) input.current.value = "";
      setNotice("License PDF uploaded. It is pending review.");
      onUploaded();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not upload the license document.");
    } finally {
      setSaving(false);
    }
  }

  const uploadForm = (
    <form method="post" onSubmit={upload} className="mt-3 flex flex-wrap items-end gap-3">
      <label className="min-w-0 text-sm font-semibold">
        License PDF
        <input
          ref={input}
          name="license"
          type="file"
          accept="application/pdf,.pdf"
          required
          disabled={saving}
          className="mt-1 block w-full text-sm"
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="min-h-10 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60"
      >
        {saving ? "Uploading…" : "Upload for review"}
      </button>
    </form>
  );

  return (
    <section aria-labelledby="license-heading" className="mt-6 rounded-xl border border-brand-border p-4">
      <h2 id="license-heading" className="text-lg font-bold">Medical license document</h2>
      {isApproved && document && (
        <p className="mt-2 text-sm font-semibold text-brand-primary">License verified</p>
      )}
      {document && (
        <p className="mt-2 text-sm text-brand-muted">
          PDF uploaded {dateFormat.format(new Date(document.uploadedAt))}.
        </p>
      )}
      {isApproved && document === undefined ? (
        !error && <p role="status" className="mt-2 text-sm text-brand-muted">Checking your license document…</p>
      ) : isApproved && document ? (
        <details className="mt-3 text-sm">
          <summary className="w-fit cursor-pointer rounded font-semibold text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary">
            Replace license PDF
          </summary>
          <p className="mt-2 text-brand-muted">
            Uploading a replacement sends your profile back to Pending and temporarily removes your directory listing. Choose a PDF up to 2 MB.
          </p>
          {uploadForm}
        </details>
      ) : (
        <>
          <p className="mt-2 text-sm text-brand-muted">
            Upload a PDF of your license, up to 2 MB. An Admin can download it for review.
          </p>
          {uploadForm}
        </>
      )}
      {notice && <p role="status" className="mt-3 text-sm font-semibold text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
    </section>
  );
}
