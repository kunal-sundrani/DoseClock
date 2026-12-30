"use client";

import { useState } from "react";
import { Accessibility, BellRing, Mail, MessageCircle, MessageSquare, Send, Smartphone, Trash2, Volume2 } from "lucide-react";
import { channelLabels } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Badge, Button, Card, CardHeader, Checkbox, Field, Switch, inputClass } from "../ui";

const channelIcons = { email: Mail, sms: MessageSquare, whatsapp: MessageCircle, "in-app": Smartphone };

export function SettingsPage() {
  const { tr, pick, lang, setLang, largeText, setLargeText, channels, toggleChannel, notifications, sendTestReminderLog, clearNotifications, showToast, medicines } = useDose();
  const [voiceMsg, setVoiceMsg] = useState("");

  async function sendTest() {
    const enabled = Object.keys(channels).filter((k) => channels[k]);
    if (enabled.length === 0) {
      showToast(tr("Turn on at least one channel first", "पहले कम से कम एक चैनल चालू करें"), "warning");
      return;
    }
    const result = await sendTestReminderLog(
      enabled,
      "Test reminder: time for DemoMed C 100 mg (Kunal Sundrani demo).",
    );
    if (result && result.ok === false) return;
    showToast(tr(`Test reminder logged on ${enabled.length} channel(s)`, `${enabled.length} चैनल पर टेस्ट रिमाइंडर दर्ज`), "info");
  }

  function testVoice() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceMsg(tr("Voice isn't supported in this browser.", "इस ब्राउज़र में आवाज़ समर्थित नहीं है।"));
      return;
    }
    const active = medicines.filter((m) => m.active);
    const taken = active.filter((m) => m.status === "taken").length;
    const text =
      lang === "hi"
        ? `नमस्ते कुणाल जी। आज आपने ${active.length} में से ${taken} दवाएँ ली हैं। रात आठ बजे डेमोमेड सी लेना न भूलें।`
        : `Hello Kunal. You have taken ${taken} of ${active.length} medicines today. Remember DemoMed C at 8 PM.`;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "hi" ? "hi-IN" : "en-IN";
    u.rate = 0.9;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang === u.lang);
    if (voice) u.voice = voice;
    u.onend = () => setVoiceMsg("");
    u.onerror = () => setVoiceMsg(tr("Couldn't play voice on this device.", "इस डिवाइस पर आवाज़ नहीं चल सकी।"));
    setVoiceMsg(tr("Speaking…", "बोल रहा है…"));
    window.speechSynthesis.speak(u);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{tr("Settings & reminders", "सेटिंग्स और रिमाइंडर")}</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {tr("Choose how reminders reach you and make DoseClock easier to read and hear.", "चुनें कि रिमाइंडर आप तक कैसे पहुँचें और DoseClock को पढ़ना-सुनना आसान बनाएँ।")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-4 p-5 md:p-6">
          <CardHeader icon={BellRing} title={tr("Reminder channels", "रिमाइंडर चैनल")} subtitle={tr("All channels are simulated in this demo.", "इस डेमो में सभी चैनल सिम्युलेटेड हैं।")} />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.keys(channelLabels).map((key) => {
              const Icon = channelIcons[key];
              return (
                <Checkbox
                  key={key}
                  checked={channels[key]}
                  onChange={() => toggleChannel(key)}
                  label={
                    <span className="flex items-center gap-2">
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                      {pick(channelLabels[key])}
                    </span>
                  }
                />
              );
            })}
          </div>
          <Button onClick={sendTest} className="self-start">
            <Send aria-hidden="true" />
            {tr("Send test reminder", "टेस्ट रिमाइंडर भेजें")}
          </Button>
        </Card>

        <Card className="flex flex-col gap-5 p-5 md:p-6">
          <CardHeader icon={Accessibility} title={tr("Accessibility", "सुलभता")} />
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
            <label htmlFor="large-text-switch" className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{tr("Use large text and buttons", "बड़े अक्षर और बटन उपयोग करें")}</span>
              <span className="text-sm text-muted-foreground">{tr("Scales text across the app; buttons grow to 44px+.", "पूरे ऐप में अक्षर बड़े; बटन 44px+ तक बढ़ते हैं।")}</span>
            </label>
            <Switch id="large-text-switch" checked={largeText} onChange={setLargeText} />
          </div>
          <Field label={tr("Summary language", "सारांश भाषा")}>
            {(id) => (
              <select id={id} value={lang} onChange={(e) => setLang(e.target.value)} className={inputClass}>
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            )}
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="soft" onClick={testVoice}>
              <Volume2 aria-hidden="true" />
              {tr("Test voice", "आवाज़ जाँचें")}
            </Button>
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {voiceMsg}
            </p>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col gap-4 p-5 md:p-6">
        <CardHeader
          title={tr("Notification activity", "सूचना गतिविधि")}
          subtitle={tr(`${notifications.length} simulated entries`, `${notifications.length} सिम्युलेटेड प्रविष्टियाँ`)}
          action={
            <Button variant="ghost" onClick={clearNotifications} disabled={notifications.length === 0}>
              <Trash2 aria-hidden="true" />
              {tr("Clear log", "लॉग साफ़ करें")}
            </Button>
          }
        />
        {notifications.length === 0 ? (
          <p className="rounded-xl border border-dashed border-input px-4 py-8 text-center text-sm text-muted-foreground">
            {tr("No activity yet. Send a test reminder to see it here.", "अभी कोई गतिविधि नहीं। यहाँ देखने के लिए टेस्ट रिमाइंडर भेजें।")}
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {notifications.map((n) => {
              const Icon = channelIcons[n.channel] ?? Smartphone;
              return (
                <li key={n.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-sm font-medium">{pick(n.title)}</p>
                    <p className="text-xs text-muted-foreground">{pick(n.detail)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <time className="text-xs font-medium text-muted-foreground">{n.time}</time>
                    <Badge tone="neutral" dot={false}>
                      {pick(channelLabels[n.channel] ?? channelLabels["in-app"])}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
