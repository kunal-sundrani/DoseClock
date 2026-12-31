const rawBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api").replace(/\/+$/, "");
const API_BASE = rawBase.endsWith("/api") ? rawBase : `${rawBase}/api`;
const REQUEST_TIMEOUT_MS = 8000;

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: options.signal || AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
  } catch (cause) {
    const err = new Error(`Backend unreachable at ${API_BASE}`);
    err.isNetworkError = true;
    err.cause = cause;
    throw err;
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
      else if (data?.message) message = data.message;
    } catch {
      // ignore non-JSON error bodies
    }
    const err = new Error(message);
    err.status = res.status;
    err.isNetworkError = res.status >= 502 && res.status <= 504;
    throw err;
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  baseUrl: API_BASE,

  health: () => request("/health"),

  // Medicines
  getMedicines: () => request("/medicines"),
  createMedicine: (medicine) =>
    request("/medicines", {
      method: "POST",
      body: JSON.stringify(medicine),
    }),
  updateMedicine: (id, medicine) =>
    request(`/medicines/${id}`, {
      method: "PUT",
      body: JSON.stringify(medicine),
    }),
  updateMedicineStatus: (id, status) =>
    request(`/medicines/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  updateMedicineStock: (id, availableTablets) =>
    request(`/medicines/${id}/stock`, {
      method: "PATCH",
      body: JSON.stringify({ availableTablets }),
    }),
  refillMedicine: (id, quantity = 10) =>
    request(`/medicines/${id}/refill`, {
      method: "POST",
      body: JSON.stringify({ quantity }),
    }),

  // Caregiver
  getCaregiverSummary: () => request("/caregiver/summary"),
  updateCaregiverConsent: (consentGranted) =>
    request("/caregiver/consent", {
      method: "PATCH",
      body: JSON.stringify({ consentGranted }),
    }),

  // Reports
  getReports: () => request("/reports"),
  createReport: (report) =>
    request("/reports", {
      method: "POST",
      body: JSON.stringify(report),
    }),

  // Expenses
  getExpenses: () => request("/expenses"),
  createExpense: (expense) =>
    request("/expenses", {
      method: "POST",
      body: JSON.stringify(expense),
    }),

  // Visits
  getVisits: () => request("/visits"),
  createVisit: (visit) =>
    request("/visits", {
      method: "POST",
      body: JSON.stringify(visit),
    }),
  getVisitQuestions: () => request("/visits/questions"),

  // Reminders
  getReminders: () => request("/reminders"),
  sendTestReminder: (payload = {}) =>
    request("/reminders/test", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// --- Normalizers between Spring Boot DTOs and UI state ---

function formatMonthYear(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export function formatDisplayDate(iso) {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatTimeStamp(isoDateTime) {
  if (!isoDateTime) {
    return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  }
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return String(isoDateTime);
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/**
 * Single source of truth for normalizing medicine payloads from the backend
 * (or fallback demo objects) so no component ever sees `undefined` labels.
 */
export function normalizeMedicine(m) {
  if (!m || typeof m !== "object") {
    return {
      id: "unknown",
      name: "Unnamed medicine",
      strength: "",
      doseLabel: "1 tablet",
      scheduleTime: "8:00 AM",
      time: "8:00 AM",
      period: "Morning",
      slot: "morning",
      instructions: { en: "1 tablet", hi: "1 गोली" },
      startNote: null,
      startDate: { en: "Upcoming", hi: "आगामी" },
      status: "pending",
      availableTablets: 0,
      stock: 0,
      capacity: 30,
      tabletsPerDose: 1,
      perDay: 1,
      unitPrice: 8,
      pricePerTablet: 8,
      expiryDate: null,
      expiry: { en: "—", hi: "—" },
      active: true,
    };
  }

  const name = (m.name ?? m.medicineName ?? "").toString().trim() || "Unnamed medicine";
  const strength = (m.strength ?? "").toString().trim();
  const rawPeriod = (m.period ?? m.slot ?? "Morning").toString().trim();
  const lowerPeriod = rawPeriod.toLowerCase();
  const slot = lowerPeriod === "night" ? "night" : lowerPeriod === "upcoming" ? "upcoming" : "morning";
  const period = slot === "night" ? "Night" : slot === "upcoming" ? "Upcoming" : "Morning";

  const rawStatus = (m.status ?? "pending").toString().trim().toLowerCase();
  const status = rawStatus === "upcoming" ? "scheduled" : rawStatus;

  const scheduleTime = (m.scheduleTime ?? m.time ?? "").toString().trim() || "8:00 AM";

  const stockRaw = m.availableTablets ?? m.stock ?? 0;
  const stock = Number.isFinite(Number(stockRaw)) ? Math.max(0, Number(stockRaw)) : 0;

  const perDayRaw = m.tabletsPerDose ?? m.perDay ?? 1;
  const perDay = Number.isFinite(Number(perDayRaw)) && Number(perDayRaw) > 0 ? Number(perDayRaw) : 1;

  const priceRaw = m.unitPrice ?? m.pricePerTablet ?? 8;
  const pricePerTablet = Number.isFinite(Number(priceRaw)) ? Number(priceRaw) : 8;

  const expiryDate = m.expiryDate ?? null;
  const expiryText =
    typeof m.expiry === "string"
      ? m.expiry
      : m.expiry && typeof m.expiry === "object"
        ? m.expiry.en || "—"
        : formatMonthYear(expiryDate);
  const expiryHi =
    m.expiry && typeof m.expiry === "object" && m.expiry.hi ? m.expiry.hi : expiryText;

  const doseLabel =
    (m.doseLabel ?? "").toString().trim() ||
    (typeof m.instructions === "string" ? m.instructions : m.instructions?.en) ||
    `${perDay} tablet`;
  const doseHi =
    m.instructions && typeof m.instructions === "object" && m.instructions.hi
      ? m.instructions.hi
      : doseLabel;

  const startNote = (m.startNote ?? "").toString().trim() || null;
  const startText =
    startNote ||
    (typeof m.startDate === "string" ? m.startDate : m.startDate?.en) ||
    "Upcoming";
  const startHi =
    startNote ||
    (m.startDate && typeof m.startDate === "object" && m.startDate.hi
      ? m.startDate.hi
      : "आगामी");

  return {
    id: m.id,
    name,
    strength,
    doseLabel,
    scheduleTime,
    time: scheduleTime,
    period,
    slot,
    instructions: { en: doseLabel, hi: doseHi },
    startNote,
    startDate: { en: startText, hi: startHi },
    status,
    availableTablets: stock,
    stock,
    capacity: Math.max(30, stock),
    tabletsPerDose: perDay,
    perDay,
    unitPrice: pricePerTablet,
    pricePerTablet,
    expiryDate,
    expiry: { en: expiryText, hi: expiryHi },
    active: m.active !== undefined ? Boolean(m.active) : status !== "scheduled",
  };
}

export function normalizeReport(r) {
  const docType = (r.docType || "Lab report").toLowerCase();
  const titleText = (r.title || "Report").toString().trim();
  const isCsv = titleText.toLowerCase().includes("csv");
  const type = docType.includes("prescription") ? "prescription" : isCsv ? "csv" : "lab";
  const dateText = formatDisplayDate(r.reportDate);
  const summaryText = (r.summary || "").toString();

  return {
    id: r.id,
    title: { en: titleText, hi: titleText },
    date: { en: dateText, hi: dateText },
    type,
    status: r.status || "Verified",
    summary: { en: summaryText, hi: summaryText },
  };
}

export function normalizeExpense(e) {
  const rawCat = (e.category || "Medicine").toLowerCase();
  const category = ["medicine", "refill", "diagnostics", "consultation"].includes(rawCat)
    ? rawCat
    : "medicine";
  return {
    id: e.id,
    item: (e.item || "Expense").toString(),
    date: formatDisplayDate(e.date),
    category,
    amount: Number(e.amount ?? 0),
  };
}

export function normalizeVisit(v) {
  return {
    id: v.id,
    doctor: v.doctorName || "Doctor (demo)",
    clinic: v.clinicName || "Clinic",
    date: formatDisplayDate(v.visitDate),
    time: v.visitTime || "",
    reason: v.visitType || "",
    status: v.status || "Scheduled",
  };
}

export function normalizeReminder(r) {
  const channelsRaw = String(r.channels || "In-app");
  const first = channelsRaw.split(",")[0]?.trim().toLowerCase() || "in-app";
  const channel = ["email", "sms", "whatsapp", "in-app"].includes(first) ? first : "in-app";
  const tag = r.tag || "Simulated";
  return {
    id: r.id,
    title: { en: r.message || "Simulated reminder", hi: r.message || "सिम्युलेटेड रिमाइंडर" },
    detail: {
      en: `via ${channelsRaw} (${tag})`,
      hi: `${channelsRaw} द्वारा (${tag})`,
    },
    channel,
    tag,
    time: formatTimeStamp(r.createdAt),
    unread: true,
  };
}

export function capitalizeCategory(key) {
  const map = {
    medicine: "Medicine",
    refill: "Refill",
    diagnostics: "Diagnostics",
    consultation: "Consultation",
  };
  return map[key] || "Medicine";
}
