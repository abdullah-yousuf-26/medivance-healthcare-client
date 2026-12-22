"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { appointmentRequest } from "../../../../lib/appointments";
import { authClient } from "../../../../lib/auth-client";

const actionClass = "mt-3 inline-flex min-h-10 items-center rounded-lg bg-brand-primary px-3 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";

export default function RequestAppointment({ slotId }: { slotId: string }) {
  const router = useRouter();
  const session = authClient.useSession();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function reserve() {
    setPending(true);
    setError("");

    try {
      await appointmentRequest("", {
        method: "POST",
        body: JSON.stringify({ slotId }),
      });
      router.push("/my-appointments");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not request this appointment.");
    } finally {
      setPending(false);
    }
  }

  if (session.isPending) return null;

  if (!session.data?.user) {
    return <Link className={actionClass} href="/login">Log in to request</Link>;
  }

  return (
    <>
      <button type="button" onClick={reserve} disabled={pending} className={actionClass}>
        {pending ? "Requesting…" : "Request appointment"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-brand-ink">{error}</p>}
    </>
  );
}
