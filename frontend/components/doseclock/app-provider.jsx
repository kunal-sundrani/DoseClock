"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { dictionaries } from "@/lib/i18n";

const AppContext = createContext(null);

const initialDoses = [
  {
    id: "a",
    name: "DemoMed A",
    strength: "500 mg",
    time: "8:00 AM",
    slot: "morning",
    status: "taken",
    daysLeft: 7,
  },
  {
    id: "b",
    name: "DemoMed B",
    strength: "250 mg",
    time: "1:00 PM",
    slot: "afternoon",
    status: "upcoming",
    daysLeft: 12,
  },
  {
    id: "c",
    name: "DemoMed C",
    strength: "100 mg",
    time: "8:00 PM",
    slot: "evening",
    status: "upcoming",
    daysLeft: 3,
  },
];

const initialNotifications = [
  {
    id: "n1",
    kind: "taken",
    med: "DemoMed A 500 mg",
    at: "8:00 AM",
    stamp: "8:02 AM",
  },
  { id: "n2", kind: "stock", med: "DemoMed C", count: 3, stamp: "7:30 AM" },
];

export function AppProvider({ children }) {
  const [lang, setLangState] = useState("en");
  const [largeText, setLargeText] = useState(false);
  const [doses, setDoses] = useState(initialDoses);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialNotifications.length);
  const [notifOpen, setNotifOpen] = useState(false);
  const [consent, setConsent] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const t = dictionaries[lang];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.classList.toggle("text-large", largeText);
  }, [lang, largeText]);

  const showToast = useCallback((message) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const setLang = useCallback(
    (next) => {
      setLangState(next);
      showToast(dictionaries[next].toasts.lang);
    },
    [showToast],
  );

  const toggleLang = useCallback(
    () => setLang(lang === "en" ? "hi" : "en"),
    [lang, setLang],
  );

  const toggleLargeText = useCallback(() => {
    setLargeText(!largeText);
    showToast(!largeText ? t.toasts.largeOn : t.toasts.largeOff);
  }, [largeText, showToast, t]);

  const updateDose = useCallback(
    (id, status) => {
      const dose = doses.find((d) => d.id === id);
      if (!dose) return;
      setDoses((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
      const label = `${dose.name} ${dose.strength}`;
      const messages = {
        taken: t.toasts.taken(label),
        snoozed: t.toasts.snoozed(label),
        skipped: t.toasts.skipped(label),
        upcoming: t.toasts.undone(label),
      };
      showToast(messages[status]);
      if (status === "taken") {
        setNotifications((prev) => [
          {
            id: `n-${id}-${Date.now()}`,
            kind: "taken",
            med: label,
            at: dose.time,
            stamp: dose.time,
          },
          ...prev,
        ]);
        setUnreadCount((c) => c + 1);
      }
    },
    [doses, showToast, t],
  );

  const toggleConsent = useCallback(() => {
    setConsent(!consent);
    showToast(consent ? t.toasts.consentOff : t.toasts.consentOn);
  }, [consent, showToast, t]);

  const value = useMemo(
    () => ({
      lang,
      t,
      setLang,
      toggleLang,
      largeText,
      toggleLargeText,
      doses,
      updateDose,
      takenCount: doses.filter((d) => d.status === "taken").length,
      notifications,
      unreadCount,
      markAllRead: () => setUnreadCount(0),
      notifOpen,
      setNotifOpen,
      consent,
      toggleConsent,
      toast,
    }),
    [
      lang,
      t,
      setLang,
      toggleLang,
      largeText,
      toggleLargeText,
      doses,
      updateDose,
      notifications,
      unreadCount,
      notifOpen,
      consent,
      toggleConsent,
      toast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
