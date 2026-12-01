"use client";

import { Check, Link2, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";

import { useLang } from "@/i18n/client";
import { compareHref } from "@/lib/compare";
import { removePick, useComparePicks } from "@/lib/compare-store";

/** Table wrapper with the "Only show differences" switch. */
export function DifferencesToggle({ children }: { children: ReactNode }) {
  const [onlyDiff, setOnlyDiff] = useState(false);
  const { t } = useLang();
  return (
    <div data-diff-only={onlyDiff} className="group/compare">
      <label className="mb-4 inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={onlyDiff}
          onChange={(event) => setOnlyDiff(event.target.checked)}
          className="h-4 w-4 accent-forest"
        />
        {t.compare.onlyDifferences}
      </label>
      {children}
    </div>
  );
}

/** Takes a property out of this comparison (and the device's compare list). */
export function RemoveFromComparison({
  code,
  codes,
}: {
  code: string;
  codes: string[];
}) {
  const { t, lp } = useLang();
  return (
    <Link
      href={lp(compareHref(codes.filter((c) => c !== code)))}
      onClick={() => removePick(code)}
      aria-label={t.compare.remove(code)}
      className="inline-flex items-center gap-1 text-xs text-muted hover:text-red-700"
    >
      <X className="h-3.5 w-3.5" aria-hidden /> {t.compare.removeShort}
    </Link>
  );
}

/** WhatsApp and copy-link buttons for the comparison address. */
export function ShareComparison({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const { t } = useLang();
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(t.compare.shareText(url))}`}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2 rounded-lg bg-sand px-4 py-2.5 text-sm font-semibold text-forest-dark hover:bg-[#b8914c]"
      >
        <MessageCircle className="h-4 w-4" aria-hidden /> {t.compare.shareWhatsapp}
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {
            window.prompt(t.compare.copyPrompt, url);
          }
        }}
        className="inline-flex items-center gap-2 rounded-lg border border-forest/30 px-4 py-2.5 text-sm font-semibold text-forest hover:bg-forest/5"
      >
        {copied ? (
          <Check className="h-4 w-4" aria-hidden />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden />
        )}
        {copied ? t.compare.copied : t.compare.copy}
      </button>
    </div>
  );
}

/** On an empty comparison: offer the picks saved on this device. */
export function YourPicks() {
  const picks = useComparePicks();
  const { t, lp } = useLang();
  if (picks.length < 2) return null;
  return (
    <Link
      href={lp(compareHref(picks.map((p) => p.code)))}
      className="inline-flex rounded-lg bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-dark"
    >
      {t.compare.yourPicks(picks.length, picks.map((p) => p.code).join(", "))}
    </Link>
  );
}
