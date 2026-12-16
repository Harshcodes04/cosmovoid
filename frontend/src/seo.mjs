export const origin = "https://www.cosmovoid.dev";

// Public URLs are also the source of the sitemap and the static HTML build.
export const pages = {
  "/": ["Cosmovoid – Night Sky Map, Astronomy Tools & Rocket Launches",
    "Plan a night of stargazing, explore the solar system in 3D, track the ISS and rocket launches, and browse NASA imagery with Cosmovoid’s free astronomy tools."],
  "/explore": ["Astronomy Tools & Space Exploration",
    "Explore eight interactive astronomy tools, from planet comparisons and a black hole simulator to sky maps, plus launch schedules, space news and NASA photos.", "CollectionPage"],
  "/tonight": ["Tonight’s Sky Map & Best Stargazing Time",
    "Find when and where to look tonight. Choose a city or your coordinates to see a sky map, visible planets, moonlight and a local cloud forecast."],
  "/stargazing": ["Interactive Night Sky Map & Planet Finder",
    "Find bright stars and planets above your horizon. Move through the next 24 hours, jump to the darkest time and check the direction of each target."],
  "/solar-system": ["Interactive 3D Solar System Simulator",
    "Watch all eight planets orbit the Sun. Tilt the view, follow an individual planet and change the simulation speed to explore how the solar system moves."],
  "/universe": ["Universe Explorer – From Earth to the Cosmic Web",
    "Travel from Earth through the solar system, the Milky Way and the Local Group to the cosmic web in a five-stop interactive guide to the scale of the universe."],
  "/compare": ["Planet Size Comparison – Compare Two Planets",
    "Compare any two planets side by side at their relative sizes. Check diameter, gravity and orbital periods in metric or imperial units."],
  "/time-machine": ["Planet Positions by Date – Space Time Machine",
    "See where the planets were on your birthday or the day of Apollo 11. Choose a date from 1600 to 2400 and run the solar system forward or backward."],
  "/iss": ["ISS Tracker – Space Station Location & Orbit",
    "See the estimated location of the International Space Station on a rotating globe. Follow its ground track, speed and altitude using recent orbital data."],
  "/black-hole": ["Black Hole Simulator – How Gravity Bends Light",
    "Trace a ray of light near a black hole. Adjust its incoming path to see when it escapes, loops around the black hole or crosses the event horizon."],
  "/events": ["Astronomy Calendar – Eclipses & Meteor Showers",
    "Plan for upcoming eclipses, meteor showers, planetary events and solstices. Filter by year, check peak times in your time zone and save events to your calendar.", "CollectionPage"],
  "/launches": ["Rocket Launch Schedule & Past Space Missions",
    "Follow upcoming rocket launches around the world. Filter by agency, check launch times and locations, or look back through previous missions.", "CollectionPage"],
  "/rockets": ["Rocket Catalogue – Launch Vehicles & Payloads",
    "Explore rocket specifications, compare vehicle dimensions and payload capacities, and look up flight history for individual launch vehicles.", "CollectionPage"],
  "/crew": ["Astronaut Directory & Spaceflight History",
    "Browse astronaut profiles, space agencies and flight records. Explore individual missions, time in space and spacewalk history.", "CollectionPage"],
  "/asteroids": ["Near-Earth Asteroid Tracker – Today’s Close Approaches",
    "Explore today’s close approaches to Earth using NASA asteroid data. Compare estimated diameters, relative speeds and miss distances."],
  "/news": ["Space News & Mission Updates",
    "Read recent astronomy and spaceflight headlines. Search stories about rocket launches, research and missions, then follow links to the original reporting.", "CollectionPage"],
  "/gallery": ["NASA Image Gallery & Astronomy Picture of the Day",
    "See NASA’s Astronomy Picture of the Day and search the space image archive for nebulae, galaxies, planets and spacecraft.", "CollectionPage"],
  "/about": ["About Cosmovoid",
    "Get to know Cosmovoid, an independent astronomy website for exploring the night sky, following space missions and keeping a personal observation journal.", "AboutPage"],
  "/contact": ["Contact Cosmovoid",
    "Send feedback to Cosmovoid, report a problem with an astronomy tool or suggest a feature for the observatory.", "ContactPage"],
  "/terms": ["Terms of Service & Privacy",
    "Read how Cosmovoid handles account information, observation journals and third-party data, and review the terms for using the site."],
};

