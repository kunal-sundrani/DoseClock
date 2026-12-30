"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, FlaskConical } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { trendData } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Badge, Card, CardHeader, PageHeader } from "../ui";

const typeMeta = {
  lab: { icon: FlaskConical, en: "Lab report", hi: "लैब रिपोर्ट" },
  prescription: { icon: FileText, en: "Prescription", hi: "पर्चा" },
  csv: { icon: FileSpreadsheet, en: "CSV log", hi: "CSV लॉग" },
};

export function ReportsPage() {
  const { tr, pick, reports } = useDose();
  const [range, setRange] = useState("6M");
  const data = trendData[range];
  const first = data[0];
  const last = data[data.length - 1];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Reports & trends", "रिपोर्ट और रुझान")}
        subtitle={tr(
          "Values you verified, plotted over time. Trends are for discussion with your doctor, not diagnosis.",
          "आपके द्वारा जाँचे गए मान, समय के साथ। रुझान डॉक्टर से बात करने के लिए हैं, निदान के लिए नहीं।",
        )}
        actions={
          <div role="group" aria-label={tr("Timeframe", "समय सीमा")} className="flex rounded-xl border border-border bg-card p-1">
            {["3M", "6M", "1Y"].map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                onClick={() => setRange(r)}
                className={cn(
                  "h-9 min-w-14 rounded-lg px-3 text-sm font-semibold transition-colors",
                  range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        }
      />

      <Card className="flex flex-col gap-5 p-5 md:p-6">
        <CardHeader
          title={tr("Fasting glucose & systolic BP", "फास्टिंग ग्लूकोज़ और सिस्टोलिक BP")}
          subtitle={tr(`Synthetic readings · ${data.length} data points`, `कृत्रिम रीडिंग · ${data.length} डेटा पॉइंट`)}
        />
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="rounded-xl bg-muted/70 p-3">
            <p className="text-xs font-medium text-muted-foreground">{tr("Glucose (mg/dL)", "ग्लूकोज़ (mg/dL)")}</p>
            <p className="text-lg font-bold">
              {first.glucose} → {last.glucose}
            </p>
          </div>
          <div className="rounded-xl bg-muted/70 p-3">
            <p className="text-xs font-medium text-muted-foreground">{tr("Systolic BP (mmHg)", "सिस्टोलिक BP (mmHg)")}</p>
            <p className="text-lg font-bold">
              {first.systolic} → {last.systolic}
            </p>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis domain={[100, 160]} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 13 }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
              <Line
                name={tr("Fasting glucose (mg/dL)", "फास्टिंग ग्लूकोज़ (mg/dL)")}
                type="monotone"
                dataKey="glucose"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                animationDuration={500}
              />
              <Line
                name={tr("Systolic BP (mmHg)", "सिस्टोलिक BP (mmHg)")}
                type="monotone"
                dataKey="systolic"
                stroke="var(--chart-3)"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                animationDuration={500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-5 md:p-6">
        <CardHeader
          title={tr("Verified reports", "सत्यापित रिपोर्ट")}
          subtitle={tr(`${reports.length} documents reviewed value-by-value`, `${reports.length} दस्तावेज़ हर मान के साथ जाँचे गए`)}
        />
        <ul className="flex flex-col divide-y divide-border">
          {reports.map((r) => {
            const meta = typeMeta[r.type] ?? typeMeta.lab;
            const Icon = meta.icon;
            return (
              <li key={r.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="font-semibold">{pick(r.title)}</p>
                    <p className="text-xs font-medium text-muted-foreground">
                      {pick(r.date)} · {pick(meta)}
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{pick(r.summary)}</p>
                  </div>
                </div>
                <Badge tone="success" className="self-start sm:self-center">
                  {tr("Verified", "सत्यापित")}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
