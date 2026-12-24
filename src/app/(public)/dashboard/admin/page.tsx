"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authenticatedRequest } from "../../../../lib/authenticated-api";
import { authClient } from "../../../../lib/auth-client";

type ReviewProfile = {
  id: string;
  revision: number;
  name: string;
  department: string;
  city: string;
  clinic: string;
  licenseNumber: string;
  fee: number;
  modes: string[];
};

const queuePath = "/api/admin/operators";
const primary = "min-h-10 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const secondary = "min-h-10 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const taka = new Intl.NumberFormat("en-BD");

function VerificationQueue() {
  const [profiles, setProfiles] = useState<ReviewProfile[] | null>(null);
  const [requestNumber, setRequestNumber] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    authenticatedRequest<{ profiles: ReviewProfile[] }>(queuePath)
      .then(({ profiles }) => {
        if (active) setProfiles(profiles);
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      });

    return () => { active = false; };
  }, [requestNumber]);

  function reloadQueue() {
    setError("");
    setProfiles(null);
    setRequestNumber((number) => number + 1);
  }

  async function review(profile: ReviewProfile, status: "Approved" | "Rejected") {
    setSaving(true);
    setNotice("");
    setError("");

    try {
      await authenticatedRequest<{ status: string }>(`${queuePath}/${encodeURIComponent(profile.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status, revision: profile.revision }),
      });
      setNotice(status === "Approved" ? "Profile approved and published." : "Profile rejected.");
      reloadQueue();
    } catch (error) {
      setError(error instanceof Error ? error.message : "The review could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="verification-heading" className="mt-6">
      <h2 id="verification-heading" className="text-xl font-bold">Specialist verification</h2>
      {profiles !== null && (
        <Link href="/dashboard/admin/analytics" className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary">
          Analytics and transactions
        </Link>
      )}
      {notice && <p role="status" className="mt-3 font-semibold text-brand-primary">{notice}</p>}
      {error && <p role="alert" className="mt-3 rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      {profiles === null && !error && <p role="status" className="mt-3 text-brand-muted">Loading review queue…</p>}
      {profiles?.length === 0 && <p className="mt-3 text-brand-muted">No profiles are waiting for review.</p>}
      {(profiles !== null || error) && (
        <button type="button" onClick={reloadQueue} disabled={saving} className={`mt-3 ${secondary}`}>
          Refresh queue
        </button>
      )}

      {profiles && profiles.length > 0 && (
        <ul className="mt-5 grid gap-4 lg:grid-cols-2">
          {profiles.map((profile) => (
            <li key={profile.id} className="min-w-0 rounded-2xl border border-brand-border p-5">
              <article aria-label={profile.name} className="grid h-full gap-4">
                <header>
                  <h3 className="break-words text-lg font-bold">{profile.name}</h3>
                  <p className="break-words text-sm text-brand-muted">{profile.department} · {profile.city}</p>
                </header>
                <dl className="grid gap-3 text-sm">
                  <div><dt className="font-semibold">Clinic</dt><dd className="break-words">{profile.clinic}</dd></div>
                  <div><dt className="font-semibold">Medical license number</dt><dd className="break-words">{profile.licenseNumber}</dd></div>
                  <div><dt className="font-semibold">Fee and modes</dt><dd>৳{taka.format(profile.fee)} · {profile.modes.join(", ")}</dd></div>
                </dl>
                <div className="flex flex-wrap items-end gap-2">
                  <button type="button" disabled={saving} onClick={() => void review(profile, "Approved")} className={primary}>
                    Approve
                  </button>
                  <button type="button" disabled={saving} onClick={() => void review(profile, "Rejected")} className={secondary}>
                    Reject
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="admin-heading" className="mx-auto w-full max-w-4xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="admin-heading" className="text-3xl font-extrabold">Admin dashboard</h1>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-5">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <VerificationQueue key={data.user.id} />
      ) : (
        <p className="mt-5">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with your Admin account.
        </p>
      )}
    </section>
  );
}
