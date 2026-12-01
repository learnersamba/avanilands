"use client";

import { reopenConsent } from "@/lib/consent-browser";

/** Footer link that opens the advertising-cookie question again (withdraw or give consent). */
export function CookieChoicesButton({ className = "", label = "Cookie choices" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={reopenConsent} className={className}>
      {label}
    </button>
  );
}
