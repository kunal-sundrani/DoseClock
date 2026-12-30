import { AppProvider } from "@/components/doseclock/app-provider";
import { DailyOverview } from "@/components/doseclock/daily-overview";
import { Hero } from "@/components/doseclock/hero";
import { InclusiveFeatures } from "@/components/doseclock/inclusive-features";
import { ManageCare } from "@/components/doseclock/manage-care";
import { SiteFooter, Toast } from "@/components/doseclock/site-footer";
import { SiteHeader } from "@/components/doseclock/site-header";

export default function Page() {
  return (
    <AppProvider>
      <SiteHeader />
      <main>
        <Hero />
        <DailyOverview />
        <ManageCare />
        <InclusiveFeatures />
      </main>
      <SiteFooter />
      <Toast />
    </AppProvider>
  );
}
