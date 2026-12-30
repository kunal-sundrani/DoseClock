"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CloudUpload,
  Download,
  FileText,
  FlaskConical,
  Info,
  Loader2,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDose } from "../dose-provider";
import { Badge, Button, ButtonLink, Card, Checkbox, InfoNote, PageHeader, ProgressBar, inputClass } from "../ui";

const ACCEPTED = ["pdf", "csv", "jpg", "jpeg", "png"];
const IMAGE_EXTS = ["jpg", "jpeg", "png"];
const MAX_BYTES = 8 * 1024 * 1024;
const LOW_CONFIDENCE_THRESHOLD = 55;
const UNREADABLE_TOKENS = ["", "?", "??", "unreadable", "illegible", "blurry", "n/a", "na"];

const SAMPLE_CSV = `test,value,unit,reference_range
Haemoglobin,13.4,g/dL,12-16
Fasting glucose,118,mg/dL,70-100
HbA1c,,%,<5.7
Total cholesterol,182,mg/dL,<200
`;

function field(label, value, unit = "", range = "", unreadable = false) {
  return {
    id: `${label}-${Math.random().toString(36).slice(2, 7)}`,
    label,
    value,
    unit,
    range,
    unreadable,
  };
}

const samples = {
  clear: () => ({
    type: "lab",
    name: "clear-lab-report-demo.pdf",
    rawText: "",
    confidence: null,
    fields: [
      field("Haemoglobin", "13.4", "g/dL", "12–16"),
      field("Fasting glucose", "118", "mg/dL", "70–100"),
      field("HbA1c", "6.4", "%", "< 5.7"),
      field("Total cholesterol", "182", "mg/dL", "< 200"),
    ],
  }),
  blurry: () => ({
    type: "lab",
    name: "blurry-lab-report-demo.jpg",
    rawText: "",
    confidence: null,
    fields: [
      field("Haemoglobin", "13.2", "g/dL", "12–16"),
      field("Fasting glucose", "", "mg/dL", "70–100", true),
      field("HbA1c", "", "%", "< 5.7", true),
      field("Total cholesterol", "179", "mg/dL", "< 200"),
    ],
  }),
  prescription: () => ({
    type: "prescription",
    name: "prescription-dr-meera-demo.pdf",
    rawText: "",
    confidence: null,
    fields: [
      field("Medicine", "DemoMed A"),
      field("Strength", "500 mg"),
      field("Frequency", "Once daily, morning"),
      field("Duration", "30 days"),
      field("Prescribed by", "Dr. Meera (demo)"),
    ],
  }),
};

const manualTemplates = {
  lab: [
    ["Haemoglobin", "g/dL"],
    ["Fasting glucose", "mg/dL"],
    ["HbA1c", "%"],
  ],
  prescription: [
    ["Medicine", ""],
    ["Strength", ""],
    ["Frequency", ""],
  ],
};

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("empty");
  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (names) => header.findIndex((h) => names.includes(h));
  const nameI = idx(["test", "name", "parameter", "item", "field"]);
  const valueI = idx(["value", "result", "reading"]);
  const unitI = idx(["unit", "units"]);
  const rangeI = idx(["reference_range", "range", "reference", "ref_range"]);
  if (nameI === -1 || valueI === -1) throw new Error("columns");
  return lines.slice(1, 41).map((line) => {
    const cols = splitCsvLine(line);
    const raw = (cols[valueI] ?? "").slice(0, 60);
    const unreadable = UNREADABLE_TOKENS.includes(raw.toLowerCase());
    return field(
      (cols[nameI] || "Unnamed value").slice(0, 60),
      unreadable ? "" : raw,
      unitI > -1 ? (cols[unitI] ?? "").slice(0, 20) : "",
      rangeI > -1 ? (cols[rangeI] ?? "").slice(0, 30) : "",
      unreadable,
    );
  });
}

/**
 * Parses raw OCR text for common lab markers and medicine/prescription lines.
 * Low confidence or missing numeric values are strictly marked unreadable so
 * the app never guesses.
 */
