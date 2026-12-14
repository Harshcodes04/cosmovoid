import test from "node:test";
import assert from "node:assert/strict";
import { loadEvents, calendarFile, timeLeft } from "./src/sky/events.js";

test("API failure or an outdated response uses the browser calculation", async () => {
  const events = await loadEvents(async () => { throw new Error("offline"); });
  assert.ok(events.length > 20);
  assert.ok(events.some(e => e.type === "eclipse"));
  const legacy = await loadEvents(async () => ({ data: [{ title: "Old event" }] }));
  assert.deepEqual(legacy, events);
  assert.equal(await loadEvents(async () => ({ data: events })), events);
});

test("iCalendar exports UTC peaks and escapes and folds long UTF-8 lines", () => {
  const ics = calendarFile({ id: "test", title: "Moon, sky", peak: "2027-08-02T15:36:00+05:30",
    description: "A;B\n" + "Boötes".repeat(40), approximate: true });
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20270802T100600Z\r\n"));
  assert.ok(ics.includes("SUMMARY:Moon\\, sky (estimated peak)"));
  assert.ok(ics.split("\r\n").every(line => new TextEncoder().encode(line).length <= 75));
  assert.ok(ics.replaceAll("\r\n ", "").includes("DESCRIPTION:A\\;B\\n" + "Boötes".repeat(40)));
});

test("countdown rounds up to the minute and stops at the peak", () => {
  const peak = "2027-08-02T10:06:00Z";
  const ms = Date.parse(peak);
  assert.equal(timeLeft(peak, ms - 90000000), "In 1d 1h");
  assert.equal(timeLeft(peak, ms - 1), "In 1 min");
  assert.equal(timeLeft(peak, ms), "Peak passed");
});
