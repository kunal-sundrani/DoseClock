"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useApp } from "./app-provider";
import { Eyebrow } from "./brand";
import { PhoneMockup } from "./phone-mockup";

export function Hero() {
  const { t } = useApp();
  return (
    <section
      id="top"
      className="mx-auto grid max-w-6xl items-center gap-16 px-4 pb-20 pt-14 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-28"
    >
      <div className="flex flex-col items-start gap-7">
        <div className="animate-rise">
          <Eyebrow>{t.hero.eyebrow}</Eyebrow>
        </div>
        <h1 className="animate-rise text-balance font-serif text-5xl font-medium leading-[1.02] tracking-tight text-foreground [animation-delay:100ms] sm:text-6xl lg:text-7xl">
          {t.hero.title}
        </h1>
        <p className="max-w-xl animate-rise text-pretty text-lg leading-relaxed text-muted-foreground [animation-delay:200ms]">
          {t.hero.sub}
        </p>
        <div className="flex animate-rise flex-wrap gap-3 [animation-delay:300ms]">
          <Link
            href="/overview"
            className="group flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground shadow-[0_12px_30px_-12px_rgba(19,78,74,0.7)] transition-colors hover:bg-primary/90"
          >
            {t.hero.ctaDemo}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <a
            href="#manage-care"
            className="flex min-h-12 items-center rounded-full border border-primary/30 bg-card px-6 text-base font-semibold text-primary transition-colors hover:bg-secondary"
          >
            {t.hero.ctaCare}
          </a>
        </div>
        <p className="flex animate-rise items-start gap-2 text-sm leading-relaxed text-muted-foreground [animation-delay:400ms]">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{t.hero.trust}</span>
        </p>
      </div>

      <div className="animate-rise [animation-delay:250ms]">
        <PhoneMockup />
      </div>
    </section>
  );
}
