import { test } from "node:test";
import assert from "node:assert/strict";
import { findAnswer } from "../src/chatAnswers.js";

test("answers a pricing question", () => {
  assert.equal(findAnswer("What's your pricing?").category, "Pricing");
});

test("matches whole words only, so 'this' is not 'hi'", () => {
  assert.equal(findAnswer("this"), null);
});

test("a specific question beats a greeting", () => {
  assert.equal(findAnswer("hi, how much does it cost").category, "Pricing");
});

test("returns nothing for an unknown question", () => {
  assert.equal(findAnswer("do you make rockets"), null);
});
