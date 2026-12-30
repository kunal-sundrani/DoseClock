import {
  CalendarClock,
  ChartLine,
  FileUp,
  HeartHandshake,
  LayoutDashboard,
  Package,
  Settings,
  Stethoscope,
  Store,
  Wallet,
} from "lucide-react";

export const navGroups = [
  {
    id: "companion",
    label: { en: "Health Companion", hi: "स्वास्थ्य साथी" },
    items: [
      { href: "/overview", icon: LayoutDashboard, label: { en: "Overview", hi: "झलक" } },
      { href: "/upload", icon: FileUp, label: { en: "Upload & verify", hi: "अपलोड और जाँच" } },
      { href: "/reports", icon: ChartLine, label: { en: "Reports & trends", hi: "रिपोर्ट और रुझान" } },
      { href: "/schedules", icon: CalendarClock, label: { en: "Medicine schedules", hi: "दवा समय-सारणी" } },
    ],
  },
  {
    id: "care",
    label: { en: "Manage Care", hi: "देखभाल प्रबंधन" },
    items: [
      { href: "/stock", icon: Package, label: { en: "Medicine stock", hi: "दवा स्टॉक" } },
      { href: "/expenses", icon: Wallet, label: { en: "Expenses", hi: "खर्च" } },
      { href: "/pharmacy", icon: Store, label: { en: "Pharmacy", hi: "फ़ार्मेसी" } },
      { href: "/visits", icon: Stethoscope, label: { en: "Doctor visits", hi: "डॉक्टर विज़िट" } },
      { href: "/caregiver", icon: HeartHandshake, label: { en: "Caregiver", hi: "देखभालकर्ता" } },
      { href: "/settings", icon: Settings, label: { en: "Settings", hi: "सेटिंग्स" } },
    ],
  },
];

export const allNavItems = navGroups.flatMap((g) =>
  g.items.map((item) => ({ ...item, group: g.label })),
);
