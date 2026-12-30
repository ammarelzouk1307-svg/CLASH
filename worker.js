// Minimal Wrangler entry: keep the complete Worker implementation in clash-entry.js.
// This avoids Cloudflare parsing the oversized stale embedded bundle from worker.js.
export { default } from "./clash-entry.js";
