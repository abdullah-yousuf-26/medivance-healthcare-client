"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "../../../lib/auth-client";

const googleButton = "https://developers.google.com/static/identity/gsi/web/images/standard-button-white.png";
const existingAccountMessage = "This email already has a MediVance account. Log in with that account's email and password.";
const retryMessage = "Google sign-in did not finish. Try again or log in with email and password.";

export default function GoogleSignIn() {
  const params = useSearchParams();
  const [pending, setPending] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");
  const callbackError = params.get("oauth") === "google" ? params.get("error") : null;
  const callbackMessage = callbackError === "account_not_linked" ? existingAccountMessage : retryMessage;
  const message = error || (!attempted && callbackError ? callbackMessage : "");

  async function signInWithGoogle() {
    if (pending) return;
    setAttempted(true);
    setPending(true);
    setError("");

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/account",
        errorCallbackURL: "/login?oauth=google",
      });
      if (result.error) {
        setError(result.error.code === "ACCOUNT_NOT_LINKED" ? existingAccountMessage : retryMessage);
        setPending(false);
      } else if (!result.data?.url) {
        setError(retryMessage);
        setPending(false);
      }
    } catch {
      setError(retryMessage);
      setPending(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void signInWithGoogle()}
        disabled={pending}
        className="inline-flex min-h-11 min-w-44 items-center justify-center rounded-md text-sm font-semibold text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-70"
      >
        {pending ? (
          <span role="status">Opening Google…</span>
        ) : (
          <Image src={googleButton} alt="Sign in with Google" width={180} height={40} unoptimized />
        )}
      </button>
      {message && <p role="alert" className="mt-3 rounded-lg bg-brand-accent p-3 text-sm">{message}</p>}
    </div>
  );
}
