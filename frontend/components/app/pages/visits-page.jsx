"use client";

import { useState } from "react";
import { BellRing, Building2, CalendarDays, Mail, MessageCircle, MessageSquare, Plus, Smartphone, Sparkles, Stethoscope } from "lucide-react";
import { channelLabels, needsRefill, trendData } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Badge, Button, Card, CardHeader, Field, Modal, PageHeader, inputClass } from "../ui";

const channelIcons = { email: Mail, sms: MessageSquare, whatsapp: MessageCircle, "in-app": Smartphone };

function formatDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

function AddAppointmentModal({ open, onClose }) {
  const { tr, addAppointment, showToast } = useDose();
  const [doctor, setDoctor] = useState("");
  const [clinic, setClinic] = useState("");
  const [date, setDate] = useState("2027-02-08");
  const [time, setTime] = useState("11:00");
  const [reason, setReason] = useState("");
  const valid = doctor.trim().length > 1 && clinic.trim().length > 1 && date && time;

  return (
    <Modal open={open} onClose={onClose} title={tr("Add appointment", "अपॉइंटमेंट जोड़ें")} description={tr("Synthetic appointment for the demo.", "डेमो के लिए कृत्रिम अपॉइंटमेंट।")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          const result = await addAppointment({
            doctor: doctor.trim().slice(0, 60),
            clinic: clinic.trim().slice(0, 60),
            date: formatDate(date),
            isoDate: date,
            time: formatTime(time),
            reason: reason.trim().slice(0, 120),
          });
          if (result && result.ok === false) return;
          showToast(tr("Appointment added", "अपॉइंटमेंट जोड़ा गया"));
          setDoctor("");
          setClinic("");
          setReason("");
          onClose();
        }}
      >
        <Field label={tr("Doctor", "डॉक्टर")}>
          {(id) => <input id={id} value={doctor} maxLength={60} onChange={(e) => setDoctor(e.target.value)} placeholder="Dr. Arjun (demo)" className={inputClass} required />}
        </Field>
        <Field label={tr("Clinic", "क्लिनिक")}>
          {(id) => <input id={id} value={clinic} maxLength={60} onChange={(e) => setClinic(e.target.value)} placeholder="City Health Clinic" className={inputClass} required />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={tr("Date", "तारीख")}>
            {(id) => <input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />}
          </Field>
          <Field label={tr("Time", "समय")}>
            {(id) => <input id={id} type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} required />}
          </Field>
        </div>
        <Field label={tr("Reason (optional)", "कारण (वैकल्पिक)")}>
          {(id) => <input id={id} value={reason} maxLength={120} onChange={(e) => setReason(e.target.value)} className={inputClass} />}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {tr("Cancel", "रद्द करें")}
          </Button>
          <Button type="submit" disabled={!valid}>
            {tr("Save appointment", "अपॉइंटमेंट सहेजें")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function buildQuestions(medicines, tr) {
  const qs = [];
  medicines
    .filter((m) => m.status === "skipped")
    .forEach((m) =>
      qs.push({
        source: tr("Skipped dose", "छूटी खुराक"),
        text: tr(
          `I skipped ${m.name} ${m.strength} today. What should I do if I miss a dose again?`,
          `मैंने आज ${m.name} ${m.strength} छोड़ी। अगर फिर से खुराक छूट जाए तो क्या करूँ?`,
        ),
      }),
    );
  medicines.filter(needsRefill).forEach((m) =>
    qs.push({
      source: tr("Low stock", "कम स्टॉक"),
      text: tr(
        `${m.name} has only ${m.stock} tablets left. Can I get a refill prescription, and is a generic option suitable?`,
        `${m.name} की केवल ${m.stock} गोलियाँ बची हैं। क्या मुझे रीफ़िल पर्चा मिल सकता है, और क्या जेनेरिक विकल्प ठीक है?`,
      ),
    }),
  );
  const g = trendData["6M"];
  const first = g[0];
  const last = g[g.length - 1];
  qs.push({
    source: tr("Lab trend", "लैब रुझान"),
    text: tr(
      `My fasting glucose moved from ${first.glucose} to ${last.glucose} mg/dL over 6 months. What does this mean for my care plan?`,
      `6 महीनों में मेरा फास्टिंग ग्लूकोज़ ${first.glucose} से ${last.glucose} mg/dL हुआ। मेरी देखभाल योजना के लिए इसका क्या मतलब है?`,
    ),
  });
  qs.push({
    source: tr("Lab trend", "लैब रुझान"),
    text: tr(
      `My systolic BP is around ${last.systolic} mmHg. Is my current routine still right for me?`,
      `मेरा सिस्टोलिक BP लगभग ${last.systolic} mmHg है। क्या मेरी मौजूदा दिनचर्या अभी भी सही है?`,
    ),
  });
  return qs;
}

export function VisitsPage() {
  const {
    tr,
    pick,
    appointments,
    medicines,
    channels,
    fetchVisitQuestions,
    sendTestReminderLog,
    showToast,
  } = useDose();
  const [open, setOpen] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loadingQs, setLoadingQs] = useState(false);
  const next = appointments[0];

  async function generateQuestions() {
    setLoadingQs(true);
    try {
      const res = await fetchVisitQuestions();
      if (res && Array.isArray(res.questions) && res.questions.length > 0) {
        setQuestions(
          res.questions.map((text) => ({
            source: res.source || tr("Backend rule engine", "बैकएंड नियम इंजन"),
            text,
          })),
        );
        return;
      }
    } catch {
      // fall back to local rule-based prompts
    } finally {
      setLoadingQs(false);
    }
    setQuestions(buildQuestions(medicines, tr));
  }

  async function testReminder() {
    const enabled = Object.keys(channels).filter((k) => channels[k]);
    if (enabled.length === 0) {
      showToast(tr("Turn on at least one channel first", "पहले कम से कम एक चैनल चालू करें"), "warning");
      return;
    }
    await sendTestReminderLog(
      enabled,
      next
        ? `Visit reminder: ${next.doctor} on ${next.date} at ${next.time} (${next.clinic})`
        : "Simulated visit reminder for Kunal Sundrani (demo).",
    );
    showToast(
      tr(`Test reminder simulated on ${enabled.length} channel(s)`, `${enabled.length} चैनल पर टेस्ट रिमाइंडर सिम्युलेट किया गया`),
      "info",
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Doctor visits", "डॉक्टर विज़िट")}
        subtitle={tr("Keep appointments, reminders and your questions in one place.", "अपॉइंटमेंट, रिमाइंडर और अपने सवाल एक जगह रखें।")}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus aria-hidden="true" />
            {tr("Add appointment", "अपॉइंटमेंट जोड़ें")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-5 p-5 md:p-6">
          <CardHeader
            icon={Stethoscope}
            title={tr("Upcoming appointment", "आगामी अपॉइंटमेंट")}
            action={<Badge tone="info">{tr("Scheduled", "निर्धारित")}</Badge>}
          />
          {next && (
            <div className="flex flex-col gap-3 rounded-xl bg-muted/60 p-4">
              <p className="text-xl font-bold">{next.doctor}</p>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="size-4" aria-hidden="true" />
                {next.clinic}
              </p>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                {next.date} · {next.time}
              </p>
              {next.reason && <p className="text-sm text-muted-foreground">{next.reason}</p>}
            </div>
          )}
          {appointments.length > 1 && (
            <ul className="flex flex-col gap-2">
              {appointments.slice(1).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-3 text-sm">
                  <span className="font-semibold">{a.doctor}</span>
                  <span className="text-muted-foreground">
                    {a.date} · {a.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button variant="outline" onClick={testReminder} className="mt-auto self-start">
            <BellRing aria-hidden="true" />
            {tr("Test visit reminder", "विज़िट रिमाइंडर जाँचें")}
          </Button>
        </Card>

        <Card className="flex flex-col gap-5 p-5 md:p-6">
          <CardHeader icon={BellRing} title={tr("Visit reminder channels", "विज़िट रिमाइंडर चैनल")} />
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.keys(channelLabels).map((key) => {
              const Icon = channelIcons[key];
              return (
                <li key={key} className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border px-3">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    {pick(channelLabels[key])}
                  </span>
                  <Badge tone={channels[key] ? "primary" : "neutral"} dot={false}>
                    {tr("Demo", "डेमो")}
                  </Badge>
                </li>
              );
            })}
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tr(
              "Reminders are simulated 7 days, 1 day and 2 hours before each visit. No real messages are sent. Choose channels in Settings.",
              "हर विज़िट से 7 दिन, 1 दिन और 2 घंटे पहले रिमाइंडर सिम्युलेट किए जाते हैं। कोई असली संदेश नहीं भेजा जाता। चैनल सेटिंग्स में चुनें।",
            )}
          </p>
        </Card>
      </div>

      <Card className="flex flex-col gap-5 p-5 md:p-6">
        <CardHeader
          icon={Sparkles}
          title={tr("Questions to ask your doctor", "डॉक्टर से पूछने के लिए सवाल")}
          subtitle={tr("Rule-based prompts from your skipped doses, stock and recent lab trends.", "छूटी खुराक, स्टॉक और हाल के लैब रुझानों से नियम-आधारित सवाल।")}
          action={
            <Button variant="soft" onClick={generateQuestions} disabled={loadingQs}>
              <Plus aria-hidden="true" />
              {loadingQs
                ? tr("Generating…", "बना रहे हैं…")
                : questions.length
                  ? tr("Regenerate", "फिर से बनाएँ")
                  : tr("Generate questions", "सवाल बनाएँ")}
            </Button>
          }
        />
        {questions.length === 0 ? (
          <p className="rounded-xl border border-dashed border-input px-4 py-8 text-center text-sm text-muted-foreground">
            {tr("No questions yet. Generate them before your visit.", "अभी कोई सवाल नहीं। विज़िट से पहले बनाएँ।")}
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {questions.map((q, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl border border-border p-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-1.5">
                  <Badge tone="neutral" dot={false} className="self-start">
                    {q.source}
                  </Badge>
                  <p className="leading-relaxed text-pretty">{q.text}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <AddAppointmentModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
