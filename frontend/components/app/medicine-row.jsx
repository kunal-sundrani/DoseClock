"use client";

import { useState } from "react";
import { AlarmClock, Ban, Check, Pill, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDose } from "./dose-provider";
import { Badge, Button } from "./ui";

export function DoseStatusBadge({ med }) {
  const { tr, pick } = useDose();
  switch (med.status) {
    case "taken":
      return <Badge tone="success">{tr("Taken", "ली गई")}</Badge>;
    case "skipped":
      return <Badge tone="danger">{tr("Skipped", "छोड़ी गई")}</Badge>;
    case "snoozed":
      return <Badge tone="info">{tr("Snoozed · 15m", "स्थगित · 15 मि.")}</Badge>;
    case "scheduled":
      return <Badge tone="neutral">{tr(`Starts ${pick(med.startDate)}`, `${pick(med.startDate)} से शुरू`)}</Badge>;
    default:
      return <Badge tone="warning">{tr("Due", "बाकी")}</Badge>;
  }
}

export function MedicineRow({ med, allowSnooze = false, inlineFeedback = false, readOnly = false }) {
  const { tr, pick, setDoseStatus } = useDose();
  const [feedback, setFeedback] = useState("");
  const scheduled = med.status === "scheduled";

  function act(next, message) {
    setDoseStatus(med.id, next);
    if (inlineFeedback) setFeedback(message);
  }

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-border p-4 transition-colors",
        med.status === "taken" && "bg-success-soft/40",
        med.status === "skipped" && "bg-danger-soft/30",
        scheduled && "bg-muted/50",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
            <Pill className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold text-foreground">
              {med.name} <span className="font-medium text-muted-foreground">{med.strength}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {med.time} · {pick(med.instructions)}
            </p>
            <p className="text-xs font-medium text-muted-foreground">
              {tr(`${med.stock} tablets in stock`, `स्टॉक में ${med.stock} गोलियाँ`)}
            </p>
          </div>
        </div>
        <DoseStatusBadge med={med} />
      </div>

      {!readOnly && !scheduled && (
        <div className="flex flex-wrap gap-2">
          {med.status === "taken" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => act("pending", tr("Undone · 1 tablet returned to stock", "पूर्ववत · 1 गोली स्टॉक में वापस"))}
            >
              <Undo2 aria-hidden="true" />
              {tr("Undo", "पूर्ववत करें")}
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                onClick={() => act("taken", tr("Marked Taken · 1 tablet deducted", "ली गई · 1 गोली घटाई गई"))}
              >
                <Check aria-hidden="true" />
                {allowSnooze ? tr("Mark Taken", "ली गई चिह्नित करें") : tr("Take", "लें")}
              </Button>
              {allowSnooze && med.status !== "snoozed" && (
                <Button
                  variant="soft"
                  size="sm"
                  onClick={() => act("snoozed", tr("Snoozed 15 minutes · stock unchanged", "15 मिनट स्थगित · स्टॉक नहीं बदला"))}
                >
                  <AlarmClock aria-hidden="true" />
                  {tr("Snooze 15m", "15 मि. बाद")}
                </Button>
              )}
              {med.status === "skipped" ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => act("pending", tr("Reset to due", "फिर से बाकी"))}
                >
                  <Undo2 aria-hidden="true" />
                  {tr("Undo", "पूर्ववत करें")}
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => act("skipped", tr("Skipped · stock unchanged", "छोड़ी गई · स्टॉक नहीं बदला"))}
                >
                  <Ban aria-hidden="true" />
                  {tr("Skip", "छोड़ें")}
                </Button>
              )}
            </>
          )}
        </div>
      )}

      {inlineFeedback && (
        <p role="status" aria-live="polite" className={cn("text-xs font-semibold text-primary", !feedback && "sr-only")}>
          {feedback}
        </p>
      )}
    </li>
  );
}
