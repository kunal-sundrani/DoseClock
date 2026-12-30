"use client";

import { useMemo, useState } from "react";
import { Plus, Receipt } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { expenseCategories, formatINR } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Button, Card, CardHeader, Field, Modal, PageHeader, inputClass } from "../ui";

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function AddExpenseModal({ open, onClose }) {
  const { tr, pick, addExpense, showToast } = useDose();
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("medicine");
  const [date, setDate] = useState("2026-12-28");
  const n = Number(amount);
  const valid = item.trim().length > 1 && Number.isFinite(n) && n > 0 && n <= 100000 && Boolean(date);

  return (
    <Modal open={open} onClose={onClose} title={tr("Add expense", "खर्च जोड़ें")} description={tr("Record a synthetic health expense.", "एक कृत्रिम स्वास्थ्य खर्च दर्ज करें।")}>
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          const result = await addExpense({
            item: item.trim().slice(0, 80),
            amount: Math.round(n),
            category,
            date: formatDate(date),
            isoDate: date,
          });
          if (result && result.ok === false) return;
          showToast(tr(`Expense added · ${formatINR(n)}`, `खर्च जोड़ा गया · ${formatINR(n)}`));
          setItem("");
          setAmount("");
          onClose();
        }}
      >
        <Field label={tr("Item", "विवरण")}>
          {(id) => <input id={id} value={item} maxLength={80} onChange={(e) => setItem(e.target.value)} placeholder="DemoMed A — 30 tablets" className={inputClass} required />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={tr("Amount (₹)", "राशि (₹)")}>
            {(id) => <input id={id} type="number" inputMode="decimal" min={1} max={100000} value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} required />}
          </Field>
          <Field label={tr("Date", "तारीख")}>
            {(id) => <input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} required />}
          </Field>
        </div>
        <Field label={tr("Category", "श्रेणी")}>
          {(id) => (
            <select id={id} value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
              {Object.entries(expenseCategories).map(([key, c]) => (
                <option key={key} value={key}>
                  {pick(c)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {tr("Cancel", "रद्द करें")}
          </Button>
          <Button type="submit" disabled={!valid}>
            {tr("Save expense", "खर्च सहेजें")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function ExpensesPage() {
  const { tr, pick, expenses } = useDose();
  const [open, setOpen] = useState(false);
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const breakdown = useMemo(
    () =>
      Object.entries(expenseCategories)
        .map(([key, c]) => ({
          key,
          name: pick(c),
          color: c.color,
          value: expenses.filter((e) => e.category === key).reduce((s, e) => s + e.amount, 0),
        }))
        .filter((d) => d.value > 0),
    [expenses, pick],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Expenses", "खर्च")}
        subtitle={tr("Track what you spend on medicines, tests and consultations.", "दवाओं, जाँचों और परामर्श पर होने वाले खर्च पर नज़र रखें।")}
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus aria-hidden="true" />
            {tr("Add expense", "खर्च जोड़ें")}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="flex flex-col gap-4 p-5 md:p-6 lg:col-span-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{tr("Total recorded spend", "कुल दर्ज खर्च")}</p>
            <p className="text-3xl font-bold tracking-tight">{formatINR(total)}</p>
          </div>
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={breakdown} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="var(--card)" strokeWidth={3}>
                  {breakdown.map((d) => (
                    <Cell key={d.key} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-muted-foreground">{tr("Entries", "प्रविष्टियाँ")}</span>
              <span className="text-xl font-bold">{expenses.length}</span>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {breakdown.map((d) => (
              <li key={d.key} className="flex items-start gap-2">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">{d.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatINR(d.value)} · {Math.round((d.value / total) * 100)}%
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col gap-4 p-5 md:p-6 lg:col-span-3">
          <CardHeader icon={Receipt} title={tr("Expense history", "खर्च इतिहास")} subtitle={tr("Most recent first", "सबसे नया पहले")} />
          <ul className="flex flex-col divide-y divide-border">
            {expenses.map((e) => {
              const c = expenseCategories[e.category];
              return (
                <li key={e.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.item}</p>
                      <p className="text-sm text-muted-foreground">
                        {e.date} · {pick(c)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold">{formatINR(e.amount)}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <AddExpenseModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
