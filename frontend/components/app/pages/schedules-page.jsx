"use client";

import { CalendarClock, Info, Moon, Sunrise } from "lucide-react";
import { useDose } from "../dose-provider";
import { MedicineRow } from "../medicine-row";
import { Badge, Card, CardHeader, InfoNote, PageHeader } from "../ui";

const groups = [
  { slot: "morning", icon: Sunrise, en: "Morning", hi: "सुबह", subEn: "With or after breakfast", subHi: "नाश्ते के साथ या बाद" },
  { slot: "night", icon: Moon, en: "Night", hi: "रात", subEn: "After dinner", subHi: "रात के खाने के बाद" },
  { slot: "upcoming", icon: CalendarClock, en: "Upcoming", hi: "आगामी", subEn: "Not started yet", subHi: "अभी शुरू नहीं" },
];

export function SchedulesPage() {
  const { tr, medicines } = useDose();
  const active = medicines.filter((m) => m.active);
  const taken = active.filter((m) => m.status === "taken").length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Medicine schedules", "दवा समय-सारणी")}
        subtitle={tr(
          "Log each dose when you take it. Snooze or skip if you need to — nothing is changed without you.",
          "हर खुराक लेते समय दर्ज करें। ज़रूरत हो तो स्थगित करें या छोड़ें — आपकी अनुमति के बिना कुछ नहीं बदलता।",
        )}
        actions={
          <Badge tone="primary" className="px-4 py-2 text-sm">
            {tr(`${taken} / ${active.length} Taken today`, `आज ${active.length} में से ${taken} ली गई`)}
          </Badge>
        }
      />
      <InfoNote icon={Info}>
        {tr(
          "Only marking a dose as Taken deducts from your available stock.",
          "केवल खुराक को 'ली गई' चिह्नित करने पर ही आपका स्टॉक घटता है।",
        )}
      </InfoNote>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {groups.map((g) => {
          const meds = medicines.filter((m) => m.slot === g.slot);
          return (
            <Card key={g.slot} className="flex flex-col gap-4 p-5">
              <CardHeader icon={g.icon} title={tr(g.en, g.hi)} subtitle={tr(g.subEn, g.subHi)} />
              <ul className="flex flex-col gap-3">
                {meds.map((m) => (
                  <MedicineRow key={m.id} med={m} allowSnooze inlineFeedback />
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