function parseOcrText(rawText, confidence, preferredDocType) {
  const text = (rawText || "").replace(/\r/g, "\n");
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const lowConfidence = typeof confidence === "number" && confidence < LOW_CONFIDENCE_THRESHOLD;
  const extracted = [];

  const labRules = [
    {
      label: "Fasting glucose",
      regex: /(?:fasting\s*(?:blood\s*)?glucose|fbs|fasting\s*sugar)[^0-9\n]{0,18}(\d{2,3}(?:\.\d+)?)/i,
      unit: "mg/dL",
      range: "70–100",
    },
    {
      label: "HbA1c",
      regex: /(?:hba1c|glycated\s*h(?:a)?emoglobin)[^0-9\n]{0,18}(\d{1,2}(?:\.\d+)?)/i,
      unit: "%",
      range: "< 5.7",
    },
    {
      label: "Haemoglobin",
      regex: /(?:h(?:a)?emoglobin|\bhb\b)[^0-9\n]{0,18}(\d{1,2}(?:\.\d+)?)/i,
      unit: "g/dL",
      range: "12–16",
    },
    {
      label: "Total cholesterol",
      regex: /(?:total\s*cholesterol|cholesterol)[^0-9\n]{0,18}(\d{2,3}(?:\.\d+)?)/i,
      unit: "mg/dL",
      range: "< 200",
    },
  ];

  for (const rule of labRules) {
    const match = text.match(rule.regex);
    if (match) {
      extracted.push(field(rule.label, lowConfidence ? "" : match[1], rule.unit, rule.range, lowConfidence));
    }
  }

  // Blood pressure (Systolic/Diastolic)
  const bpMatch = text.match(/(?:blood\s*pressure|\bbp\b)[^0-9\n]{0,18}(\d{2,3})\s*[/\\]\s*(\d{2,3})/i);
  if (bpMatch) {
    extracted.push(field("Systolic BP", lowConfidence ? "" : bpMatch[1], "mmHg", "< 120", lowConfidence));
    extracted.push(field("Diastolic BP", lowConfidence ? "" : bpMatch[2], "mmHg", "< 80", lowConfidence));
  }

  // Medicine / prescription lines (name + strength like 500 mg / 5 ml / 250 mcg)
  const medRegex = /\b([A-Za-z][A-Za-z0-9\- ]{2,28}?)\s+(\d{1,4}(?:\.\d+)?\s*(?:mg|ml|mcg|gm|g|iu))\b/i;
  const seenMeds = new Set();
  for (const line of lines) {
    const m = line.match(medRegex);
    if (!m) continue;
    const medName = m[1].replace(/^(?:tab|tablet|cap|capsule|syp|syrup|inj|rx|medicine)\.?\s+/i, "").trim();
    const strength = m[2].replace(/\s+/g, " ").trim();
    const key = `${medName.toLowerCase()} ${strength.toLowerCase()}`;
    if (medName.length < 2 || seenMeds.has(key)) continue;
    seenMeds.add(key);
    extracted.push(
      field(
        `Medicine (${seenMeds.size})`,
        lowConfidence ? "" : `${medName} ${strength}`,
        "",
        "",
        lowConfidence,
      ),
    );
    if (seenMeds.size >= 6) break;
  }

  // Determine detected type
  const hasMeds = seenMeds.size > 0;
  const hasLabs = extracted.length > seenMeds.size;
  const detectedType = hasMeds && !hasLabs ? "prescription" : hasLabs ? "lab" : preferredDocType;

  // If nothing structured could be parsed, always return manual-entry template
  if (extracted.length === 0) {
    return {
      type: detectedType,
      fields: manualTemplates[detectedType].map(([label, unit]) =>
        field(label, "", unit, "", true),
      ),
      unmatched: true,
    };
  }

  return { type: detectedType, fields: extracted, unmatched: false };
}

