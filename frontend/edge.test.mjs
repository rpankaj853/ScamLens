import test from "node:test";
import assert from "node:assert/strict";
import analysis from "./netlify/edge-functions/analysis.js";

test("AI requests replace spoofed credentials and pin the destination", async (t) => {
  globalThis.Netlify = { env: { get: () => "fixture" } };
  t.after(() => { delete globalThis.Netlify; });
  const context = { ip: "192.0.2.4", next: () => "normal proxy" };
  const req = new Request("https://example.invalid/api/v1/analyses", {
    method: "POST", body: "{}",
    headers: { "X-ScamLens-IP": "forged", "X-ScamLens-Secret": "wrong" },
  });
  assert.equal(await analysis(req, context), "normal proxy");
  req.headers.set("X-ScamLens-AI", "1");
  const stub = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://scamlens-production.up.railway.app/api/v1/analyses");
    assert.equal(init.headers["X-ScamLens-IP"], context.ip);
    assert.equal(init.headers["X-ScamLens-Secret"], "fixture");
    assert.equal(init.redirect, "error");
    assert.equal(await new Response(init.body).text(), "{}");
    return new Response("ok");
  });
  assert.equal(await (await analysis(req, context)).text(), "ok");
  assert.equal(stub.mock.callCount(), 1);
});
