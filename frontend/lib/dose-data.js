export const LOW_STOCK_DAYS = 7;
export const REFILL_TARGET_DAYS = 30;

export const initialMedicines = [
  {
    id: "a",
    name: "DemoMed A",
    strength: "500 mg",
    slot: "morning",
    time: "8:00 AM",
    instructions: { en: "1 tablet after breakfast", hi: "नाश्ते के बाद 1 गोली" },
    status: "taken",
    stock: 14,
    capacity: 30,
    perDay: 1,
    pricePerTablet: 4.5,
    expiry: { en: "Aug 2027", hi: "अगस्त 2027" },
    active: true,
  },
  {
    id: "c",
    name: "DemoMed C",
    strength: "100 mg",
    slot: "night",
    time: "8:00 PM",
    instructions: { en: "1 tablet post dinner", hi: "रात के खाने के बाद 1 गोली" },
    status: "skipped",
    stock: 3,
    capacity: 30,
    perDay: 1,
    pricePerTablet: 6,
    expiry: { en: "Mar 2027", hi: "मार्च 2027" },
    active: true,
  },
  {
    id: "b",
    name: "DemoMed B",
    strength: "250 mg",
    slot: "upcoming",
    time: "1:00 PM",
    startDate: { en: "7 Jan 2027", hi: "7 जनवरी 2027" },
    instructions: { en: "1 tablet with lunch", hi: "दोपहर के खाने के साथ 1 गोली" },
    status: "scheduled",
    stock: 6,
    capacity: 30,
    perDay: 1,
    pricePerTablet: 3.8,
    expiry: { en: "Nov 2027", hi: "नवंबर 2027" },
    active: false,
  },
];

export function coverageDays(med) {
  return Math.floor(med.stock / med.perDay);
}

export function needsRefill(med) {
  return coverageDays(med) < LOW_STOCK_DAYS;
}

export function quantityNeeded(med) {
  return Math.max(0, REFILL_TARGET_DAYS * med.perDay - med.stock);
}

export function refillCost(med) {
  return quantityNeeded(med) * med.pricePerTablet;
}

export function formatINR(value) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export const initialReports = [
  {
    id: "r1",
    title: { en: "Complete Blood Count", hi: "संपूर्ण रक्त गणना (CBC)" },
    date: { en: "14 Dec 2026", hi: "14 दिसंबर 2026" },
    type: "lab",
    summary: {
      en: "Haemoglobin 13.4 g/dL · WBC 7,200 /µL · values within the lab's reference range.",
      hi: "हीमोग्लोबिन 13.4 g/dL · WBC 7,200 /µL · मान लैब की संदर्भ सीमा में।",
    },
  },
  {
    id: "r2",
    title: { en: "HbA1c & Fasting Glucose", hi: "HbA1c और फास्टिंग ग्लूकोज़" },
    date: { en: "2 Dec 2026", hi: "2 दिसंबर 2026" },
    type: "lab",
    summary: {
      en: "HbA1c 6.4% · Fasting glucose 118 mg/dL, lower than the previous test.",
      hi: "HbA1c 6.4% · फास्टिंग ग्लूकोज़ 118 mg/dL, पिछली जाँच से कम।",
    },
  },
  {
    id: "r3",
    title: { en: "Prescription — Dr. Meera", hi: "पर्चा — डॉ. मीरा" },
    date: { en: "18 Nov 2026", hi: "18 नवंबर 2026" },
    type: "prescription",
    summary: {
      en: "DemoMed A 500 mg each morning · DemoMed C 100 mg at night.",
      hi: "DemoMed A 500 mg हर सुबह · DemoMed C 100 mg रात में।",
    },
  },
  {
    id: "r4",
    title: { en: "Lipid Profile", hi: "लिपिड प्रोफ़ाइल" },
    date: { en: "30 Oct 2026", hi: "30 अक्टूबर 2026" },
    type: "lab",
    summary: {
      en: "Total cholesterol 182 mg/dL · LDL 108 mg/dL · HDL 48 mg/dL.",
      hi: "कुल कोलेस्ट्रॉल 182 mg/dL · LDL 108 mg/dL · HDL 48 mg/dL।",
    },
  },
  {
    id: "r5",
    title: { en: "Blood Pressure Log CSV", hi: "ब्लड प्रेशर लॉग CSV" },
    date: { en: "22 Oct 2026", hi: "22 अक्टूबर 2026" },
    type: "csv",
    summary: {
      en: "14 home readings · average 132/84 mmHg.",
      hi: "घर पर 14 रीडिंग · औसत 132/84 mmHg।",
    },
  },
];

