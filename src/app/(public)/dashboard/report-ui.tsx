export const reportButton = "min-h-10 rounded-lg border border-brand-border bg-white px-3 text-sm font-semibold text-brand-primary hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-60";
export const countFormat = new Intl.NumberFormat("en-BD");
export const bdtFormat = new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT" });

export function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-brand-border bg-white p-5">
      <dt className="text-sm font-semibold text-brand-muted">{label}</dt>
      <dd className="mt-2 break-words text-2xl font-extrabold text-brand-ink">{value}</dd>
      {detail && <dd className="mt-1 text-sm text-brand-muted">{detail}</dd>}
    </div>
  );
}
