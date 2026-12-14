import { Illumination, SearchRiseSet } from "astronomy-engine";
import { altAz } from "./skyModel.js";

const hour = 3600000;

// Start with the remainder of the current night, or the next sunset.
export function nightSamples(observer, now) {
  const date = new Date(now);
  const below = altAz("Sun", observer, date).altitude < 0;
  // At dawn, avoid recommending the last few minutes before sunrise.
  const atDawn = below && SearchRiseSet("Sun", observer, 1, date, 1 / 24);
  const sunset = below && !atDawn ? now : SearchRiseSet("Sun", observer, -1, date, 1)?.date.getTime();
  if (sunset == null) return [];
  const sunrise = SearchRiseSet("Sun", observer, 1, new Date(sunset), 1)?.date.getTime();
  const end = sunrise ?? sunset + 24 * hour;
  const slots = [];
  const step = hour / 2;
  const first = Math.ceil(sunset / step) * step;
  for (let time = first < end ? first : (sunset + end) / 2; time < end; time += step) {
    const at = new Date(time);
    const sun = altAz("Sun", observer, at).altitude;
    const moon = altAz("Moon", observer, at).altitude;
    const fraction = Illumination("Moon", at).phase_fraction;
    slots.push({ time, sun, moon, fraction });
  }
  return slots;
}

export function forecastHours(hourly) {
  const result = new Map();
  hourly?.time?.forEach((seconds, i) => {
    const cloud = hourly.cloud_cover?.[i];
    const rain = hourly.precipitation_probability?.[i];
    if (Number.isFinite(cloud)) result.set(seconds * 1000, { cloud, rain: Number.isFinite(rain) ? rain : null });
  });
  if (!result.size) throw new Error("Missing cloud cover");
  return result;
}

export function planNight(slots, forecast) {
  const choices = slots.map(slot => {
    const weather = forecast?.get(Math.round(slot.time / hour) * hour);
    const moonlight = slot.fraction * Math.max(0, Math.sin(slot.moon * Math.PI / 180));
    const twilight = Math.max(0, slot.sun + 18);
    const score = twilight * 8 + moonlight * 32 + (weather?.cloud ?? 0) + (weather?.rain ?? 0) * .4;
    return { ...slot, ...weather, score };
  });
  // A missing forecast must not win simply because the cloud penalty is zero.
  const dark = choices.filter(s => s.sun <= -18);
  const pool = dark.length ? dark : choices;
  const known = pool.filter(s => s.cloud != null);
  const best = (known.length ? known : pool).reduce((a,b) => !a || b.score < a.score ? b : a, null);
  return { choices, best };
}