export const privatePages = {
  "/login": "Sign in", "/signup": "Create an account", "/forgot-password": "Reset your password",
  "/journal": "Observation journal", "/dashboard": "Dashboard", "/profile": "Profile",
};

export const records = {
  launches: ["Launch details", "Launch schedule, mission details and launch site."],
  crew: ["Astronaut profile", "Astronaut biography and spaceflight history."],
  rockets: ["Rocket details", "Launch vehicle specifications, payload capacity and flight history."],
};

export function metadata(pathname, { name, summary, failed = false } = {}) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const record = path.match(/^\/(launches|crew|rockets)\/[^/]+$/);
  const account = path.startsWith("/journal/") ? "/journal" : path;
  const page = pages[path];
  const detail = record && records[record[1]];
  const label = page?.[0] || name || detail?.[0] || privatePages[account] || "Page not found";
  const title = path === "/" ? label : label + " | Cosmovoid";
  const description = page?.[1] || summary?.trim().slice(0, 170) || detail?.[1] || label + " on Cosmovoid.";
  const indexable = !failed && Boolean(page || detail);
  // A shared detail-page shell has no canonical until its URL is known.
  const url = indexable && !path.endsWith("/:id") ? origin + path : null;
  const image = origin + "/og-image.png";
  const alt = "Cosmovoid, your personal observatory";
  const tags = [
    ["title", {}, title],
    ["meta", { name: "description", content: description }],
    ["meta", { name: "robots", content: indexable ? "index,follow,max-image-preview:large" : "noindex,follow" }],
  ];
  if (url) tags.push(["link", { rel: "canonical", href: url }]);
  for (const [key, content] of Object.entries({
    type: "website", site_name: "Cosmovoid", title, description, url, image,
    "image:alt": alt, "image:width": "1200", "image:height": "630", "image:type": "image/png",
  })) {
    if (content) tags.push(["meta", { property: "og:" + key, content }]);
  }
  for (const [key, content] of Object.entries({ card: "summary_large_image", title, description, image, "image:alt": alt })) {
    tags.push(["meta", { name: "twitter:" + key, content }]);
  }
  if (url) {
    const site = { "@type": "WebSite", "@id": origin + "/#website", name: "Cosmovoid", url: origin + "/" };
    const graph = [site, {
      "@type": page?.[2] || "WebPage", "@id": url + "#page", name: title, description,
      url, inLanguage: "en", isPartOf: { "@id": site["@id"] },
    }];
    if (path === "/") {
      graph.push({ "@type": "WebApplication", name: "Cosmovoid", description, url,
        applicationCategory: "EducationalApplication", operatingSystem: "Web", image });
    } else {
      graph.push({ "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Cosmovoid", item: origin + "/" },
        { "@type": "ListItem", position: 2, name: label, item: url },
      ] });
    }
    tags.push(["script", { type: "application/ld+json" }, JSON.stringify({ "@context": "https://schema.org", "@graph": graph })]);
  }
  return tags;
}

export function updateMetadata(pathname, details) {
  const fragment = document.createDocumentFragment();
  for (const [tag, attrs, body] of metadata(pathname, details)) {
    const element = document.createElement(tag);
    element.setAttribute("data-seo", "");
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    if (body) element.textContent = body;
    fragment.append(element);
  }
  document.head.querySelectorAll("[data-seo]").forEach(node => node.remove());
  document.head.append(fragment);
}
