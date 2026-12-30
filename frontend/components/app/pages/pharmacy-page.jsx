"use client";

import { useState } from "react";
import { CircleCheck, Clock, MapPin, Navigation, Star } from "lucide-react";
import { formatINR, pharmacies } from "@/lib/dose-data";
import { useDose } from "../dose-provider";
import { Badge, Button, Card, PageHeader } from "../ui";

export function PharmacyPage() {
  const { tr, pick, pushNotification, showToast } = useDose();
  const [reserved, setReserved] = useState({});
  const cheapest = Math.min(...pharmacies.map((p) => p.price));

  function reserve(p) {
    setReserved((r) => ({ ...r, [p.id]: true }));
    pushNotification({
      title: { en: `Refill reserved at ${p.name}`, hi: `${p.name} पर रीफ़िल आरक्षित` },
      detail: { en: `Demo reservation · est. ${formatINR(p.price)}`, hi: `डेमो आरक्षण · अनुमानित ${formatINR(p.price)}` },
    });
    showToast(
      tr(`Refill reserved (demo) at ${p.name}`, `${p.name} पर रीफ़िल आरक्षित (डेमो)`),
      "success",
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tr("Nearby pharmacies", "आस-पास की फ़ार्मेसी")}
        subtitle={tr("Synthetic demo pharmacies for refill cost comparison.", "रीफ़िल खर्च की तुलना के लिए कृत्रिम डेमो फ़ार्मेसी।")}
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {pharmacies.map((p) => (
          <Card key={p.id} as="article" className="flex flex-col gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="font-semibold text-balance">{p.name}</h2>
                <p className="flex items-center gap-1 text-sm">
                  <Star className="size-4 fill-[#f59e0b] text-[#f59e0b]" aria-hidden="true" />
                  <span className="font-semibold">{p.rating}</span>
                  <span className="text-muted-foreground">{tr(`(${p.reviews} reviews)`, `(${p.reviews} समीक्षाएँ)`)}</span>
                </p>
              </div>
              {p.tag && <Badge tone="primary">{pick(p.tag)}</Badge>}
            </div>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {p.address}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                {pick(p.hours)}
              </li>
              <li className="flex items-center gap-2">
                <Navigation className="size-4 shrink-0" aria-hidden="true" />
                {tr(`${p.distance} away`, `${p.distance} दूर`)}
              </li>
            </ul>
            <div className="flex items-end justify-between rounded-xl bg-muted/70 p-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{tr("Estimated refill price", "अनुमानित रीफ़िल कीमत")}</p>
                <p className="text-2xl font-bold tracking-tight">{formatINR(p.price)}</p>
              </div>
              {p.price === cheapest && <Badge tone="success">{tr("Lowest", "सबसे कम")}</Badge>}
            </div>
            <div className="mt-auto flex flex-col gap-2">
              <Button onClick={() => reserve(p)} disabled={reserved[p.id]} variant={reserved[p.id] ? "soft" : "primary"}>
                {reserved[p.id] ? tr("Reserved (Demo)", "आरक्षित (डेमो)") : tr("Reserve Refill (Demo)", "रीफ़िल आरक्षित करें (डेमो)")}
              </Button>
              <div role="status" aria-live="polite">
                {reserved[p.id] && (
                  <p className="flex items-start gap-2 rounded-xl bg-success-soft px-3 py-2.5 text-sm font-medium text-success animate-in fade-in slide-in-from-top-1">
                    <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {tr("Demo reservation placed. No real order was sent.", "डेमो आरक्षण हो गया। कोई असली ऑर्डर नहीं भेजा गया।")}
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
