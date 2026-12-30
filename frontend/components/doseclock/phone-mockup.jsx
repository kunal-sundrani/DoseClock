"use client";

import { Bell, Check, ChevronRight, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";
import { StatusBadge } from "./brand";

export function PhoneMockup() {
  const {
    t,
    doses,
    takenCount,
    updateDose,
    unreadCount,
    notifications,
    setNotifOpen,
    consent,
  } = useApp();
  const nextId = doses.find(
    (d) => d.status === "upcoming" || d.status === "snoozed",
  )?.id;

  return (
    <div className="relative mx-auto w-full max-w-[22rem] px-6 pb-24 pt-10 sm:px-0">
      <div
        className={cn(
          "absolute left-0 top-0 z-10 flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 shadow-[0_18px_40px_-18px_rgba(19,78,74,0.4)] sm:-left-12",
          "animate-rise [animation-delay:500ms]",
        )}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-primary">
          <Users className="size-4" aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-xs font-semibold text-foreground">
            {t.phone.familySync}
          </span>
          <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
            <span
              className={cn(
                "size-1.5 rounded-full",
                consent ? "bg-primary" : "bg-warning",
              )}
              aria-hidden="true"
            />
            {consent ? t.phone.consentView : t.phone.consentPaused}
          </span>
        </span>
      </div>

      <div className="rounded-[2.75rem] bg-foreground p-2.5 shadow-[0_40px_80px_-30px_rgba(19,78,74,0.55)]">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-background">
          <div className="flex justify-center pt-2.5" aria-hidden="true">
            <span className="h-5 w-24 rounded-full bg-foreground" />
          </div>

          <div className="flex flex-col gap-4 px-4 pb-6 pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-muted-foreground">
                  {t.phone.today}
                </span>
                <span className="text-sm font-bold text-foreground">
                  {t.phone.date} · {t.userName} (KS)
                </span>
              </div>
              <span
                className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-bold tabular-nums text-primary-foreground"
                aria-live="polite"
              >
                {t.phone.takenCount(takenCount, doses.length)}
              </span>
            </div>

            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={doses.length}
              aria-valuenow={takenCount}
              aria-label={t.phone.takenCount(takenCount, doses.length)}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500"
                style={{ width: `${(takenCount / doses.length) * 100}%` }}
              />
            </div>

            <ul className="flex flex-col gap-2.5">
              {doses.map((dose) => {
                const isNext = dose.id === nextId;
                return (
                  <li
                    key={dose.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-2xl border bg-card p-3.5 transition-colors",
                      isNext ? "border-warning/40" : "border-border",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold tabular-nums text-muted-foreground">
                          {dose.time}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {dose.name}{" "}
                          <span className="font-medium text-muted-foreground">
                            · {dose.strength}
                          </span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {t.notes[dose.id]}
                        </span>
                      </div>
                      <StatusBadge status={dose.status} isNext={isNext} />
                    </div>
                    {isNext && (
                      <button
                        type="button"
                        onClick={() => updateDose(dose.id, "taken")}
                        className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground transition-transform hover:bg-primary/90 active:scale-[0.98]"
                      >
                        <Check className="size-4" aria-hidden="true" />
                        {t.phone.logDose}
                        <span className="sr-only">
                          {dose.name} {dose.time}
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 right-0 z-10 w-60 animate-rise rounded-2xl border border-border bg-card p-3.5 shadow-[0_18px_40px_-18px_rgba(19,78,74,0.4)] [animation-delay:700ms] sm:-right-14">
        <div className="flex items-center gap-2">
          <span className="relative flex size-8 items-center justify-center rounded-full bg-warning-soft text-warning-foreground">
            <Bell className="size-4" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-foreground">
            {t.phone.recentNotifs(unreadCount || notifications.length)}
          </span>
        </div>
        <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">
          {notifications[0].kind === "taken"
            ? t.notifications.taken(notifications[0].med, notifications[0].at)
            : t.notifications.stock(
                notifications[0].med,
                notifications[0].count,
              )}
        </p>
        <button
          type="button"
          onClick={() => setNotifOpen(true)}
          className="mt-1 flex min-h-11 w-full items-center justify-between rounded-xl text-xs font-semibold text-primary hover:underline"
        >
          {t.phone.openFeed}
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
