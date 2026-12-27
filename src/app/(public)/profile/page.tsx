"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../lib/authenticated-api";
import { authClient } from "../../../lib/auth-client";

type Profile = {
  name: string;
  email: string;
  phone: string;
  bio: string;
  image: string | null;
};

const endpoint = "/api/profile";
const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const imageLimit = 2 * 1024 * 1024;
const inputClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal text-brand-ink focus:outline-2 focus:outline-brand-primary disabled:opacity-60";
const buttonClass = "min-h-11 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const linkClass = "rounded-sm font-semibold text-brand-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-brand-primary";

function ProfileForm() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState<"details" | "photo" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    authenticatedRequest<{ profile: Profile }>(endpoint)
      .then(({ profile }) => {
        if (active) setProfile(profile);
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load your profile.");
      });
    return () => { active = false; };
  }, []);

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || busy) return;

    setError("");
    setNotice("");
    setBusy("details");

    try {
      const { profile: saved } = await authenticatedRequest<{ profile: Profile }>(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ name: profile.name, phone: profile.phone, bio: profile.bio }),
      });
      setProfile(saved);
      setNotice("Profile saved.");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save your profile.");
    } finally {
      setBusy(null);
    }
  }

  async function uploadPhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || busy) return;
    const photo = fileInput.current?.files?.[0];

    setError("");
    setNotice("");
    if (!photo || !imageTypes.includes(photo.type) || photo.size < 1 || photo.size > imageLimit) {
      setError("Choose a JPG, PNG, or WebP photo up to 2 MB.");
      return;
    }

    setBusy("photo");

    try {
      const { profile: saved } = await authenticatedRequest<{ profile: Profile }>(endpoint + "/avatar", {
        method: "PUT",
        headers: { "Content-Type": photo.type },
        body: photo,
      });
      setProfile((current) => current ? { ...current, image: saved.image } : current);
      setFailedPhoto(null);
      if (fileInput.current) fileInput.current.value = "";
      setNotice("Profile photo updated.");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not upload your photo.");
    } finally {
      setBusy(null);
    }
  }

  if (!profile) {
    return error
      ? <p role="alert" className="mt-5 text-sm">{error}</p>
      : <p role="status" className="mt-5 text-sm text-brand-muted">Loading your profile…</p>;
  }

  const initial = Array.from(profile.name.trim())[0]?.toUpperCase() || "?";
  const photoUrl = profile.image;

  return (
    <>
      <section aria-labelledby="photo-heading" className="mt-6 rounded-xl border border-brand-border p-4 sm:p-5">
        <h2 id="photo-heading" className="text-lg font-bold">Profile photo</h2>
        <div className="mt-3 flex flex-wrap items-start gap-4">
          {photoUrl && photoUrl !== failedPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element -- Display the hosted photo directly.
            <img
              src={photoUrl}
              alt="Your profile photo"
              width={80}
              height={80}
              referrerPolicy="no-referrer"
              onError={() => setFailedPhoto(photoUrl)}
              className="size-20 rounded-full border border-brand-border bg-brand-accent object-cover"
            />
          ) : (
            <div aria-hidden="true" className="grid size-20 place-items-center rounded-full bg-brand-accent text-2xl font-bold text-brand-primary">
              {initial}
            </div>
          )}
          <form method="post" onSubmit={uploadPhoto} className="min-w-0 flex-1 space-y-3">
            <div>
              <label htmlFor="profile-photo" className="block text-sm font-semibold">Choose a photo</label>
              <input
                id="profile-photo"
                ref={fileInput}
                type="file"
                accept={imageTypes.join(",")}
                required
                disabled={busy !== null}
                aria-describedby="photo-help"
                className="mt-1.5 block w-full text-sm"
              />
              <p id="photo-help" className="mt-2 text-sm text-brand-muted">
                JPG, PNG, or WebP up to 2 MB. ImgBB hosts your photo at a shareable link.
              </p>
            </div>
            <button type="submit" disabled={busy !== null} className={buttonClass}>
              {busy === "photo" ? "Uploading…" : "Upload photo"}
            </button>
          </form>
        </div>
      </section>

      {(notice || error) && (
        <p role={error ? "alert" : "status"} className="mt-4 rounded-lg bg-brand-accent p-3 text-sm">
          {error || notice}
        </p>
      )}

      <form method="post" onSubmit={saveDetails} className="mt-6">
        <fieldset disabled={busy !== null} className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 text-lg font-bold">Personal details</legend>
          <label className="text-sm font-semibold">
            Full name
            <input
              name="name"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-semibold">
            Email
            <input type="email" value={profile.email} readOnly className={inputClass + " bg-brand-background"} />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Phone number
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              className={inputClass}
            />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Bio
            <textarea
              name="bio"
              rows={4}
              maxLength={500}
              value={profile.bio}
              onChange={(event) => setProfile({ ...profile, bio: event.target.value })}
              className={inputClass}
            />
            <span className="mt-1 block text-xs font-normal text-brand-muted">{profile.bio.length}/500 characters</span>
          </label>
          <button type="submit" className={buttonClass + " justify-self-start"}>
            {busy === "details" ? "Saving…" : "Save profile"}
          </button>
        </fieldset>
      </form>
    </>
  );
}

export default function MyProfilePage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="profile-title" className="mx-auto w-full max-w-2xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <Link href="/account" className={linkClass}>My account</Link>
      <h1 id="profile-title" className="mt-4 text-3xl font-extrabold">My profile</h1>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-5">Could not load your account. Refresh to try again.</p>
      ) : data?.user ? (
        <ProfileForm key={data.user.id} />
      ) : (
        <p className="mt-5"><Link href="/login" className={linkClass}>Log in</Link> to view your profile.</p>
      )}
    </section>
  );
}
