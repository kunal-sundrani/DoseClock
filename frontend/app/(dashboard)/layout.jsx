import { AppShell } from "@/components/app/app-shell";

export const metadata = {
  title: {
    default: "Overview · DoseClock",
    template: "%s · DoseClock",
  },
  description:
    "DoseClock app — track medicines, verify reports, manage stock, expenses, visits and caregiver access. Synthetic demo.",
};

export const viewport = {
  themeColor: "#0d3b37",
};

export default function DashboardLayout({ children }) {
  return <AppShell>{children}</AppShell>;
}
