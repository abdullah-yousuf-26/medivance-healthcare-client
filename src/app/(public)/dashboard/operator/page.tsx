"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../../lib/authenticated-api";
import { authClient } from "../../../../lib/auth-client";
import LicenseUpload from "./license-upload";

type OperatorProfile = {
  name: string;
  department: string;
  city: string;
  clinic: string;
  licenseNumber: string;
  fee: number;
  modes: ("Online" | "In person")[];
  verificationStatus: "Pending" | "Approved" | "Rejected";
};

const profilePath = "/api/operator/profile";
const inputClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal text-brand-ink focus:outline-2 focus:outline-brand-primary";

function OperatorProfileForm({ defaultName }: { defaultName: string }) {
  const [profile, setProfile] = useState<OperatorProfile | null | undefined>(undefined);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    authenticatedRequest<{ profile: OperatorProfile | null }>(profilePath)
      .then(({ profile }) => {
        if (active) setProfile(profile);
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      });

    return () => { active = false; };
  }, []);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSaved(false);

    const modes = form.getAll("modes");
    if (modes.length === 0) {
      setError("Choose at least one consultation mode.");
      return;
    }

    setSaving(true);

    try {
      const { profile } = await authenticatedRequest<{ profile: OperatorProfile }>(profilePath, {
        method: "PUT",
        body: JSON.stringify({
          name: form.get("name"),
          department: form.get("department"),
          city: form.get("city"),
          clinic: form.get("clinic"),
          licenseNumber: form.get("licenseNumber"),
          fee: Number(form.get("fee")),
          modes,
        }),
      });
      setProfile(profile);
      setSaved(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (profile === undefined) {
    return error
      ? <p role="alert" className="mt-5">{error}</p>
      : <p role="status" className="mt-5 text-brand-muted">Loading your profile…</p>;
  }

  return (
    <>
      <p className="mt-2 text-brand-muted">Submit your specialist details for verification.</p>
      {profile && (
        <p className="mt-4 text-sm">
          Verification status <strong className="rounded-full bg-brand-accent px-3 py-1 text-brand-primary">{profile.verificationStatus}</strong>
        </p>
      )}

      <Link
        href="/dashboard/operator/patients"
        className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        My patients
      </Link>
      <Link
        href="/dashboard/operator/earnings"
        className="ml-2 mt-4 inline-flex min-h-10 items-center rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary"
      >
        Earnings
      </Link>
      {profile?.verificationStatus === "Approved" && (
        <div className="mt-4">
          <Link
            href="/dashboard/operator/schedule"
            className="inline-flex min-h-10 items-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            Manage schedule
          </Link>
          <p className="mt-3 text-sm text-brand-muted">
            Your profile is in the specialist directory. Saving sends it back for review and temporarily removes the listing.
          </p>
        </div>
      )}
      {profile?.verificationStatus === "Rejected" && (
        <p className="mt-3 text-sm text-brand-muted">Update your details and save to submit the profile again.</p>
      )}

      {profile && (
      <LicenseUpload
        key={profile.licenseNumber}
        isApproved={profile.verificationStatus === "Approved"}
        onUploaded={() => {
          setSaved(false);
          setProfile((current) =>
            current ? { ...current, verificationStatus: "Pending" } : current
          );
        }}
      />
      )}
      <form method="post" onSubmit={saveProfile} onChange={() => setSaved(false)} className="mt-6">
        <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 text-xl font-bold">Specialist profile</legend>
          <label className="text-sm font-semibold">
            Professional name
            <input name="name" required maxLength={100} defaultValue={profile?.name ?? defaultName} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">
            Department
            <input name="department" required maxLength={60} defaultValue={profile?.department} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">
            City
            <input name="city" required maxLength={80} defaultValue={profile?.city} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">
            Clinic or practice
            <input name="clinic" required maxLength={120} defaultValue={profile?.clinic} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">
            Medical license number
            <input name="licenseNumber" required maxLength={80} defaultValue={profile?.licenseNumber} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">
            Consultation fee (BDT)
            <input type="number" name="fee" required min={0} step={1} defaultValue={profile?.fee} className={inputClass} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold">Consultation modes</legend>
            <div className="flex flex-wrap gap-5">
              {(["Online", "In person"] as const).map((mode) => (
                <label key={mode} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="modes" value={mode} defaultChecked={profile?.modes.includes(mode)} className="size-4 accent-brand-primary" />
                  {mode}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p role="alert" className="rounded-lg bg-brand-accent p-3 text-sm sm:col-span-2">{error}</p>}
          {saved && <p role="status" className="text-sm font-semibold text-brand-primary sm:col-span-2">Profile saved.</p>}
          <button
            type="submit"
            className="min-h-10 justify-self-start rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save profile"}
          </button>
        </fieldset>
      </form>
    </>
  );
}

export default function OperatorDashboardPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="operator-heading" className="mx-auto w-full max-w-2xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="operator-heading" className="text-3xl font-extrabold">Operator dashboard</h1>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-5">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <OperatorProfileForm key={data.user.id} defaultName={data.user.name} />
      ) : (
        <p className="mt-5">
          <Link href="/login" className="font-semibold text-brand-primary underline">Log in</Link> with an Operator account.
        </p>
      )}
    </section>
  );
}
