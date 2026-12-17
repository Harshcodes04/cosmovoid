import test from "node:test";
import assert from "node:assert/strict";
import { formatMissDistance } from "./distance.js";

test("asteroid distances use millions only at one million kilometres", () => {
  assert.equal(formatMissDistance("65857360.1"), "65.86 M km");
  assert.equal(formatMissDistance(1000000), "1.00 M km");
  assert.equal(formatMissDistance(999999), "999,999 km");
  assert.equal(formatMissDistance(0), "0 km");
  for (const missing of [null, undefined, "", "unknown"]) {
    assert.equal(formatMissDistance(missing), "—");
  }
});
