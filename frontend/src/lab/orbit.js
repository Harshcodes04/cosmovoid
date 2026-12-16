import { twoline2satrec, json2satrec, propagate, gstime, eciToGeodetic, degreesLat, degreesLong } from "satellite.js";

export function readOrbit(data) {
  if (!data?.omm && (!data?.line1?.startsWith("1 25544") || !data?.line2?.startsWith("2 25544"))) {
    throw Error("Unexpected ISS elements");
  }
  const sat = data.omm ? json2satrec(data.omm) : twoline2satrec(data.line1, data.line2);
  if (Number(sat.satnum) !== 25544 || !Number.isFinite(sat.jdsatepoch)) throw Error("Invalid ISS orbit");
  const epoch = (sat.jdsatepoch - 2440587.5) * 86400000;
  return { sat, epoch, source: data.omm ? "CelesTrak" : "Where the ISS at?" };
}

export const hour = 3600000;
export const maxOrbitAge = 72 * hour;

// Only the first request uses the site's authenticated API client. The public
// providers supply orbital elements, so tracking still runs locally at 1 Hz.
export async function loadOrbit(request, signal, now = Date.now()) {
  const sources = [
    "/space/iss",
    "https://api.wheretheiss.at/v1/satellites/25544/tles",
    "https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON",
  ];
  let older;
  for (const url of sources) {
    signal.throwIfAborted();
    try {
      const data = await request(url, signal);
      signal.throwIfAborted();
      const record = readOrbit(Array.isArray(data) ? { omm: data[0] } : data);
      const age = Math.abs(now - record.epoch);
      if (age >= maxOrbitAge || !locate(record.sat, now)) continue;
      if (age < 48 * hour) return record;
      if (!older || age < Math.abs(now - older.epoch)) older = record;
    } catch {
      signal.throwIfAborted();
    }
  }
  if (older) return older;
  throw Error("No recent ISS orbit available");
}

export function locate(sat, time) {
  const date = new Date(time);
  const result = propagate(sat, date);
  if (!result?.position || !result.velocity) return null;
  const { latitude, longitude, height } = eciToGeodetic(result.position, gstime(date));
  const {x,y,z} = result.velocity;
  if (!Number.isFinite(height) || !Number.isFinite(latitude + longitude + x + y + z)) return null;
  return { lat:degreesLat(latitude), lon:degreesLong(longitude), height, speed:Math.hypot(x,y,z)*3600 };
}
