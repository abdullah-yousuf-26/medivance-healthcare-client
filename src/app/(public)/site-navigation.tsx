import Link from "next/link";
import Image from "next/image";


export const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/specialists", label: "Find Specialists" },
  { href: "/#departments", label: "Departments" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/health-assistant", label: "AI Health Assistant" },
];

export function Brand({
  onNavigate,
  showLogo = false,
}: {
  onNavigate?: () => void;
  showLogo?: boolean;
}) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className="inline-flex min-w-0 items-center gap-2.5 rounded-lg font-heading text-sm font-extrabold tracking-tight text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary sm:text-base"
    >
      {showLogo ? (
        <Image
          src="/images/medivance-logo.png"
          alt="MediVance Healthcare"
          width={1409}
          height={369}
          sizes="(min-width: 1024px) 176px, (min-width: 640px) 152px, 128px"
          className="block h-auto w-32 max-w-full sm:w-[152px] lg:w-44"
        />
      ) : (
        <>
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-xl border border-brand-border bg-brand-accent text-2xl leading-none text-brand-primary"
          >
            +
          </span>
          <span>MediVance <span className="text-brand-ink">Healthcare</span></span>
        </>
      )}
    </Link>
  );
}