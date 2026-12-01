/**
 * Cloudflare Turnstile setup checks, shared by next.config.ts (build) and
 * src/instrumentation.ts (server start). No "server-only" import so the
 * build config can use it.
 */

/** Cloudflare's public testing keys (always pass, always fail, or force a challenge). */
const TEST_KEY = /^[123]x0{20,}AA$/;

export type TurnstileSetup = { siteKey?: string; secretKey?: string };

/** Returns why the bot check can't work in production, or null when the site key looks right. */
export function turnstileSiteKeyProblem({ siteKey }: TurnstileSetup): string | null {
  const key = siteKey?.trim() ?? "";
  if (!key) {
    return (
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY is not set. Without it every enquiry and site-visit " +
      "request is refused in production. Set it in apphosting.yaml (availability: [BUILD, RUNTIME])."
    );
  }
  if (TEST_KEY.test(key)) {
    return (
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY is one of Cloudflare's testing keys. Use the real site key " +
      "from the Cloudflare dashboard for production."
    );
  }
  return null;
}

/** Returns why the server can't verify bot checks, or null when the secret is present. */
export function turnstileSecretProblem({ secretKey }: TurnstileSetup): string | null {
  const key = secretKey?.trim() ?? "";
  if (!key) {
    return (
      "TURNSTILE_SECRET_KEY is not set: every enquiry and site-visit request is refused. " +
      "Set the turnstile-secret-key secret and uncomment it in apphosting.yaml."
    );
  }
  if (TEST_KEY.test(key)) {
    return "TURNSTILE_SECRET_KEY is one of Cloudflare's testing keys: bots are not being stopped.";
  }
  return null;
}
