let localCalendar;
export async function loadEvents(request) {
  try {
    const { data } = await request();
    if (Array.isArray(data) && data.some(e => e.type === "eclipse" && typeof e.solar === "boolean") &&
        data.every(e => e.id && e.title && e.date && Object.hasOwn(labels, e.type) && Number.isFinite(Date.parse(e.peak)))) {
      return data;
    }
  } catch {
    // The public calendar remains available without a server or account.
  }
  if (!localCalendar) {
    const [{ createCalendar }, engine] = await Promise.all([
      import("../../../shared/sky.mjs"), import("astronomy-engine"),
    ]);
    localCalendar = createCalendar(engine);
  }
  return localCalendar();
}

export const labels = {
  meteor_shower: "Meteor showers", planet: "Planets", eclipse: "Eclipses", solstice: "Seasons",
};

export const localDate = (instant, options) => new Intl.DateTimeFormat("en-GB", options).format(new Date(instant));

export function timeLeft(peak, now) {
  const minutes = Math.ceil((Date.parse(peak) - now) / 60000);
  if (minutes < 1) return "Peak passed";
  if (minutes < 60) return "In " + minutes + " min";
  if (minutes < 1440) return "In " + Math.floor(minutes / 60) + "h " + minutes % 60 + "m";
  return "In " + Math.floor(minutes / 1440) + "d " + Math.floor(minutes / 60) % 24 + "h";
}

const stamp = time => new Date(time).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const escape = value => value.replaceAll("\\", "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, "\\$&");

// Fold at UTF-8 character boundaries for iCalendar clients.
function fold(line) {
  const encoder = new TextEncoder();
  let count = 0, result = "";
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (count + bytes > 75) {
      result += "\r\n ";
      count = 1;
    }
    result += char;
    count += bytes;
  }
  return result;
}

export function calendarFile(event) {
  const title = event.title + (event.approximate ? " (estimated peak)" : "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cosmovoid//Sky events//EN", "BEGIN:VEVENT",
    "UID:" + escape(event.id) + "@cosmovoid.dev", "DTSTAMP:" + stamp(Date.now()),
    "DTSTART:" + stamp(event.peak), "SUMMARY:" + escape(title),
    "DESCRIPTION:" + escape([event.description, event.visibility, event.tips].filter(Boolean).join("\n\n")),
    "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}
