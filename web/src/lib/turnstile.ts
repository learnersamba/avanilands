import "server-only";

/**
 * Result of the Cloudflare Turnstile bot check (decision 14):
 * - "passed": Cloudflare confirmed the token.
 * - "failed": no token, a rejected token, or Cloudflare couldn't be reached.
 *   The visitor can try again.
 * - "unavailable": the site isn't set up for the check (no secret key in
 *   production), so trying again can't help. Forms show a "contact us" message
 *   and the server logs an error.
 */
export type BotCheck = "passed" | "failed" | "unavailable";

/**
 * Without a secret key the check is skipped in development only; in
 * production a missing key refuses everything rather than letting bots in.
 */
export async function verifyTurnstile(token: string | null, ip: string | null): Promise<BotCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "TURNSTILE_SECRET_KEY is missing: enquiries and site-visit requests are refused. " +
          "Set the turnstile-secret-key secret and uncomment it in apphosting.yaml.",
      );
      return "unavailable";
    }
    return "passed";
  }
  if (!token) return "failed";
  try {
    const body = new URLSearchParams({ secret, response: token, ...(ip && { remoteip: ip }) });
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8_000),
    });
    const result = (await response.json()) as { success?: boolean; "error-codes"?: string[] };
    if (result.success === true) return "passed";
    // A wrong secret is a setup problem, not a robot: say so in the log.
    const codes = result["error-codes"] ?? [];
    if (codes.includes("invalid-input-secret") || codes.includes("missing-input-secret")) {
      console.error("Turnstile rejected our secret key:", codes.join(", "));
      return "unavailable";
    }
    return "failed";
  } catch (error) {
    console.error("Turnstile check failed", error);
    return "failed";
  }
}

export const BOT_CHECK_FAILED_MESSAGE =
  "We couldn't confirm you're not a robot. Please wait a moment and try again.";

/**
 * Shown when the bot check isn't set up: waiting won't help, so point the
 * visitor to phone or WhatsApp instead.
 */
export function botCheckUnavailableMessage(contact: { phone: string | null; whatsapp: string | null }): string {
  const phone = contact.phone?.trim();
  const whatsapp = contact.whatsapp?.trim();
  const ways =
    phone && whatsapp && phone !== whatsapp
      ? `call us on ${phone} or WhatsApp us on ${whatsapp}`
      : phone && whatsapp
        ? `call or WhatsApp us on ${phone}`
        : phone
          ? `call us on ${phone}`
          : whatsapp
            ? `WhatsApp us on ${whatsapp}`
            : "contact us using the details on our Contact page";
  return `Sorry, our online form isn't working right now. Please ${ways} and we'll help you straight away.`;
}
