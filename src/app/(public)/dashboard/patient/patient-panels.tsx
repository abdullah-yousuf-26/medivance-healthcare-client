"use client";

import { useEffect, useState } from "react";
import { authenticatedFetch, authenticatedRequest } from "../../../../lib/authenticated-api";
import AppointmentsPanel from "../../my-appointments/appointments-panel";

type PaymentEntry = {
  id: string;
  appointmentId: string;
  amount: number;
  currency: "BDT";
  status: "Paid" | "Unpaid";
  outcome?: "Failed" | "Cancelled" | "Expired" | "Review";
  createdAt: string;
  paidAt?: string;
  specialistName?: string;
  startsAt?: string;
  receiptAvailable: boolean;
};

type PaymentPage = { payments: PaymentEntry[]; page: number; hasMore: boolean };

const dateFormat = new Intl.DateTimeFormat("en-BD", {
  timeZone: "Asia/Dhaka",
  dateStyle: "medium",
  timeStyle: "short",
});
const amountFormat = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const buttonClass = "min-h-10 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";

function PaymentHistory({ refresh }: { refresh: number }) {
  const [history, setHistory] = useState<PaymentPage | null>(null);
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    authenticatedRequest<PaymentPage>(`/api/patient/payments?page=${page}`)
      .then((result) => {
        if (active) {
          setHistory(result);
          setError("");
        }
      })
      .catch((failure: unknown) => {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load payment history.");
      });

    return () => { active = false; };
  }, [page, refresh, reload]);

  function showPage(nextPage: number) {
    setHistory(null);
    setError("");
    setPage(nextPage);
  }

  async function downloadReceipt(id: string) {
    setDownloading(id);
    setError("");

    try {
      const response = await authenticatedFetch(`/api/patient/payments/${encodeURIComponent(id)}/receipt`);
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) {
        const body = await response.json().catch(() => null) as { message?: string } | null;
        throw new Error(body?.message || "Could not download this receipt.");
      }

      const downloadUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `MediVance-Receipt-${id}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 60_000);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not download this receipt.");
    } finally {
      setDownloading(null);
    }
  }

  return (
    <section id="payments" aria-labelledby="payment-history" className="mt-10 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="payment-history" className="text-2xl font-extrabold">Payment history</h2>
        <button type="button" className={buttonClass} onClick={() => {
          setError("");
          setReload((count) => count + 1);
        }}>
          Refresh payments
        </button>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-brand-accent p-4 text-sm">{error}</p>}
      {!history && !error && <p role="status" className="mt-4 text-sm text-brand-muted">Loading payments…</p>}
      {history?.payments.length === 0 && (
        <p className="mt-4 text-sm text-brand-muted">There are no payments on this page.</p>
      )}

      {history && history.payments.length > 0 && (
        <ul className="mt-4 grid gap-3">
          {history.payments.map((payment) => {
            const status = payment.outcome === "Review" ? "Under review" : payment.outcome ?? payment.status;
            const paymentDate = payment.paidAt || payment.createdAt;

            return (
              <li key={payment.id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-brand-border bg-white p-5">
                <div className="min-w-0">
                  <h3 className="break-words font-bold">{payment.specialistName || "Specialist consultation"}</h3>
                  <p className="mt-1 text-sm text-brand-muted">
                    {payment.paidAt ? "Paid" : "Started"}{" "}
                    <time dateTime={paymentDate}>{dateFormat.format(new Date(paymentDate))}</time>
                    {" · "}SSLCommerz sandbox
                  </p>
                  {payment.startsAt && (
                    <p className="mt-1 text-sm text-brand-muted">
                      Consultation <time dateTime={payment.startsAt}>{dateFormat.format(new Date(payment.startsAt))}</time>
                    </p>
                  )}
                  <p className="mt-1 break-all text-xs text-brand-muted">Transaction {payment.id}</p>
                  <p className="mt-2 font-semibold text-brand-primary">
                    {payment.currency} {amountFormat.format(payment.amount)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-brand-accent px-3 py-1 text-sm font-semibold">{status}</span>
                  {payment.receiptAvailable && (
                    <button
                      type="button"
                      className={buttonClass}
                      disabled={downloading !== null}
                      onClick={() => void downloadReceipt(payment.id)}
                    >
                      {downloading === payment.id ? "Downloading…" : "Download PDF receipt"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {history && (history.page > 1 || history.hasMore) && (
        <nav aria-label="Payment history pages" className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={buttonClass} disabled={history.page === 1} onClick={() => showPage(history.page - 1)}>
            Previous
          </button>
          <span className="text-sm text-brand-muted">Page {history.page}</span>
          <button type="button" className={buttonClass} disabled={!history.hasMore} onClick={() => showPage(history.page + 1)}>
            Next
          </button>
        </nav>
      )}
    </section>
  );
}

export default function PatientPanels() {
  const [paymentRefresh, setPaymentRefresh] = useState(0);

  return (
    <>
      <section id="appointments" aria-label="My appointments" className="mt-8 scroll-mt-24">
        <AppointmentsPanel onUpdated={() => setPaymentRefresh((count) => count + 1)} />
      </section>
      <PaymentHistory refresh={paymentRefresh} />
    </>
  );
}
