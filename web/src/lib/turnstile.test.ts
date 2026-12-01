import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { botCheckUnavailableMessage, verifyTurnstile } from "@/lib/turnstile";
import { turnstileSecretProblem, turnstileSiteKeyProblem } from "@/lib/turnstile-config";

function cloudflareSays(success: boolean, errorCodes: string[] = []) {
  const fetchMock = vi.fn(async () => Response.json({ success, "error-codes": errorCodes }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("bot check", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("refuses a missing token without asking Cloudflare", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const fetchMock = cloudflareSays(true);
    expect(await verifyTurnstile(null, "1.2.3.4")).toBe("failed");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses a token Cloudflare rejects", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    cloudflareSays(false);
    expect(await verifyTurnstile("forged", null)).toBe("failed");
  });

  it("accepts a token Cloudflare confirms, sending the visitor IP", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const fetchMock = cloudflareSays(true);
    expect(await verifyTurnstile("good", "1.2.3.4")).toBe("passed");
    const body = (
      fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    )[1].body as URLSearchParams;
    expect(body.get("remoteip")).toBe("1.2.3.4");
  });

  it("refuses when Cloudflare can't be reached", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile("good", null)).toBe("failed");
  });

  it("refuses everything in production when the secret is missing", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile("good", null)).toBe("unavailable");
    expect(log).toHaveBeenCalledWith(expect.stringContaining("TURNSTILE_SECRET_KEY is missing"));
  });

  it("skips the check in development when the secret is missing", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(await verifyTurnstile(null, null)).toBe("passed");
  });

  it("treats a secret Cloudflare doesn't recognise as a setup problem", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "wrong");
    cloudflareSays(false, ["invalid-input-secret"]);
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile("good", null)).toBe("unavailable");
  });
});

describe("message when the bot check isn't set up", () => {
  it("offers phone and WhatsApp when both are set", () => {
    expect(botCheckUnavailableMessage({ phone: "+91 90000 00001", whatsapp: "+91 90000 00002" })).toContain(
      "call us on +91 90000 00001 or WhatsApp us on +91 90000 00002",
    );
  });

  it("merges the same number for call and WhatsApp", () => {
    expect(botCheckUnavailableMessage({ phone: "+91 90000 00001", whatsapp: "+91 90000 00001" })).toContain(
      "call or WhatsApp us on +91 90000 00001",
    );
  });

  it("points to the Contact page when no number is set", () => {
    const message = botCheckUnavailableMessage({ phone: null, whatsapp: " " });
    expect(message).toContain("Contact page");
    expect(message).not.toContain("try again");
  });
});

describe("Turnstile setup checks", () => {
  it("flags a missing site key", () => {
    expect(turnstileSiteKeyProblem({ siteKey: "" })).toContain("not set");
    expect(turnstileSiteKeyProblem({})).toContain("not set");
  });

  it("flags Cloudflare's testing keys", () => {
    expect(turnstileSiteKeyProblem({ siteKey: "1x00000000000000000000AA" })).toContain("testing");
    expect(turnstileSecretProblem({ secretKey: "1x0000000000000000000000000000000AA" })).toContain("testing");
  });

  it("accepts real-looking keys", () => {
    expect(turnstileSiteKeyProblem({ siteKey: "0x4AAAAAAABkMYinukE8nzY" })).toBeNull();
    expect(turnstileSecretProblem({ secretKey: "0x4AAAAAAABkMYinukE8nzYsecret" })).toBeNull();
  });

  it("flags a missing secret", () => {
    expect(turnstileSecretProblem({ secretKey: undefined })).toContain("not set");
  });
});
