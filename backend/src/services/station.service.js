const axios = require("axios");
const { getOrRefresh } = require("../utils/staleCache");

const hour = 3600000;

// Use the public GP record to propagate locally. No per-viewer tracking requests.
async function fetchOrbit() {
  try {
    const { data } = await axios.get("https://api.wheretheiss.at/v1/satellites/25544/tles", { timeout: 6000 });
    if (data.line1?.startsWith("1 25544") && data.line2?.startsWith("2 25544") &&
        Math.abs(Date.now() - data.tle_timestamp * 1000) < 48 * hour) {
      return { line1: data.line1, line2: data.line2 };
    }
  } catch {
    // If the primary feed is offline, use the OMM format from CelesTrak.
  }
  const { data } = await axios.get("https://celestrak.org/NORAD/elements/gp.php", {
    params: { CATNR: 25544, FORMAT: "JSON" }, timeout: 6000,
  });
  if (Number(data[0]?.NORAD_CAT_ID) !== 25544) throw new Error("ISS orbit unavailable");
  return { omm: data[0] };
}

exports.getOrbit = () => getOrRefresh({
  key: "iss-orbit", source: "iss", ttlMs: 3 * hour, staleMs: 24 * hour, fetcher: fetchOrbit,
});
