import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { turnstileSiteKeyProblem } from "./src/lib/turnstile-config";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const isDev = process.env.NODE_ENV !== "production";
// Map tile server (property maps). Defaults to OpenStreetMap; at launch set
// NEXT_PUBLIC_MAP_TILE_URL to a provider with a plan for public traffic.
const tileOrigin = (() => {
  try {
    return new URL((process.env.NEXT_PUBLIC_MAP_TILE_URL ?? "").replace(/\{[a-z]\}/g, "a")).origin;
  } catch {
    return "https://tile.openstreetmap.org";
  }
})();

// Meta Pixel (decision 133): only allowed when a pixel id is set. The script
// still runs only after the visitor agrees to advertising cookies.
const meta = /^\d{5,20}$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "");
const metaScript = meta ? " https://connect.facebook.net" : "";
const metaSend = meta ? " https://www.facebook.com https://connect.facebook.net" : "";

/**
 * Content-Security-Policy (docs/01-architecture.md §6). Next.js needs
 * inline scripts for its static pages; dev mode also needs eval for fast refresh.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${metaScript}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase} https://img.youtube.com https://i.ytimg.com ${tileOrigin}${meta ? " https://www.facebook.com" : ""}`,
  "font-src 'self'",
  `connect-src 'self' ${supabase}${metaSend}${isDev ? " ws:" : ""}`,
  `media-src 'self' ${supabase}`,
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  isDev ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Crawlers and link previews get titles, descriptions and canonical links in
  // <head> (Google only trusts a canonical link there). This is Next.js's own
  // list plus Googlebot, which Next.js leaves out because it runs JavaScript.
  // People's browsers keep the streamed metadata: blocking it for everyone
  // left pages like /land without a static shell.
  htmlLimitedBots:
    /Googlebot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // www.<domain> → <domain> on any host (Firebase App Hosting serves both
  // names; decision 132). Only when the site address is a real domain.
  async redirects() {
    const site = (() => {
      try {
        return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
      } catch {
        return null;
      }
    })();
    if (!site || site.hostname === "localhost" || site.hostname.startsWith("www.")) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: `www.${site.hostname}` }],
        destination: `${site.origin}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Hosts whose CDN can't be told about cache refreshes (Firebase App
      // Hosting, decision 132; set in apphosting.yaml): pages must not be
      // stored at the CDN, or admin changes would show up to an hour late.
      // The server's own cache still answers fast and is refreshed at once.
      // Files under /_next/static, /api answers and files with an extension
      // (images, sitemap.xml, robots.txt) keep their own caching.
      ...(process.env.CDN_PAGE_CACHE === "off"
        ? [
            {
              source: "/((?!_next/|api/|.*\\.[a-z0-9]+$).*)",
              headers: [{ key: "Cache-Control", value: "private, no-cache, max-age=0, must-revalidate" }],
            },
          ]
        : []),
    ];
  },
};

/**
 * Production builds stop when the Turnstile site key is missing: without it
 * every enquiry and site-visit request is refused, and the key is built into
 * the page code, so it can't be fixed without a new build anyway. Set
 * ALLOW_MISSING_TURNSTILE=1 to build anyway (for example a local test build).
 * A testing key only warns, so local `next build` with .env.local still works.
 * The secret key is runtime-only on App Hosting; src/instrumentation.ts
 * checks it when the server starts.
 */
function checkProductionBuild() {
  const problem = turnstileSiteKeyProblem({ siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY });
  if (!problem) return;
  const testKey = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
  if (testKey || process.env.ALLOW_MISSING_TURNSTILE === "1") {
    console.warn(`\n⚠  ${problem}\n`);
    return;
  }
  throw new Error(`\n\nBuild stopped: ${problem}\nSet ALLOW_MISSING_TURNSTILE=1 to build anyway.\n`);
}

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD) checkProductionBuild();
  return nextConfig;
}
