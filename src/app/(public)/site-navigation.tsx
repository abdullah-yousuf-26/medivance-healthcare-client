import Link from "next/link";

export const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/specialists", label: "Find Specialists" },
  { href: "/#departments", label: "Departments" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/health-assistant", label: "AI Health Assistant" },
];

export function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex items-center gap-2.5 rounded-lg font-heading text-sm font-extrabold tracking-tight text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary sm:text-base"
    >
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-primary text-2xl leading-none text-white"
      >
        +
      </span>
      <span>MediVance <span className="text-brand-ink">Healthcare</span></span>
    </Link>
  );
}
