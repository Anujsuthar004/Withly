import test from "node:test";
import assert from "node:assert/strict";
import { growthIntent, signupUrl } from "../../lib/intent.ts";
import { campaign } from "../../lib/growth.ts";
import { authEmailRedirect } from "../../lib/auth-redirect.ts";

test("a host, guest or interest destination survives both URL encodings", () => {
  for (const path of ["/requests/new","/interest","/requests/8af9710e-0cb1-419a-85ce-a90dc5fcdf20"]) {
    const start = new URL(signupUrl(path),"https://withly.in");
    assert.equal(start.searchParams.get("mode"),"signup");
    const next = growthIntent(start.searchParams.get("next"));
    assert.equal(new URL(authEmailRedirect(start.origin,"",next)).searchParams.get("next"),path);
  }
});
test("confirmation destinations reject nested and external URLs", () => {
  for (const path of ["//example.org","/requests/new?next=/admin","/auth/callback","/requests/../account","/interest#other",null]) assert.equal(growthIntent(path),null);
});
test("only allowed acquisition codes survive", () => {
  assert.deepEqual(campaign({ utm_source:"Instagram", utm_medium:"organic_social",utm_campaign:"mmr01",utm_content:"host_a",utm_term:"work", email:"private" }),
    {utm_source:"instagram",utm_medium:"organic_social",utm_campaign:"mmr01",utm_content:"host_a",utm_term:"work"});
  assert.deepEqual(campaign({utm_source:"person@example.com",utm_content:"sensitive free text",utm_term:["name"]}),{});
});