export const trendData = {
  "3M": [
    { label: "6 Oct", glucose: 126, systolic: 138 },
    { label: "20 Oct", glucose: 123, systolic: 137 },
    { label: "3 Nov", glucose: 124, systolic: 135 },
    { label: "17 Nov", glucose: 120, systolic: 133 },
    { label: "1 Dec", glucose: 118, systolic: 132 },
    { label: "15 Dec", glucose: 117, systolic: 131 },
  ],
  "6M": [
    { label: "Jul", glucose: 134, systolic: 142 },
    { label: "Aug", glucose: 131, systolic: 141 },
    { label: "Sep", glucose: 128, systolic: 138 },
    { label: "Oct", glucose: 125, systolic: 137 },
    { label: "Nov", glucose: 121, systolic: 133 },
    { label: "Dec", glucose: 118, systolic: 131 },
  ],
  "1Y": [
    { label: "Jan", glucose: 141, systolic: 146 },
    { label: "Feb", glucose: 139, systolic: 147 },
    { label: "Mar", glucose: 140, systolic: 144 },
    { label: "Apr", glucose: 137, systolic: 143 },
    { label: "May", glucose: 136, systolic: 144 },
    { label: "Jun", glucose: 135, systolic: 141 },
    { label: "Jul", glucose: 134, systolic: 142 },
    { label: "Aug", glucose: 131, systolic: 141 },
    { label: "Sep", glucose: 128, systolic: 138 },
    { label: "Oct", glucose: 125, systolic: 137 },
    { label: "Nov", glucose: 121, systolic: 133 },
    { label: "Dec", glucose: 118, systolic: 131 },
  ],
};

export const expenseCategories = {
  medicine: { en: "Medicine", hi: "दवा", color: "var(--chart-1)" },
  refill: { en: "Refill", hi: "रीफ़िल", color: "var(--chart-2)" },
  diagnostics: { en: "Diagnostics", hi: "जाँच", color: "var(--chart-3)" },
  consultation: { en: "Consultation", hi: "परामर्श", color: "var(--chart-4)" },
};

export const initialExpenses = [
  { id: "e1", item: "DemoMed A — 30 tablets", date: "20 Dec 2026", category: "medicine", amount: 135 },
  { id: "e2", item: "DemoMed C refill — 30 tablets", date: "12 Dec 2026", category: "refill", amount: 180 },
  { id: "e3", item: "HbA1c & fasting glucose test", date: "2 Dec 2026", category: "diagnostics", amount: 650 },
  { id: "e4", item: "Consultation — Dr. Meera (demo)", date: "18 Nov 2026", category: "consultation", amount: 500 },
  { id: "e5", item: "Lipid profile", date: "30 Oct 2026", category: "diagnostics", amount: 450 },
  { id: "e6", item: "DemoMed B starter pack", date: "28 Oct 2026", category: "medicine", amount: 114 },
];

export const pharmacies = [
  {
    id: "p1",
    name: "Apollo Demo Pharmacy",
    rating: 4.6,
    reviews: 312,
    address: "14 MG Road, Sector 3 (demo address)",
    hours: { en: "8:00 AM – 11:00 PM", hi: "सुबह 8:00 – रात 11:00" },
    distance: "0.6 km",
    price: 140,
    tag: null,
  },
  {
    id: "p2",
    name: "Jan Aushadhi Demo Kendra",
    rating: 4.4,
    reviews: 188,
    address: "Shop 7, Civic Centre Market (demo address)",
    hours: { en: "9:00 AM – 9:00 PM", hi: "सुबह 9:00 – रात 9:00" },
    distance: "1.1 km",
    price: 85,
    tag: { en: "Generic", hi: "जेनेरिक" },
  },
  {
    id: "p3",
    name: "City Care Chemists",
    rating: 4.2,
    reviews: 96,
    address: "Near City Hospital Gate 2 (demo address)",
    hours: { en: "Open 24 hours", hi: "24 घंटे खुला" },
    distance: "1.8 km",
    price: 152,
    tag: { en: "24 hours", hi: "24 घंटे" },
  },
];

export const initialAppointments = [
  {
    id: "v1",
    doctor: "Dr. Meera (demo)",
    clinic: "City Health Clinic",
    date: "11 Jan 2027",
    time: "10:30 AM",
    reason: "Quarterly sugar & BP review",
  },
];

export const initialNotifications = [
  {
    id: "n1",
    title: { en: "DemoMed A 500 mg marked Taken", hi: "DemoMed A 500 mg ली गई" },
    detail: { en: "Logged at 8:00 AM", hi: "सुबह 8:00 बजे दर्ज" },
    channel: "in-app",
    time: "8:02 AM",
    unread: true,
  },
  {
    id: "n2",
    title: { en: "DemoMed C stock alert: 3 tablets left", hi: "DemoMed C स्टॉक चेतावनी: 3 गोलियाँ बचीं" },
    detail: { en: "Refill within 3 days", hi: "3 दिनों में रीफ़िल करें" },
    channel: "in-app",
    time: "7:30 AM",
    unread: true,
  },
];

export const channelLabels = {
  email: { en: "Email", hi: "ईमेल" },
  sms: { en: "SMS", hi: "SMS" },
  whatsapp: { en: "WhatsApp", hi: "WhatsApp" },
  "in-app": { en: "In-app", hi: "ऐप में" },
};
