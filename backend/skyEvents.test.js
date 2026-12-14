const test = require("node:test");
const assert = require("node:assert/strict");
const { getSkyEvents } = require("./src/services/skyEvents.service");

const start = new Date("2026-12-15T00:00:00Z");

test("the 2027 calendar includes major eclipse peaks and annual observing events", async () => {
  const year = (await getSkyEvents(start)).filter(e => e.date.startsWith("2027-"));
  // UTC peak dates. https://science.nasa.gov/eclipses/future-eclipses/
  assert.deepEqual(year.filter(e => e.type === "eclipse").map(e => [e.date, e.title]), [
    ["2027-02-06", "Annular solar eclipse"],
    ["2027-02-20", "Penumbral lunar eclipse"],
    ["2027-08-02", "Total solar eclipse"],
    ["2027-08-17", "Penumbral lunar eclipse"],
  ]);
  assert.equal(year.filter(e => e.type === "planet").length, 5);
  assert.equal(year.filter(e => e.type === "solstice").length, 4);
  const showers = year.filter(e => e.type === "meteor_shower");
  assert.equal(showers.length, 9);
  assert.ok(showers.every(e => e.approximate));
  assert.match(showers.find(e => e.title.startsWith("Perseids")).date, /^2027-08-1[23]$/);
  assert.match(showers.find(e => e.title.startsWith("Geminids")).date, /^2027-12-1[34]$/);
});

test("calendar is ordered, expires peaks and rolls forward without restarting", async () => {
  const events = await getSkyEvents(start);
  assert.equal(new Set(events.map(e => e.id)).size, events.length);
  assert.ok(events.every((e, i) => e.peak > (events[i - 1]?.peak ?? start.toISOString())));
  assert.deepEqual(await getSkyEvents(new Date(events[0].peak)), events.slice(1));
  assert.match(events.at(-1).date, /^2028/);
  const next = await getSkyEvents(new Date("2027-01-01T00:00:00Z"));
  assert.match(next.at(-1).date, /^2029/);
  assert.deepEqual(next.filter(e => e.date.startsWith("2027")), events.filter(e => e.date.startsWith("2027")));
});
