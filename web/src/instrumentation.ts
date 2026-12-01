import { turnstileSecretProblem, turnstileSiteKeyProblem } from "@/lib/turnstile-config";

/**
 * Runs once when the server starts. In production, logs loudly if the
 * Cloudflare Turnstile keys are missing, so a broken setup shows up in the
 * logs at deploy time and not only when a customer's enquiry is refused.
 */
export function register() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_RUNTIME !== "nodejs") return;
  const setup = {
    siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    secretKey: process.env.TURNSTILE_SECRET_KEY,
  };
  for (const problem of [turnstileSiteKeyProblem(setup), turnstileSecretProblem(setup)]) {
    if (problem) console.error(`[startup] ${problem}`);
  }
}