function Stepper({ step }) {
  const { tr } = useDose();
  const steps = [
    tr("Upload", "अपलोड"),
    tr("Review extracted data", "निकाले गए डेटा की समीक्षा"),
    tr("Confirm & save", "पुष्टि करें और सहेजें"),
  ];
  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map((label, i) => {
        const n = i + 1;
        const done = step > n;
        const current = step === n;
        return (
          <li key={label} aria-current={current ? "step" : undefined} className="flex flex-col gap-2">
            <div className={cn("h-1.5 rounded-full", done || current ? "bg-primary" : "bg-border")} />
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  done && "bg-primary text-primary-foreground",
                  current && "bg-secondary text-secondary-foreground ring-2 ring-primary",
                  !done && !current && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden="true" /> : n}
              </span>
              <span className={cn("text-sm font-semibold leading-tight", current ? "text-foreground" : "text-muted-foreground")}>
                {label}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function UploadPage() {
  const { tr, addReport, pushNotification } = useDose();
  const [step, setStep] = useState(1);
  const [docType, setDocType] = useState("lab");
  const [fileName, setFileName] = useState("");
  const [fields, setFields] = useState([]);
  const [rawText, setRawText] = useState("");
  const [ocrConfidence, setOcrConfidence] = useState(null);
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [checked, setChecked] = useState(false);
  const inputRef = useRef(null);

  const blocked = fields.filter((f) => f.unreadable && !f.value.trim());
  const canConfirm = fields.length > 0 && blocked.length === 0 && checked;

  function loadExtraction({ type, name, fields: next, rawText: raw = "", confidence = null }, message = "") {
    setDocType(type);
    setFileName(name);
    setFields(next);
    setRawText(raw);
    setOcrConfidence(confidence);
    setNote(message);
    setError("");
    setChecked(false);
    setStep(2);
  }

  async function runImageOcr(file) {
    setError("");
    setOcrRunning(true);
    setOcrProgress(5);
    setOcrStatus(tr("Initializing OCR engine…", "OCR इंजन शुरू हो रहा है…"));

    try {
      const mod = await import("tesseract.js");
      const Tesseract = mod.default ?? mod;
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status) {
            setOcrStatus(m.status.charAt(0).toUpperCase() + m.status.slice(1));
          }
          if (typeof m.progress === "number") {
            setOcrProgress(Math.max(5, Math.round(m.progress * 100)));
          }
        },
      });

      const extractedText = result?.data?.text || "";
      const confidence =
        typeof result?.data?.confidence === "number"
          ? Math.round(result.data.confidence)
          : null;

      const parsed = parseOcrText(extractedText, confidence, docType);
      const lowConf = confidence !== null && confidence < LOW_CONFIDENCE_THRESHOLD;

      let message = "";
      if (lowConf) {
        message = tr(
          `OCR confidence was low (${confidence}%). Affected fields are left blank — DoseClock never guesses.`,
          `OCR विश्वसनीयता कम थी (${confidence}%)। प्रभावित मान खाली छोड़े गए हैं — DoseClock कभी अनुमान नहीं लगाता।`,
        );
      } else if (parsed.unmatched) {
        message = tr(
          "No structured lab or medicine lines were recognized automatically. Check the raw OCR text below and enter values manually.",
          "कोई संरचित लैब या दवा पंक्ति अपने-आप नहीं पहचानी जा सकी। नीचे कच्चा OCR पाठ देखें और मान स्वयं भरें।",
        );
      } else if (confidence !== null) {
        message = tr(
          `OCR complete (${confidence}% confidence). Please verify every extracted value against the original image.`,
          `OCR पूर्ण (${confidence}% विश्वसनीयता)। कृपया हर मान मूल इमेज से मिलाकर जाँचें।`,
        );
      }

      loadExtraction(
        {
          type: parsed.type,
          name: file.name,
          fields: parsed.fields,
          rawText: extractedText,
          confidence,
        },
        message,
      );
    } catch (err) {
      console.error("OCR failed:", err);
      loadExtraction(
        {
          type: docType,
          name: file.name,
          fields: manualTemplates[docType].map(([label, unit]) => field(label, "", unit, "", true)),
          rawText: "",
          confidence: null,
        },
        tr(
          "Browser OCR could not process this image. Enter each value manually — DoseClock never guesses.",
          "ब्राउज़र OCR इस इमेज को प्रोसेस नहीं कर सका। हर मान स्वयं भरें — DoseClock कभी अनुमान नहीं लगाता।",
        ),
      );
    } finally {
      setOcrRunning(false);
      setOcrProgress(0);
      setOcrStatus("");
    }
  }

  async function handleFile(file) {
    if (!file || ocrRunning) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ACCEPTED.includes(ext)) {
      setError(tr("Unsupported file. Use PDF, CSV, JPG or PNG.", "असमर्थित फ़ाइल। PDF, CSV, JPG या PNG उपयोग करें।"));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(tr("File is larger than 8 MB.", "फ़ाइल 8 MB से बड़ी है।"));
      return;
    }
    if (ext === "csv") {
      try {
        const parsed = parseCsv(await file.text());
        const unreadable = parsed.filter((f) => f.unreadable).length;
        loadExtraction(
          { type: docType, name: file.name, fields: parsed },
          unreadable
            ? tr(`${unreadable} empty or unreadable value(s) found — enter them manually.`, `${unreadable} खाली या अपठनीय मान मिले — इन्हें स्वयं भरें।`)
            : "",
        );
      } catch {
        setError(
          tr(
            "Couldn't read this CSV. It needs a header row with at least 'test' and 'value' columns.",
            "यह CSV पढ़ी नहीं जा सकी। इसमें कम से कम 'test' और 'value' कॉलम वाली हेडर पंक्ति होनी चाहिए।",
          ),
        );
      }
      return;
    }
    if (IMAGE_EXTS.includes(ext)) {
      await runImageOcr(file);
      return;
    }
    // PDF fallback: safe manual verification draft
    loadExtraction(
      {
        type: docType,
        name: file.name,
        fields: manualTemplates[docType].map(([label, unit]) => field(label, "", unit, "", true)),
        rawText: "",
        confidence: null,
      },
      tr(
        "Direct browser OCR supports JPG and PNG images. For PDF files, copy each value from your document below (or upload a screenshot as PNG/JPG). DoseClock never guesses.",
        "ब्राउज़र OCR सीधे JPG और PNG इमेज पढ़ता है। PDF फ़ाइलों के लिए नीचे अपने दस्तावेज़ से मान भरें (या PNG/JPG स्क्रीनशॉट अपलोड करें)। DoseClock कभी अनुमान नहीं लगाता।",
      ),
    );
  }

  function updateField(id, value) {
    setFields((list) => list.map((f) => (f.id === id ? { ...f, value: value.slice(0, 60) } : f)));
  }

  async function confirm() {
    if (!canConfirm) return;
    const summary = fields
      .slice(0, 4)
      .map((f) => `${f.label} ${f.value}${f.unit ? ` ${f.unit}` : ""}`)
      .join(" · ");
    const isLab = docType === "lab";
    const result = await addReport({
      title: {
        en: isLab ? `Lab report — ${fileName}` : `Prescription — ${fileName}`,
        hi: isLab ? `लैब रिपोर्ट — ${fileName}` : `पर्चा — ${fileName}`,
      },
      date: { en: "28 Dec 2026", hi: "28 दिसंबर 2026" },
      isoDate: "2026-12-28",
      docType: isLab ? "Lab report" : "Prescription",
      status: "Verified",
      type: fileName.toLowerCase().endsWith(".csv") ? "csv" : docType,
      summary: { en: summary, hi: summary },
    });
    if (result && result.ok === false) return;
    pushNotification({
      title: { en: `Report verified: ${fileName}`, hi: `रिपोर्ट सत्यापित: ${fileName}` },
      detail: { en: `${fields.length} values confirmed by you`, hi: `${fields.length} मान आपने पुष्टि किए` },
    });
    setStep(3);
  }

  function reset() {
    setStep(1);
    setFields([]);
    setFileName("");
    setRawText("");
    setOcrConfidence(null);
    setNote("");
    setError("");
    setChecked(false);
    if (inputRef.current) inputRef.current.value = "";
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doseclock-sample-lab.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Upload a medical document", "मेडिकल दस्तावेज़ अपलोड करें")}
        subtitle={tr(
          "Upload a synthetic lab report or prescription image (OCR), CSV, or PDF, then review every extracted value.",
          "कोई कृत्रिम लैब रिपोर्ट या पर्चा इमेज (OCR), CSV या PDF अपलोड करें, फिर हर मान की समीक्षा करें।",
        )}
      />
      <Stepper step={step} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col gap-5 p-5 md:p-6 lg:col-span-2">
          {step === 1 && (
            <>
              <div role="tablist" aria-label={tr("Document type", "दस्तावेज़ का प्रकार")} className="flex self-start rounded-xl bg-muted p-1">
                {[
                  { id: "lab", icon: FlaskConical, label: tr("Lab report", "लैब रिपोर्ट") },
                  { id: "prescription", icon: FileText, label: tr("Prescription", "पर्चा") },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={docType === tab.id}
                    onClick={() => setDocType(tab.id)}
                    className={cn(
                      "flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors",
                      docType === tab.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <tab.icon className="size-4" aria-hidden="true" />
                    {tab.label}
                  </button>
                ))}
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:outline-2 focus-within:outline-ring",
                  dragging ? "border-primary bg-secondary/60" : "border-input bg-muted/40 hover:border-primary/60 hover:bg-secondary/30",
                  ocrRunning && "pointer-events-none opacity-80",
                )}
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                  {ocrRunning ? (
                    <Loader2 className="size-7 animate-spin" aria-hidden="true" />
                  ) : (
                    <CloudUpload className="size-7" aria-hidden="true" />
                  )}
                </span>
                <span className="text-base font-semibold text-foreground">
                  {ocrRunning
                    ? tr("Running client-side OCR…", "ब्राउज़र में OCR चल रहा है…")
                    : tr("Drag & drop a file, or click to browse", "फ़ाइल यहाँ खींचें या चुनने के लिए क्लिक करें")}
                </span>
                <span className="text-sm text-muted-foreground">
                  {tr("JPG/PNG (real OCR), CSV (auto-parsed), PDF (manual draft) · Synthetic data only", "JPG/PNG (असली OCR), CSV (ऑटो-पार्स), PDF (मैनुअल ड्राफ़्ट) · केवल कृत्रिम डेटा")}
                </span>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.csv,.jpg,.jpeg,.png"
                  disabled={ocrRunning}
                  className="sr-only"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>

              {ocrRunning && (
                <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-secondary/40 p-4">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>{ocrStatus || tr("Reading text…", "पाठ पढ़ा जा रहा है…")}</span>
                    <span className="font-semibold text-primary">{ocrProgress}%</span>
                  </div>
                  <ProgressBar value={ocrProgress} max={100} tone="primary" label={tr("OCR progress", "OCR प्रगति")} />
                </div>
              )}

              {error && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <InfoNote icon={ShieldCheck}>
                {tr(
                  "Use synthetic documents only. Image OCR runs privately inside your browser — anything unclear is left blank for you to fill in, never guessed.",
                  "केवल कृत्रिम दस्तावेज़ उपयोग करें। इमेज OCR निजी रूप से आपके ब्राउज़र में चलता है — जो साफ़ न हो उसे खाली छोड़ा जाता है, कभी अनुमान नहीं लगाया जाता।",
                )}
              </InfoNote>
            </>
          )}

          {step === 2 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <ScanLine className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">{tr("Review extracted data", "निकाले गए डेटा की समीक्षा")}</p>
                    <p className="break-all text-sm text-muted-foreground">
                      {fileName}
                      {ocrConfidence !== null && ` · OCR ${ocrConfidence}%`}
                    </p>
                  </div>
                </div>
                <Badge tone={blocked.length ? "danger" : "success"}>
                  {blocked.length
                    ? tr(`${blocked.length} need manual entry`, `${blocked.length} स्वयं भरने हैं`)
                    : tr("All values filled", "सभी मान भरे गए")}
                </Badge>
              </div>

              {note && <InfoNote tone="warning" icon={Info}>{note}</InfoNote>}

              {rawText && (
                <details className="rounded-xl border border-border bg-muted/40 p-3">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-foreground">
                    <span>{tr("View raw extracted OCR text", "कच्चा OCR पाठ देखें")}</span>
                    <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                  </summary>
                  <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground">
                    {rawText}
                  </pre>
                </details>
              )}

              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fields.map((f) => {
                  const missing = f.unreadable && !f.value.trim();
                  const inputId = `field-${f.id}`;
                  return (
                    <li
                      key={f.id}
                      className={cn(
                        "flex flex-col gap-2 rounded-xl border p-4",
                        missing ? "border-danger/40 bg-danger-soft/40" : f.unreadable ? "border-warning/40 bg-warning-soft/40" : "border-border",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor={inputId} className="text-sm font-semibold">
                          {f.label}
                        </label>
                        {missing ? (
                          <Badge tone="danger">{tr("Needs manual entry — never guessed", "स्वयं भरें — कभी अनुमान नहीं")}</Badge>
                        ) : f.unreadable ? (
                          <Badge tone="warning">{tr("Entered manually", "स्वयं भरा गया")}</Badge>
                        ) : (
                          <Badge tone="success">{tr("Read clearly", "साफ़ पढ़ा गया")}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          id={inputId}
                          value={f.value}
                          onChange={(e) => updateField(f.id, e.target.value)}
                          placeholder={missing ? tr("Type value from document", "दस्तावेज़ से मान लिखें") : ""}
                          aria-invalid={missing}
                          className={cn(inputClass, missing && "border-danger/50")}
                        />
                        {f.unit && <span className="shrink-0 text-sm font-medium text-muted-foreground">{f.unit}</span>}
                      </div>
                      {f.range && (
                        <p className="text-xs text-muted-foreground">
                          {tr(`Lab reference range: ${f.range}`, `लैब संदर्भ सीमा: ${f.range}`)}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>

              <Checkbox
                checked={checked}
                onChange={setChecked}
                label={tr("I compared every value with the original document", "मैंने हर मान मूल दस्तावेज़ से मिलाया है")}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="ghost" onClick={reset}>
                  {tr("Start over", "फिर से शुरू करें")}
                </Button>
                <div className="flex flex-col items-end gap-1">
                  <Button onClick={confirm} disabled={!canConfirm}>
                    <Check aria-hidden="true" />
                    {tr("Confirm & save", "पुष्टि करें और सहेजें")}
                  </Button>
                  {!canConfirm && (
                    <p className="text-xs text-muted-foreground">
                      {blocked.length
                        ? tr("Fill every highlighted value to continue.", "आगे बढ़ने के लिए हर चिह्नित मान भरें।")
                        : tr("Tick the confirmation box to continue.", "आगे बढ़ने के लिए पुष्टि बॉक्स चुनें।")}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="flex flex-col items-center gap-4 py-10 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
                <CircleCheck className="size-8" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold">{tr("Report verified and saved", "रिपोर्ट सत्यापित और सहेजी गई")}</h2>
                <p className="max-w-md leading-relaxed text-muted-foreground text-pretty">
                  {tr(
                    `${fields.length} values from ${fileName} were confirmed by you and added to Reports & trends.`,
                    `${fileName} के ${fields.length} मान आपने पुष्टि किए और रिपोर्ट व रुझान में जोड़े गए।`,
                  )}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="outline" onClick={reset}>
                  {tr("Upload another", "एक और अपलोड करें")}
                </Button>
                <ButtonLink href="/reports">
                  {tr("View reports & trends", "रिपोर्ट और रुझान देखें")}
                  <ArrowRight aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          )}
        </Card>

        <Card className="flex flex-col gap-4 self-start p-5" as="aside">
          <div>
            <h2 className="font-semibold">{tr("Try a sample", "नमूना आज़माएँ")}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {tr("Synthetic documents to explore the review flow.", "समीक्षा प्रक्रिया देखने के लिए कृत्रिम दस्तावेज़।")}
            </p>
          </div>
          <ul className="flex flex-col gap-2">
            {[
              { key: "clear", icon: FlaskConical, label: tr("Clear lab report", "साफ़ लैब रिपोर्ट"), tag: tr("Demo", "डेमो"), tone: "primary" },
              { key: "blurry", icon: ScanLine, label: tr("Blurry lab report", "धुंधली लैब रिपोर्ट"), tag: tr("Safety test", "सुरक्षा जाँच"), tone: "warning" },
              { key: "prescription", icon: FileText, label: tr("Prescription", "पर्चा"), tag: tr("Demo", "डेमो"), tone: "primary" },
            ].map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() =>
                    loadExtraction(
                      samples[s.key](),
                      s.key === "blurry"
                        ? tr("Two values were too blurry to read. They are left blank for you — DoseClock never guesses.", "दो मान पढ़ने के लिए बहुत धुंधले थे। इन्हें आपके लिए खाली छोड़ा गया है — DoseClock कभी अनुमान नहीं लगाता।")
                        : "",
                    )
                  }
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-left transition-colors hover:border-primary/40 hover:bg-secondary/40"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <s.icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold">{s.label}</span>
                  </span>
                  <Badge tone={s.tone} dot={false}>
                    {s.tag}
                  </Badge>
                </button>
              </li>
            ))}
          </ul>
          <Button variant="soft" onClick={downloadSample}>
            <Download aria-hidden="true" />
            {tr("Download sample CSV", "नमूना CSV डाउनलोड करें")}
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {tr("The sample CSV has one blank value so you can see the manual-entry safety check.", "नमूना CSV में एक मान खाली है ताकि आप स्वयं भरने वाली सुरक्षा जाँच देख सकें।")}
          </p>
        </Card>
      </div>
    </div>
  );
}
