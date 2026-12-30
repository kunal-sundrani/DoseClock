"use client";

import { BellRing, Check, Lock, ShieldCheck, ShieldOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";
import { Eyebrow } from "./brand";

const weekly = [100, 67, 100, 100, 67, 100, 33];

export function ManageCare() {
  const { t, consent, toggleConsent, takenCount, doses } = useApp();
  const week = [
    ...weekly.slice(0, 6),
    Math.round((takenCount / doses.length) * 100),
  ];

  return (
    <section
      id="manage-care"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28"
    >
      <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card lg:grid-cols-2">
        <div className="flex flex-col gap-8 p-8 sm:p-12">
          <div className="flex flex-col items-start gap-5">
            <Eyebrow>{t.care.eyebrow}</Eyebrow>
            <h2 className="text-balance font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              {t.care.title}
            </h2>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
              {t.care.sub}
            </p>
          </div>

          <ul className="flex flex-col gap-3">
            {t.care.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-base leading-relaxed text-foreground"
              >
                <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-background p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full",
                    consent
                      ? "bg-secondary text-primary"
                      : "bg-warning-soft text-warning-foreground",
                  )}
                >
                  {consent ? (
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  ) : (
                    <ShieldOff className="size-5" aria-hidden="true" />
                  )}
                </span>
                <div className="flex flex-col">
                  <span
                    id="consent-label"
                    className="text-sm font-semibold text-foreground"
                  >
                    {t.care.consentLabel}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      consent ? "text-primary" : "text-warning-foreground",
                    )}
                    aria-live="polite"
                  >
                    {consent ? t.care.granted : t.care.paused}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={consent}
                aria-labelledby="consent-label"
                onClick={toggleConsent}
                className="flex min-h-11 items-center"
              >
                <span
                  className={cn(
                    "relative inline-flex h-8 w-14 items-center rounded-full transition-colors",
                    consent ? "bg-primary" : "bg-input",
                  )}
                >
                  <span
                    className={cn(
                      "absolute size-6 rounded-full bg-card shadow transition-transform",
                      consent ? "translate-x-7" : "translate-x-1",
                    )}
                  />
                </span>
              </button>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {consent ? t.care.grantedDesc : t.care.pausedDesc}
            </p>
          </div>
        </div>

        <div className="relative flex items-center justify-center bg-secondary p-8 sm:p-12">
          <div className="relative w-full max-w-sm">
            <div
              className={cn(
                "flex flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-[0_30px_60px_-30px_rgba(19,78,74,0.45)] transition-[filter,opacity] duration-300",
                !consent &&
                  "pointer-events-none select-none opacity-60 blur-[3px]",
              )}
              aria-hidden={!consent}
            >
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-warning-soft text-sm font-bold text-warning-foreground">
                  PS
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-foreground">
                    {t.care.caregiverName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.care.relation}
                  </span>
                </div>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t.care.viewing}
              </p>

              <div className="flex flex-col gap-3">
                <span className="text-sm font-semibold text-foreground">
                  {t.care.summaryTitle}
                </span>
                <div className="flex h-28 items-end justify-between gap-2">
                  {week.map((v, i) => (
                    <div
                      key={i}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-muted">
                        <div
                          className={cn(
                            "w-full rounded-lg transition-[height] duration-500",
                            v < 50 ? "bg-warning" : "bg-primary",
                          )}
                          style={{ height: `${Math.max(v, 6)}%` }}
                        />
                      </div>
                      <span className="text-[0.6875rem] font-semibold text-muted-foreground">
                        {t.care.days[i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {t.care.alertsTitle}
                </span>
                {[t.care.alert1, t.care.alert2].map((alert, i) => (
                  <div
                    key={alert}
                    className="flex items-start gap-2.5 rounded-xl bg-background p-3 text-sm leading-snug text-foreground"
                  >
                    <BellRing
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        i === 0 ? "text-warning" : "text-primary",
                      )}
                      aria-hidden="true"
                    />
                    {alert}
                  </div>
                ))}
              </div>
            </div>

            {!consent && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-semibold text-background shadow-lg">
                  <Lock className="size-4" aria-hidden="true" />
                  {t.care.pausedOverlay}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
