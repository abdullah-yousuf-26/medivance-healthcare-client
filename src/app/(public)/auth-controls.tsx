"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "../../lib/auth-client";

const inputClass = "mt-1.5 w-full rounded-lg border border-brand-border bg-white px-3 py-2.5 font-normal text-brand-ink focus:outline-2 focus:outline-brand-primary";
const linkClass = "inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary";
const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";

export function AccountLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { data, isPending } = authClient.useSession();

  if (isPending) {
    return <div aria-hidden="true" className="min-h-10 w-32" />;
  }

  if (data?.user) {
    return <Link href="/account" onClick={onNavigate} className={buttonClass}>My account</Link>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/login" onClick={onNavigate} className={linkClass}>Log in</Link>
      <Link href="/register" onClick={onNavigate} className={buttonClass}>Register</Link>
    </div>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegistration = mode === "register";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const image = String(form.get("image") ?? "").trim();
    const accountType = form.get("accountType") === "operator" ? "operator" : "patient";

    setError("");
    setPending(true);

    try {
      const result = isRegistration
        ? await authClient.signUp.email({ name, email, password, accountType, image: image || undefined })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        setError(result.error.message || "Check your details and try again.");
        return;
      }

      router.replace("/account");
      router.refresh();
    } catch {
      setError("The server could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={submit} className="mt-6 grid gap-4">
      {isRegistration && (
        <label className="text-sm font-semibold">
          Full name
          <input name="name" autoComplete="name" required maxLength={100} className={inputClass} />
        </label>
      )}
      <label className="text-sm font-semibold">
        Email
        <input type="email" name="email" autoComplete="email" required className={inputClass} />
      </label>
      <label className="text-sm font-semibold">
        Password
        <input
          type="password"
          name="password"
          autoComplete={isRegistration ? "new-password" : "current-password"}
          required
          minLength={isRegistration ? 6 : undefined}
          maxLength={128}
          aria-describedby={isRegistration ? "password-requirements" : undefined}
          className={inputClass}
        />
      </label>
      {isRegistration && (
        <>
          <p id="password-requirements" className="text-sm text-brand-muted">
            Use at least 6 characters, with an uppercase and a lowercase letter.
          </p>
          <div>
            <label htmlFor="account-type" className="text-sm font-semibold">Account type</label>
            <select id="account-type" name="accountType" defaultValue="patient" className={inputClass}>
              <option value="patient">Patient</option>
              <option value="operator">Operator (Doctor or clinic)</option>
            </select>
          </div>
          <label className="text-sm font-semibold">
            Profile image URL (optional)
            <input type="url" name="image" placeholder="https://" maxLength={512} className={inputClass} />
          </label>
        </>
      )}
      {error && <p role="alert" className="rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Please wait…" : isRegistration ? "Create account" : "Log in"}
      </button>
    </form>
  );
}

export function SignOutButton({ onSignedOut }: { onSignedOut?: () => void }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setPending(true);
    setError("");

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setError(error.message || "Logout failed. Try again.");
        return;
      }
      onSignedOut?.();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("The server could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={onSignedOut ? "border-t border-brand-border p-2" : "mt-6"}>
      {error && <p role="alert" className="mb-3 text-sm">{error}</p>}
      <button
        type="button"
        onClick={signOut}
        disabled={pending}
        className={onSignedOut ? linkClass + " w-full justify-start disabled:opacity-60" : buttonClass}
      >
        {pending ? "Logging out…" : "Log out"}
      </button>
    </div>
  );
}
