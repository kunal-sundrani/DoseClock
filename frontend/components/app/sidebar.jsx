"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDose } from "./dose-provider";
import { navGroups } from "./nav";

export function AppLogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-10", className)}>
      <rect x="2" y="2" width="36" height="36" rx="12" fill="#0f766e" />
      <circle cx="20" cy="20" r="10.5" fill="none" strokeWidth="2.4" stroke="#ffffff" />
      <path d="M20 13.5V20l4.2 2.6" fill="none" strokeWidth="2.4" strokeLinecap="round" stroke="#ffffff" />
      <rect x="26.5" y="6" width="7" height="12" rx="3.5" transform="rotate(40 30 12)" fill="#f59e0b" />
    </svg>
  );
}

export function Sidebar({ open, onClose }) {
  const pathname = usePathname();
  const { tr, pick } = useDose();

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-40 bg-sidebar-deep/50 backdrop-blur-[2px] transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        id="app-sidebar"
        aria-label={tr("Main navigation", "मुख्य नेविगेशन")}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-gradient-to-b from-sidebar to-sidebar-deep text-sidebar-foreground transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between gap-2 px-5 pb-4 pt-5">
          <Link
            href="/overview"
            onClick={onClose}
            className="flex min-h-11 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar-foreground"
          >
            <AppLogoMark />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-tight">DoseClock</span>
              <span className="text-xs text-sidebar-muted">
                {tr("Your health, on time.", "आपकी सेहत, समय पर।")}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Close menu", "मेनू बंद करें")}
            className="flex size-11 items-center justify-center rounded-xl text-sidebar-muted hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-2">
          {navGroups.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-sidebar-muted">
                {pick(group.label)}
              </p>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sidebar-foreground",
                          active
                            ? "bg-sidebar-foreground/12 text-sidebar-foreground shadow-[inset_3px_0_0_#5fb3a8]"
                            : "text-sidebar-muted hover:bg-sidebar-foreground/8 hover:text-sidebar-foreground",
                        )}
                      >
                        <Icon className="size-[1.15rem] shrink-0" aria-hidden="true" />
                        {pick(item.label)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
