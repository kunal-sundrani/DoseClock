"use client";

import { useState } from "react";
import { CircleCheck, Clock, Eye, Lock, MessageCircle, MessageSquare, Pill, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { needsRefill } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { MedicineRow } from "../medicine-row";
import { Badge, Button, Card, CardHeader, Checkbox, InfoNote, KpiCard, Modal } from "../ui";

function AlertPreviewModal({ open, onClose }) {
  const { tr, medicines } = useDose();
  const [channel, setChannel] = useState("whatsapp");
  const skipped = medicines.filter((m) => m.status === "skipped");
  const low = medicines.filter(needsRefill);
  const active = medicines.filter((m) => m.active);
  const taken = active.filter((m) => m.status === "taken").length;

  const lines = [
    tr("DoseClock update for Kunal Sundrani (demo)", "कुणाल सुंदरानी (डेमो) के लिए DoseClock अपडेट"),
    tr(`Taken today: ${taken} of ${active.length}`, `आज ली गई: ${active.length} में से ${taken}`),
    ...skipped.map((m) => tr(`Skipped: ${m.name} ${m.strength} (${m.time})`, `छूटी: ${m.name} ${m.strength} (${m.time})`)),
    ...low.map((m) => tr(`Low stock: ${m.name} · ${m.stock} tablets`, `कम स्टॉक: ${m.name} · ${m.stock} गोलियाँ`)),
    tr("This is a simulated message. No diagnosis or dose advice.", "यह सिम्युलेटेड संदेश है। कोई निदान या खुराक सलाह नहीं।"),
  ];

  return (
    <Modal open={open} onClose={onClose} title={tr("Caregiver alert preview", "देखभालकर्ता अलर्ट पूर्वावलोकन")} description={tr("What Priya (demo caregiver) would receive.", "प्रिया (डेमो देखभालकर्ता) को क्या मिलेगा।")}>
      <div role="tablist" aria-label={tr("Channel", "चैनल")} className="flex self-start rounded-xl bg-muted p-1">
        {[
          { id: "whatsapp", icon: MessageCircle, label: "WhatsApp" },
          { id: "sms", icon: MessageSquare, label: "SMS" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={channel === t.id}
            onClick={() => setChannel(t.id)}
            className={cn(
              "flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold",
              channel === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            <t.icon className="size-4" aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>
      <div className={cn("rounded-2xl p-4", channel === "whatsapp" ? "bg-[#e7f3ee]" : "bg-muted")}>
        <div className={cn("ml-auto flex max-w-[90%] flex-col gap-1 rounded-2xl rounded-tr-sm px-4 py-3 text-sm leading-relaxed shadow-sm", channel === "whatsapp" ? "bg-[#d4f5c8] text-foreground" : "bg-card text-foreground")}>
          {lines.map((l, i) => (
            <p key={i} className={i === 0 ? "font-semibold" : ""}>
              {l}
            </p>
          ))}
          <span className="self-end text-[0.7rem] text-muted-foreground">
            {channel === "whatsapp" ? "WhatsApp · " : "SMS · "}
            {tr("simulated", "सिम्युलेटेड")}
          </span>
        </div>
      </div>
      <Button onClick={onClose}>{tr("Close preview", "पूर्वावलोकन बंद करें")}</Button>
    </Modal>
  );
}

export function CaregiverPage() {
  const { tr, consent, setConsent, medicines, caregiverSummary, showToast } = useDose();
  const [preview, setPreview] = useState(false);
  const active = medicines.filter((m) => m.active);
  const taken = active.filter((m) => m.status === "taken").length;
  const pending = active.filter((m) => m.status === "pending" || m.status === "snoozed").length;
  const low = medicines.filter(needsRefill).length;
  const pausedMessage =
    caregiverSummary && caregiverSummary.consentGranted === false && caregiverSummary.message
      ? caregiverSummary.message
      : tr(
          "Caregiver access is paused by the patient.",
          "पहुँच रुकी है। जब तक आप सहमति फिर से चालू नहीं करते, प्रिया कोई जानकारी नहीं देख सकती।",
        );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{tr("Caregiver dashboard", "देखभालकर्ता डैशबोर्ड")}</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {tr("Family members see a summary only while you allow it. You can pause access anytime.", "परिवार के सदस्य सारांश तभी देखते हैं जब आप अनुमति दें। आप कभी भी पहुँच रोक सकते हैं।")}
        </p>
      </div>

      <Card className="flex flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">KS</span>
            <div>
              <p className="font-semibold">Kunal Sundrani</p>
              <p className="text-sm text-muted-foreground">{tr("Demo caregiver: Priya (daughter)", "डेमो देखभालकर्ता: प्रिया (बेटी)")}</p>
            </div>
          </div>
          <Badge tone={consent ? "success" : "warning"} className="px-3 py-1.5 text-sm">
            {consent ? tr("Consent granted", "सहमति दी गई") : tr("Consent paused", "सहमति रुकी हुई")}
          </Badge>
        </div>
        <Checkbox
          checked={consent}
          onChange={(v) => {
            setConsent(v);
            showToast(v ? tr("Caregiver access restored", "देखभालकर्ता पहुँच फिर से चालू") : tr("Caregiver access paused", "देखभालकर्ता पहुँच रोकी गई"), v ? "success" : "warning");
          }}
          label={tr("Allow the demo caregiver to access health and reminder information.", "डेमो देखभालकर्ता को स्वास्थ्य और रिमाइंडर जानकारी देखने दें।")}
          description={tr("Shared: dose status, stock alerts and visit reminders. Never shared: raw reports.", "साझा: खुराक स्थिति, स्टॉक चेतावनी और विज़िट रिमाइंडर। कभी साझा नहीं: मूल रिपोर्ट।")}
        />
      </Card>

      {!consent && (
        <InfoNote tone="warning" icon={Lock}>
          {pausedMessage}
        </InfoNote>
      )}

      <div
        inert={!consent}
        aria-hidden={!consent}
        className={cn(
          "flex flex-col gap-6 transition-all duration-500",
          !consent && "pointer-events-none select-none opacity-50 blur-sm",
        )}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <KpiCard icon={CircleCheck} tone="success" label={tr("Taken today", "आज ली गई")} value={`${taken}/${active.length}`} />
          <KpiCard icon={Clock} tone="info" label={tr("Pending", "बाकी")} value={pending} />
          <KpiCard icon={TriangleAlert} tone="warning" label={tr("Stock alerts", "स्टॉक चेतावनी")} value={low} />
        </div>
        <Card className="flex flex-col gap-4 p-5 md:p-6">
          <CardHeader
            icon={Pill}
            title={tr("Today's medicine status", "आज की दवा स्थिति")}
            subtitle={tr("Read-only view as the caregiver sees it.", "देखभालकर्ता जैसा देखते हैं, केवल पढ़ने के लिए।")}
            action={
              <Button variant="soft" onClick={() => setPreview(true)}>
                <Eye aria-hidden="true" />
                {tr("Preview caregiver alert", "देखभालकर्ता अलर्ट देखें")}
              </Button>
            }
          />
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {medicines.map((m) => (
              <MedicineRow key={m.id} med={m} readOnly />
            ))}
          </ul>
        </Card>
      </div>

      <AlertPreviewModal open={preview} onClose={() => setPreview(false)} />
    </div>
  );
}
