"use client";

import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useApp } from "./app-provider";
import { Logo } from "./brand";

export function Toast() {
  const { toast } = useApp();
  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      {toast && (
        <div
          key={toast.id}
          className="flex animate-in fade-in slide-in-from-bottom-4 items-center gap-2.5 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-xl"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          {toast.message}
        </div>
      )}
    </div>
  );
}

export function SiteFooter() {
  const { t } = useApp();
  const links = [
    { href: "#overview", label: t.nav.overview },
    { href: "#features", label: t.nav.features },
    { href: "#manage-care", label: t.nav.manageCare },
  ];
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="flex flex-col gap-3">
            <Logo />
            <p className="text-sm text-muted-foreground">{t.footer.made}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="flex items-start gap-2.5 rounded-2xl bg-secondary px-5 py-4 text-sm font-semibold leading-relaxed text-primary">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t.footer.disclaimer}
        </p>
        <p className="text-xs text-muted-foreground">© 2026 DoseClock</p>
      </div>
    </footer>
  );
}
