"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronRight, Menu, Pill, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDose } from "./dose-provider";
import { allNavItems } from "./nav";

function useClickOutside(ref, onOutside, active) {
  useEffect(() => {
    if (!active) return;
    function handle(e) {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    }
    function onKey(e) {
      if (e.key === "Escape") onOutside();
    }
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, onOutside, active]);
}

function QuickSearch() {
  const { tr, pick, medicines, reports } = useDose();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useClickOutside(wrapRef, () => setOpen(false), open);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const pages = allNavItems
      .filter((i) => `${i.label.en} ${i.label.hi}`.toLowerCase().includes(q))
      .map((i) => ({ key: i.href, href: i.href, label: pick(i.label), meta: tr("Page", "पेज") }));
    const meds = medicines
      .filter((m) => `${m.name} ${m.strength}`.toLowerCase().includes(q))
      .map((m) => ({ key: `m-${m.id}`, href: "/schedules", label: `${m.name} ${m.strength}`, meta: tr("Medicine", "दवा") }));
    const reps = reports
      .filter((r) => `${r.title.en} ${r.title.hi}`.toLowerCase().includes(q))
      .map((r) => ({ key: r.id, href: "/reports", label: pick(r.title), meta: tr("Report", "रिपोर्ट") }));
    return [...pages, ...meds, ...reps].slice(0, 7);
  }, [query, medicines, reports, pick, tr]);

  return (
    <div ref={wrapRef} className="relative hidden w-full max-w-xs md:block">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229 && results[0]) {
            router.push(results[0].href);
            setOpen(false);
          }
        }}
        placeholder={tr("Search medicines, reports, pages…", "दवा, रिपोर्ट, पेज खोजें…")}
        aria-label={tr("Quick search", "त्वरित खोज")}
        className="h-11 w-full rounded-xl border border-border bg-muted/60 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-ring/30"
      />
      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-border bg-popover shadow-xl">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              {tr("No matches in this demo.", "इस डेमो में कोई परिणाम नहीं।")}
            </p>
          ) : (
            <ul>
              {results.map((r) => (
                <li key={r.key}>
                  <Link
                    href={r.href}
                    onClick={() => {
                      setOpen(false);
                      setQuery("");
                    }}
                    className="flex min-h-11 items-center justify-between gap-3 px-4 text-sm hover:bg-muted"
                  >
                    <span className="font-medium text-foreground">{r.label}</span>
                    <span className="text-xs text-muted-foreground">{r.meta}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationBell() {
  const { tr, pick, notifications, markAllRead, refreshReminders } = useDose();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useClickOutside(wrapRef, () => setOpen(false), open);
  const unread = notifications.filter((n) => n.unread).length;

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => {
            const next = !o;
            if (next) refreshReminders();
            return next;
          });
        }}
        aria-expanded={open}
        aria-controls="app-notifications"
        aria-label={tr(`Notifications, ${unread} unread`, `सूचनाएँ, ${unread} अपठित`)}
        className="relative flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-warning px-1.5 text-[0.7rem] font-bold leading-5 text-primary-foreground ring-2 ring-card">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div
          id="app-notifications"
          className="absolute right-0 top-13 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-popover shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">{tr("Notifications", "सूचनाएँ")}</p>
            <button
              type="button"
              onClick={markAllRead}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-secondary"
            >
              {tr("Mark all read", "सभी पढ़ी गईं")}
            </button>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                {tr("You're all caught up.", "कोई नई सूचना नहीं।")}
              </li>
            )}
            {notifications.slice(0, 6).map((n) => (
              <li key={n.id} className="flex gap-3 border-b border-border px-4 py-3 last:border-0">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <Pill className="size-4" aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-sm font-medium leading-snug text-foreground">{pick(n.title)}</p>
                  <p className="text-xs text-muted-foreground">
                    {pick(n.detail)} · {n.time}
                  </p>
                </div>
                {n.unread && <span className="mt-2 size-2 shrink-0 rounded-full bg-warning" aria-label={tr("Unread", "अपठित")} />}
              </li>
            ))}
          </ul>
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center justify-center gap-1 border-t border-border text-sm font-semibold text-primary hover:bg-muted"
          >
            {tr("View activity log", "गतिविधि लॉग देखें")}
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

export function TopHeader({ onMenu }) {
  const pathname = usePathname();
  const { tr, pick, lang, setLang, largeText, setLargeText } = useDose();
  const current = allNavItems.find((i) => i.href === pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="flex h-18 items-center gap-3 px-4 md:px-8">
        <button
          type="button"
          onClick={onMenu}
          aria-controls="app-sidebar"
          aria-label={tr("Open menu", "मेनू खोलें")}
          className="flex size-11 items-center justify-center rounded-xl border border-border text-foreground hover:bg-muted lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <nav aria-label={tr("Breadcrumb", "ब्रेडक्रंब")} className="min-w-0 flex-1">
          <ol className="flex items-center gap-1.5 text-sm">
            <li className="hidden text-muted-foreground sm:block">{current ? pick(current.group) : "DoseClock"}</li>
            <li className="hidden text-muted-foreground sm:block" aria-hidden="true">
              <ChevronRight className="size-4" />
            </li>
            <li className="truncate font-semibold text-foreground" aria-current="page">
              {current ? pick(current.label) : tr("Overview", "झलक")}
            </li>
          </ol>
        </nav>

        <QuickSearch />

        <div
          role="group"
          aria-label={tr("Language", "भाषा")}
          className="flex items-center rounded-xl border border-border bg-card p-1"
        >
          {[
            { code: "hi", label: "हिंदी" },
            { code: "en", label: "EN" },
          ].map((opt) => (
            <button
              key={opt.code}
              type="button"
              lang={opt.code}
              aria-pressed={lang === opt.code}
              onClick={() => setLang(opt.code)}
              className={cn(
                "h-9 rounded-lg px-2.5 text-sm font-semibold transition-colors",
                lang === opt.code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={largeText}
          onClick={() => setLargeText(!largeText)}
          className={cn(
            "hidden h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold transition-colors sm:flex",
            largeText
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground hover:bg-muted",
          )}
        >
          <span className="text-base font-bold" aria-hidden="true">
            Aa
          </span>
          <span className="hidden xl:inline">{tr("Large text", "बड़े अक्षर")}</span>
          <span className="sr-only xl:hidden">{tr("Large text", "बड़े अक्षर")}</span>
        </button>

        <NotificationBell />

        <div className="hidden items-center gap-2 rounded-xl border border-border bg-card py-1 pl-1 pr-3 md:flex">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            KS
          </span>
          <span className="text-sm font-semibold">{tr("Kunal", "कुणाल")}</span>
        </div>
      </div>
    </header>
  );
}
