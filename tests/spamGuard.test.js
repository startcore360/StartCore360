import { test } from "node:test";
import assert from "node:assert/strict";
import { sentRecently, markSent } from "../src/spamGuard.js";

// Node has no browser storage, so this also checks the in-memory fallback
test("blocks a second send straight after the first", () => {
  assert.equal(sentRecently(), false);
  markSent();
  assert.equal(sentRecently(), true);
});
