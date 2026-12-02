/** Display helpers shared by every page. Indian number formats throughout. */

import { dict, type Lang } from "@/i18n";

export type AreaUnit = "sq_ft" | "sq_yd" | "sq_m" | "cent" | "gunta" | "acre";


const indian = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const indianWhole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function formatNumber(value: number): string {
  return indian.format(value);
}

/** "25 cents", "1 acre", "200 sq yd" (in Telugu: "25 సెంట్లు"). */
export function formatArea(value: number | null, unit: AreaUnit, lang: Lang = "en"): string {
  if (value == null) return "—";
  const labels = dict(lang).units[unit];
  return `${indian.format(value)} ${value === 1 ? labels.one : labels.many}`;
}

/** "10,890 sq ft" — shown next to other units so land can be compared. */
export function formatSqft(value: number | null, lang: Lang = "en"): string | null {
  return value == null ? null : `${indianWhole.format(Math.round(value))} ${dict(lang).units.sq_ft.many}`;
}

export function unitLabel(unit: AreaUnit, lang: Lang = "en"): string {
  return dict(lang).units[unit].one;
}

/** ₹45,00,000 */
export function formatRupees(value: number): string {
  return `₹${indianWhole.format(Math.round(value))}`;
}

/** ₹45 L · ₹1.2 Cr · ₹85,000 — the short form used on cards (Telugu: ₹45 లక్షలు). */
export function formatRupeesShort(value: number, lang: Lang = "en"): string {
  const trim = (n: number) => n.toFixed(2).replace(/\.?0+$/, "");
  const { lakh, crore } = dict(lang).units;
  if (value >= 1_00_00_000) return `₹${trim(value / 1_00_00_000)} ${crore}`;
  if (value >= 1_00_000) return `₹${trim(value / 1_00_000)} ${lakh}`;
  return formatRupees(value);
}

/** English labels (emails, admin-facing text); pages use the helpers below. */
export const facingLabels: Record<string, string> = dict("en").facing;
export const approvalLabels: Record<string, string> = dict("en").approval;

export function facingLabel(facing: string, lang: Lang = "en"): string {
  return dict(lang).facing[facing] ?? facing;
}

export function approvalLabel(approval: string, lang: Lang = "en"): string {
  return dict(lang).approval[approval] ?? approval;
}

export const availabilityLabels = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
} as const;

export type Availability = keyof typeof availabilityLabels;

/**
 * "Anandapuram, Visakhapatnam". Names that repeat (an area entered with the same
 * name as its town, or a district named after its city) are shown once.
 */
export function placeLabel(...parts: (string | null | undefined)[]): string {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const part of parts) {
    const name = part?.trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    names.push(name);
  }
  return names.join(", ");
}

/** Digits only, for tel: and wa.me links. */
export function digits(value: string): string {
  return value.replace(/\D/g, "");
}

export function whatsappLink(number: string, message?: string): string {
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits(number)}${text}`;
}

/** "512 KB", "1.5 MB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
