import { createOutline, validateOutlineInput } from "./planner.js";

const VERSION = "1.0.0";
const UPSTREAM = "https://github.com/presenton/presenton";
const HEADERS = {
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY"
};
const PAGE_CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'";
function json(body, status = 200, extra = {}) { return new Response(JSON.stringify(body, null, 2), { status, headers: { ...HEADERS, "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", ...extra } }); }

export async function routeRequest(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS" && url.pathname === "/api/outline") return new Response(null, { status: 204, headers: { ...HEADERS, "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (url.pathname === "/health" && ["GET", "HEAD"].includes(request.method)) return json({ status: "ok", service: "jae-presentation-builder", version: VERSION });
  if (url.pathname === "/api/capabilities" && request.method === "GET") return json({ service: "jae-presentation-builder", version: VERSION, purpose: "private_by_default_presentation_planning_and_editable_export", exports: ["pptx", "markdown", "json", "print_pdf"], model_calls: false, persistence: false, remote_fetch: false, max_notes_characters: 90000, api: { outline: "POST /api/outline" }, upstream: UPSTREAM });
  if (url.pathname === "/api/outline" && request.method === "POST") {
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 100000) return json({ error: "payload_too_large" }, 413, { "Access-Control-Allow-Origin": "*" });
    let body; try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400, { "Access-Control-Allow-Origin": "*" }); }
    const error = validateOutlineInput(body);
    if (error) return json({ error }, 400, { "Access-Control-Allow-Origin": "*" });
    return json({ service: "jae-presentation-builder", version: VERSION, ...createOutline(body) }, 200, { "Access-Control-Allow-Origin": "*" });
  }
  if (url.pathname.startsWith("/api/") || url.pathname === "/health") return json({ error: "not_found" }, 404);
  if (!env?.ASSETS) return new Response("Not found", { status: 404, headers: HEADERS });
  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  for (const [name, value] of Object.entries(HEADERS)) headers.set(name, value);
  headers.set("Content-Security-Policy", PAGE_CSP);
  return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
}

export default { fetch(request, env) { return routeRequest(request, env); } };
