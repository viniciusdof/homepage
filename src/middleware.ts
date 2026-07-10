import { defineMiddleware } from "astro:middleware";

// Confirmed via direct API inspection: Bandcamp serves cover art and audio streams from
// numbered bcbits.com nodes (collection API returned f4.bcbits.com; Bandcamp's own docs
// recommend allowing the whole *.bcbits.com family since the node number isn't stable).
// Last.fm serves track art from its Fastly-backed CDN, lastfm.freetls.fastly.net.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' https://*.bcbits.com https://lastfm.freetls.fastly.net",
  "connect-src 'self'",
  "media-src 'self' https://*.bcbits.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  response.headers.set("Content-Security-Policy", CSP);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  return response;
});
