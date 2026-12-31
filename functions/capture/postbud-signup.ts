// Cloudflare Pages Function: /capture/postbud-signup
// Sign-up endpoint for the Postbud demand-test page at /postbud/ (no price, no payment).
// Flow: validate -> Turnstile verify -> Resend contact (no segment: the plan's segments are all in use).
// Fails closed: with no RESEND_API_KEY or TURNSTILE_SECRET it returns 503 and stores nothing.
// Read the sign-ups in Resend: contacts with signup_source = postbud.
// Lead rule: postbud_lead is "yes" only when staff_band is "20 eller flere" AND the marketing box is ticked.
// Everyone else is stored as unsubscribed, so no broadcast can reach a person who did not tick the box.
// Resend contact properties that must exist first: postbud_cvr, postbud_letters, postbud_lead
// (plus the existing company, staff_band, signup_source, consent_source, consent_time, consent_wording_version).

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CVR_RE = /^\d{8}$/;
const STAFF_BANDS = new Set(["1 til 9", "10 til 19", "20 eller flere"]);
const LEAD_BAND = "20 eller flere";
// Wording version of the marketing box on the page (data-consent-version). Page and this list change together.
const CONSENT_VERSIONS = new Set(["postbud-v1"]);

interface Env {
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET?: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  let body: Record<string, unknown>;
  try {
    const parsed = await context.request.json();
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return json({ ok: false, error: "bad_request" }, 400);
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const company = typeof body.company === "string" ? body.company.trim().slice(0, 150) : "";
  const cvr = typeof body.cvr === "string" ? body.cvr.replace(/\s/g, "") : "";
  const staffBand = typeof body.staff_band === "string" ? body.staff_band : "";
  const letters = typeof body.letters === "string" ? body.letters.trim().slice(0, 300) : "";
  const marketing = body.marketing === true;
  const consentVersion = typeof body.consent_version === "string" ? body.consent_version : "";
  const token = typeof body.turnstile_token === "string" ? body.turnstile_token : "";

  if (!EMAIL_RE.test(email) || email.length > 254) return json({ ok: false, error: "invalid_email" }, 400);
  if (!company || !STAFF_BANDS.has(staffBand) || (cvr !== "" && !CVR_RE.test(cvr))) return json({ ok: false, error: "invalid_fields" }, 400);
  if (marketing && !CONSENT_VERSIONS.has(consentVersion)) return json({ ok: false, error: "consent_required" }, 400);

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

  const lead = marketing && staffBand === LEAD_BAND;
  const properties: Record<string, string> = {
    signup_source: "postbud",
    company,
    staff_band: staffBand,
    postbud_lead: lead ? "yes" : "no",
  };
  // Optional answers are left out when empty.
  if (cvr) properties.postbud_cvr = cvr;
  if (letters) properties.postbud_letters = letters;
  // Marketing consent is stored only when the box was ticked, with the time and the wording version.
  if (marketing) {
    properties.consent_source = "postbud-signup";
    properties.consent_time = new Date().toISOString();
    properties.consent_wording_version = consentVersion;
  }

  const headers = { Authorization: `Bearer ${RESEND_API_KEY}`, "content-type": "application/json" };
  const res = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({ email, unsubscribed: !marketing, properties }),
  });
  if (res.status === 409) {
    // Already a contact (for example from a webinar sign-up): add the Postbud answers without touching their subscription state,
    // and without revealing to the visitor that the address was known.
    const upd = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ properties }),
    });
    if (!upd.ok) return json({ ok: false, error: "delivery_failed" }, 502);
    return json({ ok: true });
  }
  if (!res.ok) return json({ ok: false, error: "delivery_failed" }, 502);
  return json({ ok: true });
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

// Minimal PagesFunction type, as in the other capture functions: the Cloudflare types are not installed in this static repo.
type PagesFunction<E = unknown> = (context: {
  request: Request;
  env: E;
  waitUntil: (promise: Promise<unknown>) => void;
}) => Promise<Response> | Response;
