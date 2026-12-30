"use client";

import { useEffect, useRef } from "react";
import { Bell, CheckCircle2, PackageOpen } from "lucide-react";
import { useApp } from "./app-provider";

export function NotificationMenu() {
  const {
    t,
    notifications,
    unreadCount,
    markAllRead,
    notifOpen,
    setNotifOpen,
  } = useApp();
  const containerRef = useRef(null);

  useEffect(() => {
    if (!notifOpen) return;
    const onPointer = (e) => {
      if (!containerRef.current?.contains(e.target)) setNotifOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setNotifOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [notifOpen, setNotifOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setNotifOpen(!notifOpen)}
        aria-expanded={notifOpen}
        aria-haspopup="true"
        aria-controls="notification-panel"
        aria-label={`${t.notifications.open}${unreadCount ? ` (${unreadCount})` : ""}`}
        className="relative flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-warning text-[0.6875rem] font-bold text-primary-foreground ring-2 ring-background">
            {unreadCount}
          </span>
        )}
      </button>

      {notifOpen && (
        <div
          id="notification-panel"
          role="region"
          aria-label={t.notifications.title}
          className="absolute right-0 top-full z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] origin-top-right animate-in fade-in zoom-in-95 rounded-2xl border border-border bg-popover p-2 shadow-[0_24px_60px_-20px_rgba(19,78,74,0.35)]"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold">{t.notifications.title}</p>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="min-h-11 rounded-full px-3 text-xs font-semibold text-primary hover:bg-secondary disabled:text-muted-foreground disabled:hover:bg-transparent"
            >
              {t.notifications.markRead}
            </button>
          </div>
          <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
            {notifications.map((n, i) => {
              const unread = i < unreadCount;
              return (
                <li
                  key={n.id}
                  className="flex items-start gap-3 rounded-xl px-3 py-3 hover:bg-muted"
                >
                  <span
                    className={
                      n.kind === "taken"
                        ? "flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
                        : "flex size-9 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning-foreground"
                    }
                  >
                    {n.kind === "taken" ? (
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                    ) : (
                      <PackageOpen className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <p className="text-sm leading-snug text-foreground">
                      {n.kind === "taken"
                        ? t.notifications.taken(n.med, n.at)
                        : t.notifications.stock(n.med, n.count)}
                    </p>
                    <p className="text-xs text-muted-foreground">{n.stamp}</p>
                  </div>
                  {unread && (
                    <span
                      className="mt-2 size-2 shrink-0 rounded-full bg-warning"
                      aria-label="Unread"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
