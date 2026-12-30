"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChartLine,
  ClipboardList,
  FileText,
  FileUp,
  Package,
  Pill,
  RefreshCw,
  Stethoscope,
  TriangleAlert,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { coverageDays, needsRefill, trendData } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { MedicineRow } from "../medicine-row";
import { Badge, Button, ButtonLink, Card, CardHeader, KpiCard, ProgressBar } from "../ui";

function AdherenceRing({ taken, total }) {
  const { tr } = useDose();
  const r = 52;
  const circ = 2 * Math.PI * r;
  const pct = total ? Math.round((taken / total) * 100) : 0;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex size-40 shrink-0 items-center justify-center">
      <svg viewBox="0 0 120 120" className="size-40 -rotate-90" role="img" aria-label={tr(`${pct}% adherence today`, `आज ${pct}% पालन`)}>
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-sidebar-foreground/15" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          stroke="#6ee7b7"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="dc-ring-progress"
          style={{ "--ring-circ": circ }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold tracking-tight text-sidebar-foreground">{pct}%</span>
        <span className="text-xs font-medium text-sidebar-muted">
          {tr(`${taken} of ${total} taken today`, `आज ${total} में से ${taken} ली गई`)}
        </span>
      </div>
    </div>
  );
}

export function OverviewPage() {
  const { tr, pick, medicines, reports, appointments, refill } = useDose();
  const active = medicines.filter((m) => m.active);
  const taken = active.filter((m) => m.status === "taken").length;
  const lowStock = medicines.filter(needsRefill);
  const upcomingMed = medicines.find((m) => m.status === "scheduled");
  const nextVisit = appointments[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            {tr("Good morning, Kunal", "सुप्रभात, कुणाल")}
          </h1>
          <p className="leading-relaxed text-muted-foreground">
            {tr(
              "Here's your health and medicine overview for 28 Dec 2026.",
              "28 दिसंबर 2026 के लिए आपकी सेहत और दवाओं की झलक।",
            )}
          </p>
        </div>
        <ButtonLink href="/upload">
          <FileUp aria-hidden="true" />
          {tr("Upload report", "रिपोर्ट अपलोड करें")}
        </ButtonLink>
      </div>

      <section className="flex flex-col items-start gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-sidebar via-sidebar to-primary p-6 text-sidebar-foreground md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex max-w-lg flex-col gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
            {tr("Your daily care", "आपकी रोज़ की देखभाल")}
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">
            {tr("Stay on top of your health.", "अपनी सेहत पर नज़र रखें।")}
          </h2>
          <p className="leading-relaxed text-sidebar-muted text-pretty">
            {tr(
              "Log each dose as you take it. Your stock, reminders and caregiver summary update automatically.",
              "हर खुराक लेते ही दर्ज करें। आपका स्टॉक, रिमाइंडर और देखभालकर्ता सारांश अपने-आप अपडेट होते हैं।",
            )}
          </p>
          <ButtonLink href="/schedules" variant="light" className="mt-1 self-start">
            <Pill aria-hidden="true" />
            {tr("View today's medicines", "आज की दवाएँ देखें")}
          </ButtonLink>
        </div>
        <AdherenceRing taken={taken} total={active.length} />
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Pill}
          label={tr("Medicines taken", "ली गई दवाएँ")}
          value={`${taken}/${active.length}`}
          hint={tr("Today", "आज")}
          href="/schedules"
        />
        <KpiCard
          icon={FileText}
          label={tr("Verified reports", "सत्यापित रिपोर्ट")}
          value={reports.length}
          hint={tr("All reviewed by you", "सभी आपने जाँचीं")}
          href="/reports"
          tone="success"
        />
        <KpiCard
          icon={TriangleAlert}
          label={tr("Stock alerts", "स्टॉक चेतावनी")}
          value={lowStock.length}
          hint={tr("Under 7 days left", "7 दिन से कम बचा")}
          href="/stock"
          tone="warning"
        />
        <KpiCard
          icon={CalendarDays}
          label={tr("Next doctor visit", "अगली डॉक्टर विज़िट")}
          value={nextVisit ? `${nextVisit.date.replace(" 2027", "")} · ${nextVisit.time}` : "—"}
          hint={nextVisit ? nextVisit.doctor : ""}
          href="/visits"
          tone="info"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="flex flex-col gap-4 p-5 lg:col-span-3">
          <CardHeader
            icon={Pill}
            title={tr("Today's medicines", "आज की दवाएँ")}
            subtitle={tr("Only Taken deducts a tablet from stock.", "केवल 'ली गई' से स्टॉक घटता है।")}
            action={<Badge tone="primary">{`${taken}/${active.length}`}</Badge>}
          />
          <ProgressBar value={taken} max={active.length} label={tr("Today's progress", "आज की प्रगति")} />
          <ul className="flex flex-col gap-3">
            {active.map((m) => (
              <MedicineRow key={m.id} med={m} />
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col gap-4 p-5 lg:col-span-2">
          <CardHeader icon={CalendarDays} title={tr("Upcoming care", "आगे की देखभाल")} />
          <ul className="flex flex-col gap-3">
            {nextVisit && (
              <li className="flex items-start gap-3 rounded-xl border border-border p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info">
                  <Stethoscope className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="font-semibold">{nextVisit.doctor}</p>
                  <p className="text-sm text-muted-foreground">
                    {nextVisit.date} · {nextVisit.time}
                  </p>
                  <p className="text-xs text-muted-foreground">{nextVisit.clinic}</p>
                </div>
              </li>
            )}
            {upcomingMed && (
              <li className="flex items-start gap-3 rounded-xl border border-border p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <Pill className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="font-semibold">
                    {upcomingMed.name} {upcomingMed.strength}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {tr(`Starts ${pick(upcomingMed.startDate)}`, `${pick(upcomingMed.startDate)} से शुरू`)}
                  </p>
                  <p className="text-xs text-muted-foreground">{pick(upcomingMed.instructions)}</p>
                </div>
              </li>
            )}
          </ul>
          <ButtonLink href="/visits" variant="outline" className="mt-auto">
            <ClipboardList aria-hidden="true" />
            {tr("Prepare for doctor visit", "डॉक्टर विज़िट की तैयारी करें")}
          </ButtonLink>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="flex flex-col gap-4 p-5 lg:col-span-3">
          <CardHeader
            icon={ChartLine}
            title={tr("Health trends", "स्वास्थ्य रुझान")}
            subtitle={tr("Fasting glucose · last 6 months (mg/dL)", "फास्टिंग ग्लूकोज़ · पिछले 6 महीने (mg/dL)")}
            action={
              <Link href="/reports" className="rounded-lg px-2 py-1 text-sm font-semibold text-primary hover:bg-secondary">
                {tr("All trends", "सभी रुझान")}
              </Link>
            }
          />
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData["6M"]} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis domain={["dataMin - 6", "dataMax + 6"]} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 13 }}
                  formatter={(v) => [`${v} mg/dL`, tr("Fasting glucose", "फास्टिंग ग्लूकोज़")]}
                />
                <Line type="monotone" dataKey="glucose" stroke="var(--chart-1)" strokeWidth={2.5} dot={{ r: 3, fill: "var(--chart-1)" }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col gap-4 p-5 lg:col-span-2">
          <CardHeader icon={Package} title={tr("Stock reminders", "स्टॉक रिमाइंडर")} />
          {lowStock.length === 0 ? (
            <p className="rounded-xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
              {tr("All medicines have at least a week of stock.", "सभी दवाओं का कम से कम एक सप्ताह का स्टॉक है।")}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {lowStock.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-warning/25 bg-warning-soft/50 p-4">
                  <div className="flex flex-col gap-0.5">
                    <p className="font-semibold">
                      {m.name} {m.strength}
                    </p>
                    <p className="text-sm text-warning-foreground">
                      {tr(`${m.stock} tablets · ${coverageDays(m)} days left`, `${m.stock} गोलियाँ · ${coverageDays(m)} दिन बचे`)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => refill(m.id, 10)}>
                    <RefreshCw aria-hidden="true" />
                    {tr("Refill +10", "रीफ़िल +10")}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
