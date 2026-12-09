// Cloudflare Pages Function: /capture/decision-log-waitlist
// Sign-up endpoint for the Decision log demand test page on https://vaerksted.ai (a static page that cannot hold a key).
// Flow: validate -> consent check -> Turnstile verify -> Resend contact (no segment).
// Fails closed: with no RESEND_API_KEY or TURNSTILE_SECRET it returns 503 and stores nothing,
// and without consent=true nothing is stored. The wording version, source and consent time are stored on the contact.
// The contact is not added to a segment: the Resend plan has 3 segments, all in use.
// Count sign-ups by filtering on consent_source and signup_source.
// The Resend contact properties price_view, ai_tool and signup_source must exist before this is used.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Wording version set by PMM on the page form (hidden field consent_version).
const CONSENT_VERSIONS = new Set(["decision-log-v1"]);
const CONSENT_SOURCE = "decision-log-waitlist";
const ALLOWED_ORIGIN = "https://vaerksted.ai";
const PRICE_VIEWS = new Set(["too_high", "about_right", "too_low"]);
const TOOLS = new Set(["claude", "chatgpt", "cursor", "other"]);
const SOURCE_RE = /^[A-Za-z0-9_-]{1,40}$/;

interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET?: string;
}

export const onRequestOptions: PagesFunction<Env> = async () =>
  new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": ALLOWED_ORIGIN,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "access-control-max-age": "86400",
      vary: "Origin",
    },
  });

export const onRequestPost: PagesFunction<Env> = async (context) => {
  // The page posts a urlencoded form (the Cloudflare widget adds cf-turnstile-response); JSON is accepted too.
  let body: Record<string, unknown>;
  try {
    const contentType = context.request.headers.get("content-type") ?? "";
    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      body = Object.fromEntries([...(await context.request.formData()).entries()].filter(([, v]) => typeof v === "string"));
    } else {
      const parsed = await context.request.json();
      if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return json({ ok: false, error: "bad_request" }, 400);
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const consentVersion = typeof body.consent_version === "string" ? body.consent_version : "";
  const rawToken = body.turnstile_token ?? body["cf-turnstile-response"];
  const token = typeof rawToken === "string" ? rawToken : "";

  if (!EMAIL_RE.test(email) || email.length > 254) return json({ ok: false, error: "invalid_email" }, 400);
  if (!(body.consent === true || body.consent === "true") || !CONSENT_VERSIONS.has(consentVersion))
    return json({ ok: false, error: "consent_required" }, 400);

  const priceView = optionalChoice(body.price_view, PRICE_VIEWS);
  const tool = optionalChoice(body.tool, TOOLS);
  const source = optionalSource(body.source);
  if (priceView === null || tool === null || source === null) return json({ ok: false, error: "invalid_field" }, 400);

  const { RESEND_API_KEY, TURNSTILE_SECRET } = context.env;
  if (!RESEND_API_KEY || !TURNSTILE_SECRET) return json({ ok: false, error: "not_configured" }, 503);

  const form = new FormData();
  form.append("secret", TURNSTILE_SECRET);
  form.append("response", token);
  const ip = context.request.headers.get("CF-Connecting-IP");
  if (ip) form.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const data = (await res.json()) as { success?: boolean };
    if (!token || !res.ok || data.success !== true) return json({ ok: false, error: "turnstile_failed" }, 400);
  } catch {
    return json({ ok: false, error: "turnstile_failed" }, 400);
  }

  const properties: Record<string, string> = {
    consent_source: CONSENT_SOURCE,
    consent_time: new Date().toISOString(),
    consent_wording_version: consentVersion,
    signup_source: source,
  };
  if (priceView) properties.price_view = priceView;
  if (tool) properties.ai_tool = tool;

  const res = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ email, unsubscribed: false, properties }),
  });
  // 409 means the address is already a contact: treat as done so the form never reveals who is on the list.
  if (!res.ok && res.status !== 409) return json({ ok: false, error: "delivery_failed" }, 502);
  return json({ ok: true });
};

// Returns the value if allowed, "" if absent or empty, null if present but outside the list.
function optionalChoice(value: unknown, allowed: Set<string>): string | null {
  if (value === undefined || value === null || value === "") return "";
  return typeof value === "string" && allowed.has(value) ? value : null;
}

// Returns the source, "direct" if absent or empty, null if present but malformed.
function optionalSource(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return "direct";
  return typeof value === "string" && SOURCE_RE.test(value) ? value : null;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": ALLOWED_ORIGIN,
      vary: "Origin",
    },
  });
}

// Minimal PagesFunction type, as in the other capture functions: the Cloudflare types are not installed in this static repo.
type PagesFunction<E = unknown> = (context: {
  request: Request;
  env: E;
  waitUntil: (promise: Promise<unknown>) => void;
}) => Promise<Response> | Response;
