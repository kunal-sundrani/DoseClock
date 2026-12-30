"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Languages,
  ScanEye,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";
import { Eyebrow } from "./brand";

function FeatureCard({ icon: Icon, title, desc, children }) {
  return (
    <article className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-7">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h3 className="font-serif text-2xl font-medium text-foreground">
          {title}
        </h3>
        <p className="text-pretty text-base leading-relaxed text-muted-foreground">
          {desc}
        </p>
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

export function InclusiveFeatures() {
  const { t, lang, toggleLang, largeText, toggleLargeText } = useApp();
  const [confirmed, setConfirmed] = useState(false);

  return (
    <section id="features" className="border-t border-border bg-muted/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-20 sm:px-6 lg:py-28">
        <div className="flex max-w-2xl flex-col items-start gap-5">
          <Eyebrow>{t.features.eyebrow}</Eyebrow>
          <h2 className="text-balance font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
            {t.features.title}
          </h2>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            {t.features.sub}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <FeatureCard
            icon={Languages}
            title={t.features.bilingual.title}
            desc={t.features.bilingual.desc}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-2xl bg-background p-4">
                <span className="text-sm font-semibold text-foreground">
                  {t.hero.title}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
                  {lang === "en" ? "EN" : "हिंदी"}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleLang}
                lang={lang === "en" ? "hi" : "en"}
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {t.features.bilingual.button}
              </button>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={Type}
            title={t.features.large.title}
            desc={t.features.large.desc}
          >
            <div className="flex flex-col gap-3">
              <div className="flex min-h-14 items-center rounded-2xl bg-background p-4">
                <span
                  className={cn(
                    "font-bold tabular-nums text-foreground transition-all",
                    largeText ? "text-xl" : "text-sm",
                  )}
                >
                  {t.features.large.sample}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleLargeText}
                aria-pressed={largeText}
                className={cn(
                  "flex min-h-12 w-full items-center justify-center gap-2 rounded-full border text-base font-semibold transition-colors",
                  largeText
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-primary/30 text-primary hover:bg-secondary",
                )}
              >
                <span className="font-serif" aria-hidden="true">
                  Aa
                </span>
                {largeText ? t.features.large.on : t.features.large.off}
              </button>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={ScanEye}
            title={t.features.safety.title}
            desc={t.features.safety.desc}
          >
            <div className="flex flex-col gap-3">
              <div
                className={cn(
                  "flex flex-col gap-2 rounded-2xl border p-4",
                  confirmed
                    ? "border-primary/30 bg-secondary"
                    : "border-warning/40 bg-warning-soft",
                )}
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.features.safety.field}
                </span>
                <span className="text-base font-bold tabular-nums text-foreground">
                  {confirmed ? "500 mg" : "DemoMed A · 5?? mg"}
                </span>
                <span
                  className={cn(
                    "flex items-start gap-1.5 text-sm font-semibold",
                    confirmed ? "text-primary" : "text-warning-foreground",
                  )}
                  aria-live="polite"
                >
                  {confirmed ? (
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {confirmed
                    ? t.features.safety.confirmed
                    : t.features.safety.unreadable}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmed(!confirmed)}
                className="flex min-h-12 w-full items-center justify-center rounded-full border border-primary/30 text-base font-semibold text-primary hover:bg-secondary"
              >
                {confirmed
                  ? t.features.safety.reset
                  : t.features.safety.confirm}
              </button>
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
