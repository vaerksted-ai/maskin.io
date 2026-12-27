// Run: node --experimental-strip-types --test scripts_capture_postbud_signup.test.mjs  (Node 22.6+)

import assert from "node:assert/strict";
import test from "node:test";
import { onRequestPost } from "./functions/capture/postbud-signup.ts";

const VERSION = "postbud-v1";
const ENV = { RESEND_API_KEY: "re_test", TURNSTILE_SECRET: "ts_test" };

const req = (body, raw) =>
  new Request("https://maskin.io/capture/postbud-signup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: raw ?? JSON.stringify(body),
  });
const valid = (extra = {}) => ({
  email: " A@Example.com ",
  company: "  Firma ApS ",
  staff_band: "20 eller flere",
  marketing: true,
  consent_version: VERSION,
  turnstile_token: "tok",
  ...extra,
});

function stubFetch({ turnstile = { success: true }, resendStatus = 201, patchStatus = 200 } = {}) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("turnstile")) return new Response(JSON.stringify(turnstile), { status: 200 });
    if (init?.method === "PATCH") return new Response("{}", { status: patchStatus });
    return new Response("{}", { status: resendStatus });
  };
  return { calls, restore: () => (globalThis.fetch = original) };
}

async function post(body, env = ENV, opts, raw) {
  const stub = stubFetch(opts);
  try {
    const res = await onRequestPost({ request: req(body, raw), env, waitUntil() {} });
    return { res, json: await res.json(), calls: stub.calls };
  } finally {
    stub.restore();
  }
}

const created = (calls) => JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
const stored = (calls) => calls.some((c) => c.url.includes("resend"));

test("20 staff or more with the box ticked is a lead, stored subscribed with consent details", async () => {
  const { res, json, calls } = await post(valid({ cvr: "1234 5678", letters: " Moms og skat " }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const sent = created(calls);
  assert.equal(sent.email, "a@example.com");
  assert.equal(sent.unsubscribed, false);
  assert.equal(sent.properties.postbud_lead, "yes");
  assert.equal(sent.properties.signup_source, "postbud");
  assert.equal(sent.properties.company, "Firma ApS");
  assert.equal(sent.properties.staff_band, "20 eller flere");
  assert.equal(sent.properties.postbud_cvr, "12345678");
  assert.equal(sent.properties.postbud_letters, "Moms og skat");
  assert.equal(sent.properties.consent_source, "postbud-signup");
  assert.equal(sent.properties.consent_wording_version, VERSION);
  assert.ok(!Number.isNaN(Date.parse(sent.properties.consent_time)));
});

test("a firm under 20 staff is not a lead even with the box ticked", async () => {
  for (const band of ["1 til 9", "10 til 19"]) {
    const { res, calls } = await post(valid({ staff_band: band }));
    assert.equal(res.status, 200);
    const sent = created(calls);
    assert.equal(sent.properties.postbud_lead, "no", band);
    assert.equal(sent.unsubscribed, false);
  }
});

test("an unticked box is stored as unsubscribed, not a lead, with no consent fields", async () => {
  for (const extra of [{ marketing: false }, { marketing: undefined }, { marketing: "true" }]) {
    const { res, calls } = await post(valid({ ...extra, consent_version: undefined }));
    assert.equal(res.status, 200, JSON.stringify(extra));
    const sent = created(calls);
    assert.equal(sent.unsubscribed, true);
    assert.equal(sent.properties.postbud_lead, "no");
    assert.equal("consent_source" in sent.properties, false);
    assert.equal("consent_time" in sent.properties, false);
    assert.equal("consent_wording_version" in sent.properties, false);
  }
});

test("optional answers are left out when empty", async () => {
  const { calls } = await post(valid({ cvr: "", letters: "  " }));
  const sent = created(calls);
  assert.equal("postbud_cvr" in sent.properties, false);
  assert.equal("postbud_letters" in sent.properties, false);
});

test("a ticked box needs a known wording version", async () => {
  for (const consent_version of ["other", "mandat-v1", "", undefined]) {
    const { res, json, calls } = await post(valid({ consent_version }));
    assert.equal(res.status, 400);
    assert.equal(json.error, "consent_required");
    assert.equal(calls.length, 0);
  }
});

test("a bad CVR is rejected and nothing is stored", async () => {
  for (const cvr of ["1234567", "123456789", "abcdefgh", "12 34 56 7a"]) {
    const { res, json, calls } = await post(valid({ cvr }));
    assert.equal(res.status, 400, cvr);
    assert.equal(json.error, "invalid_fields");
    assert.equal(calls.length, 0);
  }
});

test("a missing company or unknown staff band is rejected", async () => {
  for (const extra of [{ company: "  " }, { company: undefined }, { staff_band: "50" }, { staff_band: undefined }]) {
    const { res, json, calls } = await post(valid(extra));
    assert.equal(res.status, 400, JSON.stringify(extra));
    assert.equal(json.error, "invalid_fields");
    assert.equal(calls.length, 0);
  }
});

test("a bad email is rejected and nothing is stored", async () => {
  for (const email of ["nope", "a@b", "", undefined, `${"x".repeat(250)}@example.com`]) {
    const { res, json, calls } = await post(valid({ email }));
    assert.equal(res.status, 400);
    assert.equal(json.error, "invalid_email");
    assert.equal(calls.length, 0);
  }
});

test("bad bodies are rejected", async () => {
  for (const raw of ["not json", "[]", "null"]) {
    const { res, json, calls } = await post(null, ENV, undefined, raw);
    assert.equal(res.status, 400, raw);
    assert.equal(json.error, "bad_request");
    assert.equal(calls.length, 0);
  }
});

test("fails closed with 503 when a key is missing", async () => {
  for (const env of [{}, { RESEND_API_KEY: "x" }, { TURNSTILE_SECRET: "x" }]) {
    const { res, json, calls } = await post(valid(), env);
    assert.equal(res.status, 503);
    assert.equal(json.error, "not_configured");
    assert.equal(calls.length, 0);
  }
});

test("failed Turnstile stores nothing", async () => {
  const { res, json, calls } = await post(valid(), ENV, { turnstile: { success: false } });
  assert.equal(res.status, 400);
  assert.equal(json.error, "turnstile_failed");
  assert.equal(stored(calls), false);
  const empty = await post(valid({ turnstile_token: "" }));
  assert.equal(empty.json.error, "turnstile_failed");
  assert.equal(stored(empty.calls), false);
});

test("a known address (409) is updated without touching the subscription state", async () => {
  const { res, json, calls } = await post(valid({ marketing: false, consent_version: undefined }), ENV, { resendStatus: 409 });
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const patch = calls.find((c) => c.init?.method === "PATCH");
  assert.equal(patch.url, "https://api.resend.com/contacts/a%40example.com");
  const sent = JSON.parse(patch.init.body);
  assert.equal("unsubscribed" in sent, false);
  assert.equal(sent.properties.signup_source, "postbud");
  assert.equal(sent.properties.postbud_lead, "no");
});

test("other Resend errors are 502, and a failed update after 409 is 502", async () => {
  const bad = await post(valid(), ENV, { resendStatus: 500 });
  assert.equal(bad.res.status, 502);
  assert.equal(bad.json.error, "delivery_failed");
  const badPatch = await post(valid(), ENV, { resendStatus: 409, patchStatus: 500 });
  assert.equal(badPatch.res.status, 502);
  assert.equal(badPatch.json.error, "delivery_failed");
});
