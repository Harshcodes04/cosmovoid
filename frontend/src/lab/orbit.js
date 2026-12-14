import { twoline2satrec, json2satrec, propagate, gstime, eciToGeodetic, degreesLat, degreesLong } from "satellite.js";

export function readOrbit(data) {
  const sat = data.omm ? json2satrec(data.omm) : twoline2satrec(data.line1, data.line2);
  if (Number(sat.satnum) !== 25544 || !Number.isFinite(sat.jdsatepoch)) throw Error("Invalid ISS orbit");
  const epoch = (sat.jdsatepoch - 2440587.5) * 86400000;
  return { sat, epoch, source: data.omm ? "CelesTrak" : "Where the ISS at?" };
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
