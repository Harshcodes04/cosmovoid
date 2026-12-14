// Both runtimes pass their own installed Astronomy Engine instance.
// IMO working list, table 5. These are stream longitudes (J2000), not calendar dates.
// https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25
const showers = [
  // Name, month to search, solar longitude, radiant, typical ideal hourly rate.
  ["Quadrantids", 1, 283.15, "Boötes", 80],
  ["Lyrids", 4, 32.32, "Lyra", 18],
  ["Eta Aquariids", 5, 45.5, "Aquarius", 50],
  ["Southern Delta Aquariids", 7, 128, "Aquarius", 25],
  ["Perseids", 8, 140, "Perseus", 100],
  ["Orionids", 10, 208, "Orion", 20],
  ["Leonids", 11, 235.27, "Leo", 15],
  ["Geminids", 12, 262.2, "Gemini", 150],
  ["Ursids", 12, 270.7, "Ursa Minor", 10],
];

function calendarYear(A, year) {
  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));
  const events = [];
  function add(type, title, instant, details) {
    const peak = instant.date.toISOString();
    const date = peak.slice(0, 10);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    events.push({ id: slug + "-" + date, title, type, peak, date, time: peak.slice(11, 16), ...details });
  }

  const seasons = A.Seasons(year);
  for (const [key, month] of [["mar_equinox", "March"], ["jun_solstice", "June"],
    ["sep_equinox", "September"], ["dec_solstice", "December"]]) {
    const equinox = key.endsWith("equinox");
    add("solstice", month + (equinox ? " equinox" : " solstice"), seasons[key], {
      description: equinox
        ? "The Sun crosses the celestial equator. Day and night are close to equal in length across much of Earth."
        : "The Sun reaches its " + (month === "June" ? "northernmost" : "southernmost") +
          " declination. This marks the longest day in one hemisphere and the shortest in the other.",
      visibility: "Worldwide · seasons depend on your hemisphere",
      tips: "Compare the length of your midday shadow with the same spot next month.",
    });
  }

  for (const planet of ["Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]) {
    const instant = A.SearchRelativeLongitude(planet, 0, start);
    if (instant.date < end) {
      add("planet", planet + " at opposition", instant, {
        description: "Earth passes between the Sun and " + planet +
          ". The planet is opposite the Sun in our sky, making this a good time to observe it.",
        direction: "Look east after sunset. The planet climbs highest around local midnight.",
        visibility: "Best on clear nights around opposition",
        tips: ["Uranus", "Neptune"].includes(planet)
          ? "Use a telescope and a finder chart to distinguish the planet from nearby stars."
          : "Start with the naked eye, then use a telescope to see more detail.",
      });
    }
  }

  for (const solar of [true, false]) {
    const search = solar ? A.SearchGlobalSolarEclipse : A.SearchLunarEclipse;
    const next = solar ? A.NextGlobalSolarEclipse : A.NextLunarEclipse;
    for (let e = search(start); e.peak.date < end; e = next(e.peak)) {
      // Omit grazing penumbral contacts too short to be useful for observing.
      if (e.kind === "penumbral" && e.sd_penum < 30) continue;
      const kind = e.kind[0].toUpperCase() + e.kind.slice(1);
      add("eclipse", kind + (solar ? " solar eclipse" : " lunar eclipse"), e.peak, {
        solar,
        description: solar
          ? "The Moon passes in front of the Sun. The peak shown is for Earth as a whole. Local timing and the portion of the Sun covered vary along the path."
          : e.kind === "penumbral" ? "The Moon crosses the outer part of Earth’s shadow. The subtle change in brightness can be difficult to see."
          : "Earth’s shadow moves across the Moon. The peak shown is the moment of greatest eclipse.",
        visibility: solar ? "Only along the eclipse path. Check the map for your location."
          : "Where the Moon is above the horizon during the eclipse.",
        tips: solar
          ? "Use an ISO 12312-2 solar viewer whenever any part of the bright Sun is visible. Never use ordinary sunglasses."
          : "Look for changes in shading across the Moon with the naked eye or binoculars.",
      });
    }
  }

  const rotation = A.Rotation_EQJ_ECL();
  for (const [name, month, longitude, radiant, rate] of showers) {
    // Search around the stream crossing in the same reference frame as the IMO.
    const from = A.MakeTime(new Date(Date.UTC(year, month - 1, 1)));
    const peak = A.Search(t => {
      const sun = A.RotateVector(rotation, A.GeoVector("Sun", t, false));
      return A.SphereFromVector(sun).lon - longitude;
    }, from, from.AddDays(36));
    if (!peak) continue;
    add("meteor_shower", name + " meteor shower", peak, {
      approximate: true,
      description: "Earth crosses a stream of debris. The meteors appear to fan out from " + radiant +
        ". This is a predicted peak based on the usual stream position. Actual activity can shift.",
      visibility: "Best when " + radiant + " is high in a dark sky",
      direction: "Look across a wide patch of sky away from the radiant in " + radiant + ".",
      rate: "About " + rate + " per hour under ideal conditions",
      tips: "Try the nights on either side of the estimate, especially after midnight. Allow your eyes to adjust to the dark.",
    });
  }
  return events.sort((a, b) => a.peak.localeCompare(b.peak));
}

export function createCalendar(engine) {
  let cachedYear;
  let events;
  return (now = new Date()) => {
    const year = now.getUTCFullYear();
    if (cachedYear !== year) {
      events = [year, year + 1, year + 2].flatMap(y => calendarYear(engine, y));
      cachedYear = year;
    }
    const cutoff = now.toISOString();
    return events.filter(event => event.peak > cutoff);
  };
}
