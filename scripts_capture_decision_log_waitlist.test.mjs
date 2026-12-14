// Run: node --experimental-strip-types --test scripts_capture_decision_log_waitlist.test.mjs  (Node 22.6+)

import assert from "node:assert/strict";
import test from "node:test";
import { onRequestOptions, onRequestPost } from "./functions/capture/decision-log-waitlist.ts";

const VERSION = "decision-log-v1";
const ENV = { RESEND_API_KEY: "re_test", TURNSTILE_SECRET: "ts_test" };

const req = (body, raw) =>
  new Request("https://maskin.io/capture/decision-log-waitlist", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: raw ?? JSON.stringify(body),
  });
const valid = (extra = {}) => ({
  email: "A@Example.com ",
  consent: true,
  consent_version: VERSION,
  turnstile_token: "tok",
  ...extra,
});

function stubFetch({ turnstile = { success: true }, resendStatus = 201 } = {}) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("turnstile")) return new Response(JSON.stringify(turnstile), { status: 200 });
    return new Response("{}", { status: resendStatus });
  };
  return { calls, restore: () => (globalThis.fetch = original) };
}

async function post(body, env = ENV, opts) {
  const stub = stubFetch(opts);
  try {
    const res = await onRequestPost({
      request: req(body),
      env,
      waitUntil() {},
    });
    return { res, json: await res.json(), calls: stub.calls };
  } finally {
    stub.restore();
  }
}

test("stores a contact with properties and lowercased email", async () => {
  const { res, json, calls } = await post(valid({ source: "linkedin-1" }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  assert.equal(res.headers.get("access-control-allow-origin"), "https://protokol.vaerksted.ai");
  const sent = JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
  assert.equal(sent.email, "a@example.com");
  assert.equal(sent.unsubscribed, false);
  assert.equal(sent.segments, undefined);
  assert.equal(sent.properties.consent_source, "decision-log-waitlist");
  assert.equal(sent.properties.consent_wording_version, VERSION);
  assert.equal("price_view" in sent.properties, false);
  assert.equal("ai_tool" in sent.properties, false);
  assert.equal(sent.properties.signup_source, "linkedin-1");
  assert.ok(!Number.isNaN(Date.parse(sent.properties.consent_time)));
});

test("accepts the second wording version and stores it as posted", async () => {
  const { res, json, calls } = await post(valid({ consent_version: "decision-log-v2" }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const sent = JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
  assert.equal(sent.properties.consent_wording_version, "decision-log-v2");
});

test("accepts the third wording version and stores it as posted", async () => {
  const { res, json, calls } = await post(valid({ consent_version: "decision-log-v3" }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const sent = JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
  assert.equal(sent.properties.consent_wording_version, "decision-log-v3");
});

test("accepts the fourth wording version and stores it as posted", async () => {
  const { res, json, calls } = await post(valid({ consent_version: "decision-log-v4" }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const sent = JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
  assert.equal(sent.properties.consent_wording_version, "decision-log-v4");
});

test("accepts the Danish wording version and stores it as posted", async () => {
  const { res, json, calls } = await post(valid({ consent_version: "decision-log-da-v1" }));
  assert.equal(res.status, 200);
  assert.deepEqual(json, { ok: true });
  const sent = JSON.parse(calls.find((c) => c.url === "https://api.resend.com/contacts").init.body);
  assert.equal(sent.properties.consent_wording_version, "decision-log-da-v1");
});

test("source defaults to direct and unused fields are ignored", async () => {
  const { json, calls } = await post(valid({ price_view: "about_right", tool: "claude" }));
  assert.equal(json.ok, true);
  const sent = JSON.parse(calls.find((c) => c.url.includes("resend")).init.body);
  assert.equal(sent.properties.signup_source, "direct");
  assert.equal("price_view" in sent.properties, false);
  assert.equal("ai_tool" in sent.properties, false);
});

test("rejects a malformed source and stores nothing", async () => {
  for (const extra of [{ source: "a b" }, { source: "x".repeat(41) }, { source: 5 }]) {
    const { res, json, calls } = await post(valid(extra));
    assert.equal(res.status, 400, JSON.stringify(extra));
    assert.equal(json.error, "invalid_field");
    assert.equal(calls.length, 0);
  }
});

test("source of exactly 40 characters is accepted", async () => {
  const { json } = await post(valid({ source: "a".repeat(40) }));
  assert.equal(json.ok, true);
});

test("nothing is stored without ticked consent or a known wording version", async () => {
  for (const extra of [{ consent: false }, { consent: "yes" }, { consent: undefined }, { consent_version: "other" }]) {
    const { res, json, calls } = await post(valid(extra));
    assert.equal(res.status, 400);
    assert.equal(json.error, "consent_required");
    assert.equal(calls.length, 0);
  }
});

test("rejects a bad email and bad bodies", async () => {
  assert.equal((await post(valid({ email: "nope" }))).json.error, "invalid_email");
  const stub = stubFetch();
  try {
    const res = await onRequestPost({
      request: req(null, "not json"),
      env: ENV,
      waitUntil() {},
    });
    assert.equal(res.status, 400);
    const arr = await onRequestPost({
      request: req(null, "[]"),
      env: ENV,
      waitUntil() {},
    });
    assert.equal(arr.status, 400);
  } finally {
    stub.restore();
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
  const { res, json, calls } = await post(valid(), ENV, {
    turnstile: { success: false },
  });
  assert.equal(res.status, 400);
  assert.equal(json.error, "turnstile_failed");
  assert.equal(
    calls.some((c) => c.url.includes("resend")),
    false,
  );
  assert.equal((await post(valid({ turnstile_token: "" }))).json.error, "turnstile_failed");
});

test("duplicate address (409) counts as success; other Resend errors are 502", async () => {
  assert.deepEqual((await post(valid(), ENV, { resendStatus: 409 })).json, {
    ok: true,
  });
  const bad = await post(valid(), ENV, { resendStatus: 500 });
  assert.equal(bad.res.status, 502);
  assert.equal(bad.json.error, "delivery_failed");
});

test("OPTIONS answers with CORS for protokol.vaerksted.ai only", async () => {
  const res = await onRequestOptions({
    request: new Request("https://maskin.io/capture/decision-log-waitlist", {
      method: "OPTIONS",
    }),
    env: {},
    waitUntil() {},
  });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("access-control-allow-origin"), "https://protokol.vaerksted.ai");
  assert.match(res.headers.get("access-control-allow-methods"), /POST/);
});

test("accepts the urlencoded form the page posts, with the Cloudflare widget field name", async () => {
  const stub = stubFetch();
  try {
    const body = new URLSearchParams({
      email: "B@Example.com",
      consent: "true",
      consent_version: VERSION,
      "cf-turnstile-response": "tok",
      source: "li-sebastian",
      company: "",
    });
    const res = await onRequestPost({
      request: new Request("https://maskin.io/capture/decision-log-waitlist", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body,
      }),
      env: ENV,
      waitUntil() {},
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("access-control-allow-origin"), "https://protokol.vaerksted.ai");
    const sent = JSON.parse(stub.calls.find((c) => c.url.includes("resend")).init.body);
    assert.equal(sent.email, "b@example.com");
    assert.equal(sent.properties.signup_source, "li-sebastian");
  } finally {
    stub.restore();
  }
});
