"use client";

import { cn } from "@/lib/utils";
import { useApp } from "./app-provider";
import { Logo } from "./brand";
import { NotificationMenu } from "./notification-menu";

export function SiteHeader() {
  const { t, lang, setLang, largeText, toggleLargeText } = useApp();
  const links = [
    { href: "#overview", label: t.nav.overview },
    { href: "#features", label: t.nav.features },
    { href: "#manage-care", label: t.nav.manageCare },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="flex min-h-10 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={t.langLabel}
              className="flex items-center rounded-full border border-border bg-card p-1"
            >
              {["hi", "en"].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => lang !== code && setLang(code)}
                  aria-pressed={lang === code}
                  lang={code}
                  className={cn(
                    "min-h-9 min-w-11 rounded-full px-2.5 text-sm font-semibold transition-colors",
                    lang === code
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-primary",
                  )}
                >
                  {code === "hi" ? "हिंदी" : "EN"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleLargeText}
              aria-pressed={largeText}
              className={cn(
                "flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors",
                largeText
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <span className="font-serif text-base" aria-hidden="true">
                Aa
              </span>
              <span className="hidden xl:inline">{t.largeText}</span>
              <span className="sr-only xl:hidden">{t.largeText}</span>
            </button>

            <NotificationMenu />

            <div className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 md:flex">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                KS
              </span>
              <span className="text-sm font-semibold">{t.userName}</span>
            </div>
          </div>
        </div>
      </header>
  );
}
