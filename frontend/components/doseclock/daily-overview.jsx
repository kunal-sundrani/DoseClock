"use client";

import {
  AlarmClock,
  Check,
  Moon,
  PackageOpen,
  RotateCcw,
  SkipForward,
  Sun,
  Sunrise,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";
import { Eyebrow, StatusBadge } from "./brand";

const slotIcons = { morning: Sunrise, afternoon: Sun, evening: Moon };

function AdherenceRing({ value, total }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const pct = total ? value / total : 0;
  return (
    <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden="true">
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        strokeWidth="8"
        className="stroke-muted"
      />
      <circle
        cx="40"
        cy="40"
        r={radius}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - pct)}
        className="stroke-primary transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  );
}

function DoseSlotCard({ dose }) {
  const { t, updateDose } = useApp();
  const Icon = slotIcons[dose.slot];
  const lowStock = dose.daysLeft <= 3;
  const done = dose.status !== "upcoming";

  return (
    <article className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-6 shadow-[0_1px_2px_rgba(23,33,31,0.04)]">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {t.slots[dose.slot]}
            </h3>
            <p className="text-lg font-bold tabular-nums text-foreground">
              {dose.time}
            </p>
          </div>
        </div>
        <StatusBadge status={dose.status} isNext={dose.status === "upcoming"} />
      </header>

      <div className="flex flex-col gap-1">
        <p className="font-serif text-2xl font-medium text-foreground">
          {dose.name}{" "}
          <span className="font-sans text-base font-medium text-muted-foreground">
            {dose.strength}
          </span>
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t.notes[dose.id]}
        </p>
      </div>

      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
          lowStock
            ? "bg-warning-soft text-warning-foreground"
            : "bg-muted text-muted-foreground",
        )}
      >
        <PackageOpen className="size-3.5" aria-hidden="true" />
        {t.overview.daysLeft(dose.daysLeft)}
        {lowStock && ` — ${t.overview.refillSoon}`}
      </span>

      <div className="mt-auto flex flex-wrap gap-2">
        {done ? (
          <button
            type="button"
            onClick={() => updateDose(dose.id, "upcoming")}
            className="flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t.overview.actions.undo}
            <span className="sr-only">{dose.name}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => updateDose(dose.id, "taken")}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Check className="size-4" aria-hidden="true" />
              {t.overview.actions.taken}
              <span className="sr-only">{dose.name}</span>
            </button>
            <button
              type="button"
              onClick={() => updateDose(dose.id, "snoozed")}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <AlarmClock className="size-4" aria-hidden="true" />
              {t.overview.actions.snooze}
              <span className="sr-only">{dose.name}</span>
            </button>
            <button
              type="button"
              onClick={() => updateDose(dose.id, "skipped")}
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-muted-foreground hover:bg-muted"
            >
              <SkipForward className="size-4" aria-hidden="true" />
              {t.overview.actions.skip}
              <span className="sr-only">{dose.name}</span>
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export function DailyOverview() {
  const { t, doses, takenCount } = useApp();
  const pct = Math.round((takenCount / doses.length) * 100);

  return (
    <section id="overview" className="border-y border-border bg-muted/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-20 sm:px-6 lg:py-28">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="flex max-w-xl flex-col items-start gap-5">
            <Eyebrow>{t.overview.eyebrow}</Eyebrow>
            <h2 className="text-balance font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              {t.overview.title}
            </h2>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
              {t.overview.sub}
            </p>
          </div>

          <div
            className="flex items-center gap-4 rounded-3xl border border-border bg-card p-5 pr-7"
            aria-live="polite"
          >
            <div className="relative">
              <AdherenceRing value={takenCount} total={doses.length} />
              <span className="absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums text-primary">
                {pct}%
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">
                {t.overview.adherence}
              </span>
              <span className="text-sm text-muted-foreground">
                {t.overview.dosesTaken(takenCount, doses.length)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {doses.map((dose) => (
            <DoseSlotCard key={dose.id} dose={dose} />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{t.overview.stockNote}</p>
      </div>
    </section>
  );
}
