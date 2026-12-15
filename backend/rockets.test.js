const test = require("node:test");
const assert = require("node:assert/strict");
const axios = require("axios");

test("catalogue uses cached variants during outages and preserves legacy detail links", async () => {
  const requests = [];
  const original = axios.defaults.adapter;
  axios.defaults.adapter = async ({ url, params }) => {
    requests.push(url);
    if (url === "/rockets") throw new Error("Timed out");
    if (url === "/rockets/legacy") return { data: { id: "legacy" } };
    assert.equal(url, "/launcher_configurations/");
    assert.equal(params.manufacturer__name, "SpaceX");
    return { data: { results: [
      { id: 12, full_name: "Sample", launch_mass: 42, successful_launches: 8,
        failed_launches: 2, leo_capacity: 100, active: true },
      { id: 13, successful_launches: 0, failed_launches: 0 },
      { id: 14, is_placeholder: true },
    ] } };
  };
  const service = require("./src/services/spacex.service");
  axios.defaults.adapter = original;

  const list = await service.getRockets();
  assert.equal(list.length, 2);
  assert.equal(list[0].id, "ll-12");
  assert.equal(list[0].mass.kg, 42000);
  assert.equal(list[0].payload_weights.length, 1);
  assert.equal(list[0].success_rate_pct, 80);
  assert.equal(list[1].success_rate_pct, null);
  assert.equal(list[1].mass, null);
  assert.deepEqual(list[1].flickr_images, []);
  assert.deepEqual(await service.getRockets(), list);
  assert.deepEqual(await service.getRocketById("ll-12"), list[0]);
  await assert.rejects(service.getRocketById("ll-14"), { status: 404 });
  assert.equal((await service.getRocketById("legacy")).id, "legacy");
  assert.deepEqual(requests, ["/rockets", "/launcher_configurations/", "/rockets/legacy"]);
});
