import { test } from "node:test";
import assert from "node:assert/strict";
import { checkAccess } from "../scripts/test-backend.mjs";

const fake = (result) => ({
  from: () => ({ select: () => ({ limit: () => result }) }),
});
const denied = fake({ error: { code: "42501", message: "no permission" } });
const ok = fake({ data: [{ id: "1" }] });
const failed = fake({
  error: { code: "TEST_ERR", message: "unexpected error" },
});
test("allows expected anonymous denials with valid member responses", () =>
  checkAccess(denied, ok));
test("fails on transport or query errors for anonymous reads", async () =>
  assert.rejects(checkAccess(failed, ok)));
test("fails on an unexpected anonymous row", async () =>
  assert.rejects(checkAccess(ok, ok)));
test("fails on broken member relationships", async () => {
  const broken = {
    from: (table) => (table === "leads" ? failed.from() : ok.from()),
  };
  await assert.rejects(checkAccess(denied, broken));
});
