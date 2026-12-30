"use client";

import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";

export function LogoMark({ className }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn("size-10", className)}
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="12"
        className="fill-primary"
      />
      <circle
        cx="20"
        cy="20"
        r="10.5"
        fill="none"
        strokeWidth="2.4"
        className="stroke-primary-foreground"
      />
      <path
        d="M20 13.5V20l4.2 2.6"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
        className="stroke-primary-foreground"
      />
      <rect
        x="26.5"
        y="6"
        width="7"
        height="12"
        rx="3.5"
        transform="rotate(40 30 12)"
        className="fill-warning"
      />
    </svg>
  );
}

export function Logo({ showTagline = true }) {
  const { t } = useApp();
  return (
    <a
      href="#top"
      className="flex min-h-11 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <LogoMark />
      <span className="flex flex-col leading-tight">
        <span className="font-serif text-xl font-semibold tracking-tight text-primary">
          DoseClock
        </span>
        {showTagline && (
          <span className="hidden text-xs text-muted-foreground sm:block">
            {t.tagline}
          </span>
        )}
      </span>
    </a>
  );
}

export function StatusBadge({ status, isNext }) {
  const { t } = useApp();
  const styles = {
    taken: "bg-secondary text-primary",
    upcoming: isNext
      ? "bg-warning-soft text-warning-foreground"
      : "bg-muted text-muted-foreground",
    snoozed: "bg-warning-soft text-warning-foreground",
    skipped: "bg-muted text-muted-foreground line-through",
  };
  const dot = {
    taken: "bg-primary",
    upcoming: isNext ? "bg-warning" : "bg-muted-foreground",
    snoozed: "bg-warning",
    skipped: "bg-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
        styles[status],
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", dot[status])}
        aria-hidden="true"
      />
      {t.status[status]}
    </span>
  );
}

export function Eyebrow({ children }) {
  const { lang } = useApp();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-primary/15 bg-secondary px-3.5 py-1.5 text-xs font-semibold uppercase text-primary",
        lang === "en" ? "tracking-[0.14em]" : "text-sm",
      )}
    >
      <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
      {children}
    </span>
  );
}
