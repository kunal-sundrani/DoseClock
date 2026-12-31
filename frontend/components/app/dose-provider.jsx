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
import {
  api,
  capitalizeCategory,
  normalizeExpense,
  normalizeMedicine,
  normalizeReminder,
  normalizeReport,
  normalizeVisit,
} from "@/lib/api";
import {
  channelLabels,
  initialAppointments,
  initialExpenses,
  initialMedicines,
  initialNotifications,
  initialReports,
} from "@/lib/dose-data";

const DoseContext = createContext(null);

let idCounter = 0;
function makeId(prefix) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

function nowStamp() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function DoseProvider({ children }) {
  const [lang, setLang] = useState("en");
  const [largeText, setLargeText] = useState(false);
  const [medicines, setMedicines] = useState(() => initialMedicines.map(normalizeMedicine));
  const [reports, setReports] = useState(initialReports);
  const [expenses, setExpenses] = useState(initialExpenses);
  const [appointments, setAppointments] = useState(initialAppointments);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [caregiverSummary, setCaregiverSummary] = useState(null);
  const [consent, setConsentState] = useState(true);
  const [channels, setChannels] = useState({
    email: true,
    sms: false,
    whatsapp: true,
    "in-app": true,
  });
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const retryTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const syncInFlightRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("text-large", largeText);
    return () => root.classList.remove("text-large");
  }, [largeText]);

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [lang]);

  const tr = useCallback((en, hi) => (lang === "hi" && hi ? hi : en), [lang]);
  const pick = useCallback(
    (value) =>
      value && typeof value === "object" ? value[lang] ?? value.en : value,
    [lang],
  );

  const showToast = useCallback((message, tone = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ id: makeId("t"), message, tone });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const pushNotification = useCallback((entry) => {
    setNotifications((list) => [
      { id: makeId("n"), time: nowStamp(), unread: true, channel: "in-app", ...entry },
      ...list,
    ]);
  }, []);

  const refreshReminders = useCallback(async () => {
    try {
      const data = await api.getReminders();
      if (Array.isArray(data)) {
        setNotifications((prev) => {
          const readIds = new Set(prev.filter((n) => !n.unread).map((n) => n.id));
          return data.map((r) => {
            const normalized = normalizeReminder(r);
            return readIds.has(normalized.id) ? { ...normalized, unread: false } : normalized;
          });
        });
      }
    } catch {
      // keep existing notifications when offline
    }
  }, []);

  const refreshCaregiverSummary = useCallback(async () => {
    try {
      const summary = await api.getCaregiverSummary();
      setCaregiverSummary(summary);
      if (typeof summary?.consentGranted === "boolean") {
        setConsentState(summary.consentGranted);
      }
      return summary;
    } catch {
      return null;
    }
  }, []);

  const syncFromBackendRef = useRef(null);

  const scheduleReconnect = useCallback(() => {
    clearTimeout(retryTimerRef.current);
    retryTimerRef.current = setTimeout(() => {
      if (mountedRef.current && syncFromBackendRef.current) {
        syncFromBackendRef.current(true);
      }
    }, 3000);
  }, []);

  const markBackendUnreachable = useCallback(() => {
    setIsLive(false);
    setApiError(
      `Backend unreachable at ${api.baseUrl}. Showing synthetic local demo data.`,
    );
    scheduleReconnect();
  }, [scheduleReconnect]);

  const syncFromBackend = useCallback(
    async (isRetry = false) => {
      if (syncInFlightRef.current) return false;
      syncInFlightRef.current = true;
      if (!isRetry) setLoading(true);
      try {
        const [medsRes, repsRes, expsRes, visitsRes, remsRes, careRes] = await Promise.all([
          api.getMedicines(),
          api.getReports(),
          api.getExpenses(),
          api.getVisits(),
          api.getReminders(),
          api.getCaregiverSummary(),
        ]);
        if (!mountedRef.current) return false;

        if (Array.isArray(medsRes) && medsRes.length > 0) {
          setMedicines(medsRes.map(normalizeMedicine));
        }
        if (Array.isArray(repsRes)) {
          setReports(repsRes.map(normalizeReport));
        }
        if (Array.isArray(expsRes)) {
          setExpenses(expsRes.map(normalizeExpense).reverse());
        }
        if (Array.isArray(visitsRes)) {
          setAppointments(visitsRes.map(normalizeVisit));
        }
        if (Array.isArray(remsRes)) {
          setNotifications(remsRes.map(normalizeReminder));
        }
        if (careRes) {
          setCaregiverSummary(careRes);
          if (typeof careRes.consentGranted === "boolean") {
            setConsentState(careRes.consentGranted);
          }
        }
        clearTimeout(retryTimerRef.current);
        setIsLive(true);
        setApiError("");
        return true;
      } catch {
        if (!mountedRef.current) return false;
        markBackendUnreachable();
        return false;
      } finally {
        syncInFlightRef.current = false;
        if (mountedRef.current && !isRetry) setLoading(false);
      }
    },
    [markBackendUnreachable],
  );

  syncFromBackendRef.current = syncFromBackend;

  const retryConnection = useCallback(() => {
    clearTimeout(retryTimerRef.current);
    return syncFromBackend(true);
  }, [syncFromBackend]);

  useEffect(() => {
    mountedRef.current = true;
    syncFromBackend(false);
    return () => {
      mountedRef.current = false;
      clearTimeout(retryTimerRef.current);
    };
  }, [syncFromBackend]);

  const addMedicine = useCallback(
    async (medicineInput) => {
      const payload = {
        name: medicineInput.name.trim(),
        strength: (medicineInput.strength || "").trim(),
        doseLabel: (medicineInput.doseLabel || "1 tablet").trim(),
        tabletsPerDose: Number(medicineInput.tabletsPerDose || 1),
        scheduleTime: (medicineInput.scheduleTime || "8:00 AM").trim(),
        period: medicineInput.period || "Morning",
        status: medicineInput.active === false ? "upcoming" : "pending",
        active: medicineInput.active !== false,
        availableTablets: Number(medicineInput.availableTablets ?? 0),
        unitPrice: Number(medicineInput.unitPrice ?? 0),
        expiryDate: medicineInput.expiryDate || null,
        startNote: medicineInput.startNote ? medicineInput.startNote.trim() : null,
      };
      if (isLive) {
        try {
          const saved = await api.createMedicine(payload);
          const normalized = normalizeMedicine(saved);
          setMedicines((list) => [...list, normalized]);
          await refreshCaregiverSummary();
          showToast(tr(`${normalized.name} added`, `${normalized.name} जोड़ी गई`));
          return { ok: true, medicine: normalized };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not add medicine.", "दवा जोड़ी नहीं जा सकी।"), "warning");
          return { ok: false, error: err.message };
        }
      }
      const normalized = normalizeMedicine({ id: makeId("m"), ...payload });
      setMedicines((list) => [...list, normalized]);
      showToast(tr(`${normalized.name} added (demo)`, `${normalized.name} जोड़ी गई (डेमो)`));
      return { ok: true, medicine: normalized };
    },
    [isLive, markBackendUnreachable, refreshCaregiverSummary, showToast, tr],
  );

  const updateMedicine = useCallback(
    async (id, medicineInput) => {
      const existing = medicines.find((m) => m.id === id);
      if (!existing) return { ok: false };
      const nextActive =
        medicineInput.active !== undefined ? Boolean(medicineInput.active) : existing.active;
      const nextStatus = !nextActive
        ? "upcoming"
        : existing.status === "scheduled"
          ? "pending"
          : existing.status;
      const payload = {
        name: medicineInput.name.trim(),
        strength: (medicineInput.strength ?? existing.strength).trim(),
        doseLabel: (medicineInput.doseLabel ?? existing.doseLabel ?? "1 tablet").trim(),
        tabletsPerDose: Number(medicineInput.tabletsPerDose ?? existing.perDay ?? 1),
        scheduleTime: (medicineInput.scheduleTime ?? existing.scheduleTime ?? existing.time).trim(),
        period: medicineInput.period ?? existing.period ?? "Morning",
        status: nextStatus,
        active: nextActive,
        availableTablets: Number(medicineInput.availableTablets ?? existing.stock ?? 0),
        unitPrice: Number(medicineInput.unitPrice ?? existing.pricePerTablet ?? 0),
        expiryDate: medicineInput.expiryDate ?? existing.expiryDate ?? null,
        startNote: medicineInput.startNote !== undefined ? (medicineInput.startNote || null) : existing.startNote,
      };
      if (isLive && typeof id === "number") {
        try {
          const saved = await api.updateMedicine(id, payload);
          const normalized = normalizeMedicine(saved);
          setMedicines((list) => list.map((m) => (m.id === id ? normalized : m)));
          await refreshCaregiverSummary();
          showToast(tr(`${normalized.name} updated`, `${normalized.name} अपडेट की गई`));
          return { ok: true, medicine: normalized };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not update medicine.", "दवा अपडेट नहीं हो सकी।"), "warning");
          return { ok: false, error: err.message };
        }
      }
      const normalized = normalizeMedicine({ ...existing, ...payload, id });
      setMedicines((list) => list.map((m) => (m.id === id ? normalized : m)));
      showToast(tr(`${normalized.name} updated (demo)`, `${normalized.name} अपडेट की गई (डेमो)`));
      return { ok: true, medicine: normalized };
    },
    [isLive, markBackendUnreachable, medicines, refreshCaregiverSummary, showToast, tr],
  );

  const setDoseStatus = useCallback(
    async (id, next) => {
      const med = medicines.find((m) => m.id === id);
      if (!med || med.status === next) return;
      const label = `${med.name} ${med.strength}`;

      if (next === "taken" && med.stock <= 0) {
        showToast(
          tr(`${med.name} is out of stock — refill first`, `${med.name} का स्टॉक खत्म — पहले रीफ़िल करें`),
          "warning",
        );
        return;
      }

      const prevMedicines = medicines;
      let delta = 0;
      if (next === "taken") delta = -med.perDay;
      else if (med.status === "taken") delta = med.perDay;

      // Optimistic update
      setMedicines((list) =>
        list.map((m) =>
          m.id === id ? { ...m, status: next, stock: Math.max(0, m.stock + delta) } : m,
        ),
      );

      if (isLive && typeof id === "number") {
        try {
          const updated = await api.updateMedicineStatus(id, next);
          setMedicines((list) =>
            list.map((m) => (m.id === id ? normalizeMedicine(updated) : m)),
          );
          await refreshCaregiverSummary();
        } catch (err) {
          setMedicines(prevMedicines);
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not update dose status.", "खुराक की स्थिति अपडेट नहीं हो सकी।"), "warning");
          return;
        }
      }

      const messages = {
        taken: {
          en: `${label} marked Taken · ${med.perDay} tablet deducted`,
          hi: `${label} ली गई · ${med.perDay} गोली घटाई गई`,
          tone: "success",
        },
        skipped: {
          en: `${label} skipped · stock unchanged`,
          hi: `${label} छोड़ी गई · स्टॉक नहीं बदला`,
          tone: "warning",
        },
        snoozed: {
          en: `${label} snoozed for 15 minutes · stock unchanged`,
          hi: `${label} 15 मिनट के लिए स्थगित · स्टॉक नहीं बदला`,
          tone: "info",
        },
        pending: {
          en: `${label} reset to pending${delta > 0 ? ` · ${med.perDay} tablet restored` : ""}`,
          hi: `${label} फिर से बाकी${delta > 0 ? ` · ${med.perDay} गोली वापस जोड़ी गई` : ""}`,
          tone: "info",
        },
      };
      const msg = messages[next] ?? messages.pending;
      showToast(tr(msg.en, msg.hi), msg.tone);
      if (next !== "pending") {
        pushNotification({
          title: { en: msg.en, hi: msg.hi },
          detail: { en: `Scheduled ${med.time}`, hi: `निर्धारित समय ${med.time}` },
        });
      }
    },
    [isLive, medicines, pushNotification, refreshCaregiverSummary, showToast, tr],
  );

  const refill = useCallback(
    async (id, amount = 10) => {
      const med = medicines.find((m) => m.id === id);
      if (!med) return;

      if (isLive && typeof id === "number") {
        try {
          const res = await api.refillMedicine(id, amount);
          if (res?.medicine) {
            setMedicines((list) =>
              list.map((m) => (m.id === id ? normalizeMedicine(res.medicine) : m)),
            );
          }
          if (res?.expense) {
            setExpenses((list) => [normalizeExpense(res.expense), ...list]);
          }
          if (res?.reminderLog) {
            setNotifications((list) => [normalizeReminder(res.reminderLog), ...list]);
          }
          await refreshCaregiverSummary();
          showToast(
            tr(`${med.name} refilled · +${amount} tablets`, `${med.name} रीफ़िल · +${amount} गोलियाँ`),
          );
          return;
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Refill failed.", "रीफ़िल विफल रहा।"), "warning");
          return;
        }
      }

      setMedicines((list) =>
        list.map((m) => (m.id === id ? { ...m, stock: m.stock + amount } : m)),
      );
      showToast(
        tr(`${med.name} refilled · +${amount} tablets`, `${med.name} रीफ़िल · +${amount} गोलियाँ`),
      );
    },
    [isLive, markBackendUnreachable, medicines, refreshCaregiverSummary, showToast, tr],
  );

  const setStock = useCallback(
    async (id, value) => {
      const med = medicines.find((m) => m.id === id);
      if (!med) return;

      if (isLive && typeof id === "number") {
        try {
          const updated = await api.updateMedicineStock(id, value);
          setMedicines((list) =>
            list.map((m) => (m.id === id ? normalizeMedicine(updated) : m)),
          );
          await refreshCaregiverSummary();
          showToast(
            tr(`${med.name} stock updated to ${value} tablets`, `${med.name} स्टॉक ${value} गोलियाँ किया गया`),
          );
          return;
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Stock update failed.", "स्टॉक अपडेट विफल रहा।"), "warning");
          return;
        }
      }

      setMedicines((list) =>
        list.map((m) => (m.id === id ? { ...m, stock: value } : m)),
      );
      showToast(
        tr(`${med.name} stock updated to ${value} tablets`, `${med.name} स्टॉक ${value} गोलियाँ किया गया`),
      );
    },
    [isLive, markBackendUnreachable, medicines, refreshCaregiverSummary, showToast, tr],
  );

  const setConsent = useCallback(
    async (granted) => {
      setConsentState(granted);
      if (isLive) {
        try {
          const res = await api.updateCaregiverConsent(granted);
          if (typeof res?.consentGranted === "boolean") {
            setConsentState(res.consentGranted);
          }
          await Promise.all([refreshCaregiverSummary(), refreshReminders()]);
          return;
        } catch (err) {
          setConsentState(!granted);
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not update consent.", "सहमति अपडेट नहीं हो सकी।"), "warning");
          return;
        }
      }
      setCaregiverSummary(
        granted
          ? { consentGranted: true }
          : { consentGranted: false, message: "Caregiver access is paused by the patient." },
      );
    },
    [isLive, markBackendUnreachable, refreshCaregiverSummary, refreshReminders, showToast, tr],
  );

  const addExpense = useCallback(
    async (expense) => {
      if (isLive) {
        try {
          const saved = await api.createExpense({
            date: expense.isoDate || todayIso(),
            item: expense.item,
            category: capitalizeCategory(expense.category),
            amount: expense.amount,
          });
          setExpenses((list) => [normalizeExpense(saved), ...list]);
          return { ok: true };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not save expense.", "खर्च सहेजा नहीं जा सका।"), "warning");
          return { ok: false, error: err.message };
        }
      }
      setExpenses((list) => [{ id: makeId("e"), ...expense }, ...list]);
      return { ok: true };
    },
    [isLive, markBackendUnreachable, showToast, tr],
  );

  const addAppointment = useCallback(
    async (appointment) => {
      if (isLive) {
        try {
          const saved = await api.createVisit({
            doctorName: appointment.doctor,
            clinicName: appointment.clinic,
            visitDate: appointment.isoDate || todayIso(),
            visitTime: appointment.time,
            visitType: appointment.reason || "Follow-up consultation",
            status: "Scheduled",
          });
          setAppointments((list) => [...list, normalizeVisit(saved)]);
          return { ok: true };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not save appointment.", "अपॉइंटमेंट सहेजा नहीं जा सका।"), "warning");
          return { ok: false, error: err.message };
        }
      }
      setAppointments((list) => [...list, { id: makeId("v"), ...appointment }]);
      return { ok: true };
    },
    [isLive, markBackendUnreachable, showToast, tr],
  );

  const addReport = useCallback(
    async (report) => {
      if (isLive) {
        try {
          const saved = await api.createReport({
            title: typeof report.title === "string" ? report.title : report.title.en,
            reportDate: report.isoDate || todayIso(),
            docType: report.docType || (report.type === "prescription" ? "Prescription" : "Lab report"),
            status: report.status || "Verified",
            summary: typeof report.summary === "string" ? report.summary : report.summary.en,
          });
          setReports((list) => [normalizeReport(saved), ...list]);
          return { ok: true, data: saved };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not save report.", "रिपोर्ट सहेजी नहीं जा सकी।"), "warning");
          return { ok: false, error: err.message };
        }
      }
      setReports((list) => [{ id: makeId("r"), ...report }, ...list]);
      return { ok: true };
    },
    [isLive, markBackendUnreachable, showToast, tr],
  );

  const fetchVisitQuestions = useCallback(async () => {
    if (isLive) {
      try {
        return await api.getVisitQuestions();
      } catch (err) {
        if (err?.isNetworkError) markBackendUnreachable();
        return null;
      }
    }
    return null;
  }, [isLive, markBackendUnreachable]);

  const sendTestReminderLog = useCallback(
    async (enabledKeys, customMessage) => {
      const channelNames = enabledKeys.map((k) => channelLabels[k]?.en || k).join(", ");
      if (isLive) {
        try {
          const saved = await api.sendTestReminder({
            channels: channelNames,
            message: customMessage || `Test reminder via ${channelNames} for Kunal Sundrani (demo).`,
          });
          setNotifications((list) => [normalizeReminder(saved), ...list]);
          return { ok: true };
        } catch (err) {
          if (err?.isNetworkError) markBackendUnreachable();
          showToast(err.message || tr("Could not log test reminder.", "टेस्ट रिमाइंडर दर्ज नहीं हो सका।"), "warning");
          return { ok: false };
        }
      }
      enabledKeys.forEach((key) =>
        pushNotification({
          channel: key,
          title: {
            en: customMessage || "Test reminder: time for DemoMed C 100 mg",
            hi: "टेस्ट रिमाइंडर: DemoMed C 100 mg का समय",
          },
          detail: {
            en: `via ${channelLabels[key]?.en || key} (simulated)`,
            hi: `${channelLabels[key]?.hi || key} द्वारा (सिम्युलेटेड)`,
          },
        }),
      );
      return { ok: true };
    },
    [isLive, markBackendUnreachable, pushNotification, showToast, tr],
  );

  const toggleChannel = useCallback((key) => {
    setChannels((c) => ({ ...c, [key]: !c[key] }));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((list) => list.map((n) => ({ ...n, unread: false })));
  }, []);

  const clearNotifications = useCallback(() => setNotifications([]), []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      largeText,
      setLargeText,
      tr,
      pick,
      loading,
      isLive,
      apiError,
      retryConnection,
      medicines,
      addMedicine,
      updateMedicine,
      setDoseStatus,
      refill,
      setStock,
      reports,
      addReport,
      expenses,
      addExpense,
      appointments,
      addAppointment,
      fetchVisitQuestions,
      notifications,
      pushNotification,
      refreshReminders,
      sendTestReminderLog,
      markAllRead,
      clearNotifications,
      caregiverSummary,
      refreshCaregiverSummary,
      consent,
      setConsent,
      channels,
      toggleChannel,
      toast,
      showToast,
      dismissToast: () => setToast(null),
    }),
    [
      lang,
      largeText,
      tr,
      pick,
      loading,
      isLive,
      apiError,
      retryConnection,
      medicines,
      addMedicine,
      updateMedicine,
      setDoseStatus,
      refill,
      setStock,
      reports,
      addReport,
      expenses,
      addExpense,
      appointments,
      addAppointment,
      fetchVisitQuestions,
      notifications,
      pushNotification,
      refreshReminders,
      sendTestReminderLog,
      markAllRead,
      clearNotifications,
      caregiverSummary,
      refreshCaregiverSummary,
      consent,
      setConsent,
      channels,
      toggleChannel,
      toast,
      showToast,
    ],
  );

  return <DoseContext.Provider value={value}>{children}</DoseContext.Provider>;
}

export function useDose() {
  const ctx = useContext(DoseContext);
  if (!ctx) throw new Error("useDose must be used inside DoseProvider");
  return ctx;
}
