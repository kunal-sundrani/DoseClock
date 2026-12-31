"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { DoseProvider, useDose } from "./dose-provider";
import { Sidebar } from "./sidebar";
import { TopHeader } from "./top-header";

function Toaster() {
  const { toast, dismissToast } = useDose();
  const tone = toast?.tone ?? "success";
  const Icon = tone === "success" ? CircleCheck : tone === "warning" ? CircleAlert : Info;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-sidebar px-4 py-3 text-sm font-medium text-sidebar-foreground shadow-2xl animate-in fade-in slide-in-from-bottom-3"
        >
          <Icon
            className={cn(
              "size-5 shrink-0",
              tone === "success" && "text-[#6ee7b7]",
              tone === "warning" && "text-[#fbbf24]",
              tone === "info" && "text-[#93c5fd]",
            )}
            aria-hidden="true"
          />
          <span className="text-pretty">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-sidebar-muted hover:bg-sidebar-foreground/10"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

function AppFooter() {
  const { tr } = useDose();
  return (
    <footer className="border-t border-border px-4 py-5 md:px-8">
      <p className="text-center text-sm text-muted-foreground">
        {tr(
          "DoseClock prototype · Synthetic data only · Not a medical device or clinical advice.",
          "DoseClock प्रोटोटाइप · केवल कृत्रिम डेटा · यह कोई चिकित्सा उपकरण या नैदानिक सलाह नहीं है।",
        )}
      </p>
    </footer>
  );
}

function ApiBanner() {
  const { apiError, loading, retryConnection, tr } = useDose();
  if (loading || !apiError) return null;
  return (
    <div
      role="status"
      className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/30 bg-warning-soft px-4 py-2.5 text-sm font-medium text-warning-foreground md:mx-8"
    >
      <span className="flex items-center gap-2">
        <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
        <span>{apiError}</span>
      </span>
      <button
        type="button"
        onClick={() => retryConnection()}
        className="rounded-lg border border-warning/40 bg-background/70 px-3 py-1 text-xs font-semibold hover:bg-background"
      >
        {tr("Retry", "पुनः प्रयास करें")}
      </button>
    </div>
  );
}

function ShellFrame({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="dc-app min-h-dvh bg-background font-sans text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-card focus:px-4 focus:py-3 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-h-dvh flex-col lg:pl-72">
        <TopHeader onMenu={() => setMenuOpen(true)} />
        <ApiBanner />
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
        <AppFooter />
      </div>
      <Toaster />
    </div>
  );
}

export function AppShell({ children }) {
  return (
    <DoseProvider>
      <ShellFrame>{children}</ShellFrame>
    </DoseProvider>
  );
}
