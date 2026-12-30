"use client";

import { useState } from "react";
import { IndianRupee, Info, Package, Pencil, Pill, Plus, RefreshCw, Store, TriangleAlert } from "lucide-react";
import { coverageDays, formatINR, needsRefill, quantityNeeded, refillCost } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Badge, Button, ButtonLink, Card, Field, InfoNote, KpiCard, Modal, PageHeader, ProgressBar, inputClass } from "../ui";

function UpdateStockModal({ med, onClose }) {
  const { tr, setStock } = useDose();
  const [value, setValue] = useState(med ? String(med.stock) : "");
  const n = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= 500;

  return (
    <Modal
      open={Boolean(med)}
      onClose={onClose}
      title={tr(`Update stock · ${med?.name ?? ""}`, `स्टॉक अपडेट करें · ${med?.name ?? ""}`)}
      description={tr("Count the tablets you have at home and enter the number.", "घर पर मौजूद गोलियाँ गिनकर संख्या लिखें।")}
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          setStock(med.id, n);
          onClose();
        }}
      >
        <Field label={tr("Tablets available", "उपलब्ध गोलियाँ")} hint={tr("Whole number between 0 and 500", "0 से 500 के बीच पूर्ण संख्या")}>
          {(id) => (
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={0}
              max={500}
              step={1}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-invalid={!valid}
              className={inputClass}
              autoFocus
            />
          )}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {tr("Cancel", "रद्द करें")}
          </Button>
          <Button type="submit" disabled={!valid}>
            {tr("Save stock", "स्टॉक सहेजें")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function MedicineFormModal({ open, med, onClose }) {
  const { tr, addMedicine, updateMedicine } = useDose();
  const isEdit = Boolean(med);
  const [name, setName] = useState(med?.name ?? "");
  const [strength, setStrength] = useState(med?.strength ?? "");
  const [doseLabel, setDoseLabel] = useState(med?.doseLabel ?? "1 tablet");
  const [scheduleTime, setScheduleTime] = useState(med?.scheduleTime ?? med?.time ?? "8:00 AM");
  const [period, setPeriod] = useState(med?.period ?? "Morning");
  const [availableTablets, setAvailableTablets] = useState(med ? String(med.stock) : "10");
  const [unitPrice, setUnitPrice] = useState(med ? String(med.pricePerTablet) : "8");
  const [expiryDate, setExpiryDate] = useState(med?.expiryDate ?? "");
  const [saving, setSaving] = useState(false);

  const valid = name.trim().length > 0 && Number(availableTablets) >= 0;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    const payload = {
      name: name.trim(),
      strength: strength.trim(),
      doseLabel: doseLabel.trim() || "1 tablet",
      tabletsPerDose: med?.perDay ?? 1,
      scheduleTime: scheduleTime.trim() || "8:00 AM",
      period,
      active: period !== "Upcoming",
      availableTablets: Math.max(0, Math.round(Number(availableTablets) || 0)),
      unitPrice: Math.max(0, Number(unitPrice) || 0),
      expiryDate: expiryDate || null,
    };
    const res = isEdit
      ? await updateMedicine(med.id, payload)
      : await addMedicine(payload);
    setSaving(false);
    if (res && res.ok !== false) onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? tr(`Edit medicine · ${med?.name ?? ""}`, `दवा संपादित करें · ${med?.name ?? ""}`) : tr("Add medicine", "दवा जोड़ें")}
      description={tr("Synthetic demo medicines only.", "केवल कृत्रिम डेमो दवाएँ।")}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={tr("Medicine name", "दवा का नाम")}>
            {(id) => (
              <input
                id={id}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="DemoMed D"
                className={inputClass}
                required
                autoFocus
              />
            )}
          </Field>
          <Field label={tr("Strength", "शक्ति")}>
            {(id) => (
              <input
                id={id}
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="500 mg"
                className={inputClass}
              />
            )}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={tr("Dose label", "खुराक विवरण")}>
            {(id) => (
              <input
                id={id}
                value={doseLabel}
                onChange={(e) => setDoseLabel(e.target.value)}
                placeholder="1 tablet"
                className={inputClass}
              />
            )}
          </Field>
          <Field label={tr("Schedule time", "समय")}>
            {(id) => (
              <input
                id={id}
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                placeholder="8:00 AM"
                className={inputClass}
              />
            )}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label={tr("Period", "अवधि")}>
            {(id) => (
              <select
                id={id}
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className={inputClass}
              >
                <option value="Morning">{tr("Morning", "सुबह")}</option>
                <option value="Night">{tr("Night", "रात")}</option>
                <option value="Upcoming">{tr("Upcoming", "आगामी")}</option>
              </select>
            )}
          </Field>
          <Field label={tr("Tablets", "गोलियाँ")}>
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                max={500}
                value={availableTablets}
                onChange={(e) => setAvailableTablets(e.target.value)}
                className={inputClass}
              />
            )}
          </Field>
          <Field label={tr("Unit price (₹)", "प्रति गोली (₹)")}>
            {(id) => (
              <input
                id={id}
                type="number"
                min={0}
                step="0.5"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className={inputClass}
              />
            )}
          </Field>
        </div>
        <Field label={tr("Expiry date (optional)", "समाप्ति तारीख (वैकल्पिक)")}>
          {(id) => (
            <input
              id={id}
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className={inputClass}
            />
          )}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {tr("Cancel", "रद्द करें")}
          </Button>
          <Button type="submit" disabled={!valid || saving}>
            {saving ? tr("Saving…", "सहेज रहे हैं…") : isEdit ? tr("Save changes", "बदलाव सहेजें") : tr("Add medicine", "दवा जोड़ें")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function StockPage() {
  const { tr, pick, medicines, refill } = useDose();
  const [editing, setEditing] = useState(null);
  const [formMed, setFormMed] = useState(null);
  const [adding, setAdding] = useState(false);
  const totalTablets = medicines.reduce((s, m) => s + m.stock, 0);
  const refillList = medicines.filter(needsRefill);
  const totalCost = refillList.reduce((s, m) => s + refillCost(m), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Medicine stock", "दवा स्टॉक")}
        subtitle={tr("Know how long each medicine will last and what a refill may cost.", "जानें हर दवा कितने दिन चलेगी और रीफ़िल में लगभग कितना खर्च होगा।")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setAdding(true)}>
              <Plus aria-hidden="true" />
              {tr("Add medicine", "दवा जोड़ें")}
            </Button>
            <ButtonLink href="/pharmacy" variant="outline">
              <Store aria-hidden="true" />
              {tr("Find a pharmacy", "फ़ार्मेसी खोजें")}
            </ButtonLink>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard icon={Package} label={tr("Tablets available", "उपलब्ध गोलियाँ")} value={totalTablets} hint={tr("Across all medicines", "सभी दवाओं में")} />
        <KpiCard icon={TriangleAlert} tone="warning" label={tr("Refill needed", "रीफ़िल ज़रूरी")} value={refillList.length} hint={tr("Under 7 days of stock", "7 दिन से कम स्टॉक")} />
        <KpiCard icon={IndianRupee} tone="info" label={tr("Estimated refill cost", "अनुमानित रीफ़िल खर्च")} value={formatINR(totalCost)} hint={tr("To reach 30 days of stock", "30 दिन का स्टॉक पूरा करने के लिए")} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {medicines.map((m) => {
          const low = needsRefill(m);
          return (
            <Card key={m.id} as="article" className="flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <Pill className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-semibold">{m.name}</h2>
                    <p className="text-sm text-muted-foreground">{m.strength || "—"}</p>
                  </div>
                </div>
                <Badge tone={low ? "warning" : "success"}>
                  {low ? tr("Refill needed", "रीफ़िल ज़रूरी") : tr("Stock sufficient", "स्टॉक पर्याप्त")}
                </Badge>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight">{m.stock}</span>
                <span className="text-sm font-medium text-muted-foreground">{tr("tablets left", "गोलियाँ बचीं")}</span>
              </div>
              <ProgressBar value={m.stock} max={m.capacity} tone={low ? "warning" : "primary"} label={tr(`${m.name} stock level`, `${m.name} स्टॉक स्तर`)} />

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">{tr("Coverage", "चलेगा")}</dt>
                  <dd className="font-semibold">{tr(`${coverageDays(m)} days`, `${coverageDays(m)} दिन`)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tr("Needed for 30 days", "30 दिन के लिए चाहिए")}</dt>
                  <dd className="font-semibold">{tr(`+${quantityNeeded(m)} tablets`, `+${quantityNeeded(m)} गोलियाँ`)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tr("Estimated cost", "अनुमानित खर्च")}</dt>
                  <dd className="font-semibold">{formatINR(refillCost(m))}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{tr("Expiry", "समाप्ति")}</dt>
                  <dd className="font-semibold">{pick(m.expiry)}</dd>
                </div>
              </dl>

              <div className="mt-auto flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => setFormMed(m)}>
                  <Pencil aria-hidden="true" />
                  {tr("Edit", "संपादित करें")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setEditing(m)}>
                  <Package aria-hidden="true" />
                  {tr("Update stock", "स्टॉक अपडेट करें")}
                </Button>
                <Button size="sm" onClick={() => refill(m.id, 10)}>
                  <RefreshCw aria-hidden="true" />
                  {tr("Refill (+10)", "रीफ़िल (+10)")}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <InfoNote icon={Info}>
        {tr(
          "Stock only goes down when you mark a dose as Taken. Snoozing or skipping a dose never changes your tablet count.",
          "स्टॉक केवल तब घटता है जब आप खुराक को 'ली गई' चिह्नित करते हैं। स्थगित करने या छोड़ने से गोलियों की संख्या कभी नहीं बदलती।",
        )}
      </InfoNote>

      <UpdateStockModal key={editing?.id ?? "none"} med={editing} onClose={() => setEditing(null)} />
      <MedicineFormModal
        key={formMed ? `edit-${formMed.id}` : adding ? "add-new" : "closed"}
        open={Boolean(formMed) || adding}
        med={formMed}
        onClose={() => {
          setFormMed(null);
          setAdding(false);
        }}
      />
    </div>
  );
}
