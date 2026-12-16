<p align="center">
  <a href="https://www.cosmovoid.dev/"><img src="./frontend/public/logo4.png" width="76" height="76" alt="Cosmovoid logo"></a>
</p>

<h1 align="center">Cosmovoid</h1>

<p align="center">
  Plan a night under the stars, explore planetary orbits and keep a journal of what you see.
</p>

<p align="center">
  <a href="https://www.cosmovoid.dev/"><strong>Open Cosmovoid</strong></a> ·
  <a href="#interactive-tools">Interactive tools</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#data-and-credits">Data and credits</a>
</p>

[![Cosmovoid homepage with the Sagittarius A* black hole scene and motion controls](./assets/preview-home.jpg)](https://www.cosmovoid.dev/)

## Interactive tools

Start with [Tonight’s Sky](https://www.cosmovoid.dev/tonight). Choose a city, then move the time slider to see what will be above the horizon. **Best time** returns you to the recommended viewing slot. On the map, the centre is directly overhead and east is on the left.

All eight tools are public. Find them under **Discover** on the homepage or in the **Explore** menu.

| [Tonight’s Sky](https://www.cosmovoid.dev/tonight) | [Universe Explorer](https://www.cosmovoid.dev/universe) |
| --- | --- |
| ![New Delhi sky map with a recommended viewing time and cloud forecast](./assets/preview-tonight.jpg) | ![A spiral galaxy with the Sun marked in the Milky Way’s disk](./assets/preview-universe.jpg) |
| Check cloud cover, moonlight and the compass direction of a bright target. | Follow a five-stop tour from Earth through the solar system, Milky Way and Local Group to the cosmic web. |
| **[Planet Comparison](https://www.cosmovoid.dev/compare)** | **[Space Time Machine](https://www.cosmovoid.dev/time-machine)** |
| ![Earth and Jupiter at their relative diameters with a comparison of physical properties](./assets/preview-compare.jpg) | ![Orbits and positions of the eight planets on 20 July 1969](./assets/preview-time-machine.jpg) |
| Compare any two planets. Switch from **True scale** to **Equal size** to see surface detail, or change between metric and imperial units. | Choose a UTC date from 1600 to 2400. Try **Apollo 11** to see the orbits on 20 July 1969, then play time forward or backward. |

| More tools | Try this |
| --- | --- |
| [Solar System](https://www.cosmovoid.dev/solar-system) | Follow a planet, tilt the orbital plane and change the speed. Drag or use the arrow keys to rotate the view. |
| [ISS Tracker](https://www.cosmovoid.dev/iss) | Centre the globe on the station and preview its estimated ground track. |
| [Stargazing](https://www.cosmovoid.dev/stargazing) | Scan the next 24 hours, jump to the darkest time and select a planet to highlight its direction. |
| [Black Hole](https://www.cosmovoid.dev/black-hole) | Change a light ray’s incoming offset to see when it escapes, loops around or falls into a non-rotating black hole. |

### Events, missions and observations

- **[Sky calendar](https://www.cosmovoid.dev/events)** · Filter eclipses, meteor showers, planetary events and seasons by year. Save events in this browser or export individual peaks to an iCalendar file. The homepage also includes a Moon phase planner and a light-travel calculator.
- **[Launches](https://www.cosmovoid.dev/launches)** · Browse upcoming and past missions, explore [astronaut profiles](https://www.cosmovoid.dev/crew) and compare vehicles in the [SpaceX catalogue](https://www.cosmovoid.dev/rockets).
- **[NASA gallery](https://www.cosmovoid.dev/gallery)** · Search space imagery, check [near-Earth asteroid approaches](https://www.cosmovoid.dev/asteroids) and read [space news](https://www.cosmovoid.dev/news).
- **[Observation journal](https://www.cosmovoid.dev/journal)** · Sign in to record a location, mood, tags and notes for each observation. Your [dashboard](https://www.cosmovoid.dev/dashboard) and profile also require an account.

## Run locally

Use Git, npm and Node.js **22.12 or newer**. The public preview works without MongoDB, email credentials or a personal API key.

Run these commands from the directory where you want to clone the project.

```sh
git clone https://github.com/Harshcodes04/cosmovoid.git
cd cosmovoid
npm ci --prefix backend
npm ci --prefix frontend
```

Start the public API in one terminal from the repository root.

```sh
npm --prefix backend run dev:public
```

In a second terminal, also from the repository root, start the frontend.

```sh
npm --prefix frontend run dev
```

Open [localhost:5173](http://localhost:5173) or the address Vite prints. The preview API listens on `127.0.0.1:5500` and caches responses in memory. It serves public feeds only. External providers may be unavailable or rate-limited.

### Enable accounts and the journal

1. Stop the preview API and start a local MongoDB instance or use a MongoDB Atlas connection string.
2. Copy [backend/.env.example](./backend/.env.example) to `backend/.env`. The full server reads this file from the backend directory. Keep real credentials out of Git.
3. Set the values below. Configure email delivery to receive signup and password reset codes.
4. Run `npm --prefix backend start` from the repository root. Keep the Vite terminal running.

| Backend setting | Local configuration |
| --- | --- |
| `MONGO_URI` | For local MongoDB, use `mongodb://127.0.0.1:27017/cosmovoid`. The server connects before it starts listening. |
| `JWT_SECRET` | Set a private random value for signing sessions. |
| `PORT` | Set `5500` to match the [Vite proxy](./frontend/vite.config.js). The full server falls back to `8080` if omitted. |
| `FRONTEND_URL` | Use `http://localhost:5173` or the actual frontend origin. Multiple allowed origins can be comma-separated. |
| `NODE_ENV` | Use `development` locally. Production session cookies require HTTPS. |
| `SENDER_EMAIL` | Set the sender address for verification and recovery emails. This address also receives contact form messages. |
| `BREVO_API_KEY` | Enables Brevo API delivery. The mailer tries this first when configured. |
| `EMAIL_USER`, `EMAIL_PASS` | SMTP credentials for alternative delivery. Override `SMTP_HOST` and `SMTP_PORT` as needed. |
| `NASA_API_KEY` | Optional. NASA requests use `DEMO_KEY` when absent. |
| `ASTRONOMY_API_ID`, `ASTRONOMY_API_SECRET` | Optional for the separate AstronomyAPI integration. Leave these unset for public deployments. The built-in calendar works without them. |

### Tests and production build

Run the checks from the repository root.

```sh
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix backend test
npm --prefix frontend run build
```

Tests cover orbital motion, date navigation, observing conditions, ISS propagation, light paths, unit conversions, calendar exports and feed fallbacks.

The frontend build writes to `frontend/dist`. Set `VITE_API_BASE_URL` to your API host including `/api` **before building**. The [production configuration](./frontend/.env.production) defaults to Cosmovoid’s hosted API. The development proxy only runs under Vite.

The [page catalogue](./frontend/src/seo.mjs) supplies public URLs and metadata. The [Vite plugin](./frontend/seo-plugin.mjs) renders each public page to HTML and generates `sitemap.xml` during the build. Serve extensionless paths such as `/tonight` from their matching HTML files. Keep the [Vercel routing rules](./frontend/vercel.json) for detail pages and the private journal. Unknown routes should return HTTP 404. Run `npm --prefix frontend run preview` to check the production build locally.

Keep [shared/sky.mjs](./shared/sky.mjs) alongside the frontend and backend directories during the frontend build and on the API server.

## How it works

```mermaid
flowchart LR
    Browser["React 19 · Vite · Tailwind CSS"] -->|"/api"| API["Express 5"]
    Browser --> Lab["Canvas · Astronomy Engine · satellite.js"]
    Browser -->|Rounded coordinates| Weather["Open-Meteo"]
    API --> Cache["In-memory cache"]
    Cache -->|Refresh| Feeds["NASA · Launch Library · ISS · News"]
    Cache -->|Full server| DB[(MongoDB)]
    API -->|Accounts and journal| DB
    API -->|Verification codes| Mail["Brevo or SMTP"]
```

- [Interactive tools](./frontend/src/lab/) render in the browser. The orbit and galaxy views compress distances for readability. The spiral arms and cosmic web are illustrations. The comparison tool’s **True scale** mode uses relative equatorial diameters, excluding rings.
- [Sky events](./shared/sky.mjs) are calculated for the current UTC year and the following two years. The [browser fallback](./frontend/src/sky/events.js) uses the same calculation when the API is unavailable. Times are local representations of global peaks. Eclipse visibility varies by location.
- [Feed caching](./backend/src/utils/staleCache.js) shares concurrent requests for the same key. A stale response can be shown while the server refreshes it. The full server also persists cached data in MongoDB.
- [Location and weather](./frontend/src/lab/Tonight.jsx) use city time for presets and device time for manual or GPS coordinates. City forecasts load automatically. For a custom location, **Include local weather** sends coordinates rounded to 0.1° to [Open-Meteo](https://open-meteo.com/en/docs). If weather is unavailable, the planner uses darkness and moonlight. It does not model light pollution.

<details>
<summary><strong>API routes</strong></summary>

The [public preview](./backend/publicPreview.js) supports the first two groups of [space routes](./backend/src/routes/spaceRouter.js). All space routes use `GET` under `/api/space`. For example, the sky calendar is available at `GET /api/space/events/sky`. The remaining groups require the [full server](./backend/app.js).

| Group | Endpoints |
| --- | --- |
| Sky, imagery and news | `/events/sky`, `/iss`, `/apod`, `/media/search`, `/asteroids`, `/news` |
| Launches, people and rockets | `/global/launches/upcoming`, `/global/launches/previous`, `/global/launches/:id`, `/astronauts`, `/astronauts/:id`, `/rockets`, `/rockets/:id` |
| Additional space feeds | `/crew`, `/crew/:id`, `/events/earth`, `/events/astronomy` |
| [Accounts](./backend/src/routes/authRouter.js) · `/api/auth` | `POST` to `/signup`, `/login`, `/logout`, `/send-otp`, `/verify-otp`, `/forgot-password` or `/reset-password`. Also `GET /me`, `PATCH /profile` and `DELETE /account`. |
| [Journal](./backend/src/routes/journalRouter.js) · `/api/journal` | Signed-in users can list or create entries with `GET` or `POST` on the collection and use `GET`, `PUT` or `DELETE` on `/:id`. |
| Contact | `POST /api/contact` uses the configured mail service. |

</details>

## Data and credits

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) supplies planetary, lunar and calendar calculations. Meteor shower peaks are estimates based on stream longitudes from the [International Meteor Organization calendar](https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25).
- [Where the ISS at?](https://wheretheiss.at/w/developer) and [CelesTrak](https://celestrak.org/NORAD/documentation/gp-data-formats.php) supply orbital elements. The tracker checks the cached API first. If data is missing or old, it requests the public feeds directly without account credentials. It calculates positions with SGP4 and the device clock, flags elements at 48 hours and hides positions at 72 hours.
- [NASA](https://api.nasa.gov/), [The Space Devs](https://thespacedevs.com/llapi) and [Spaceflight News API](https://spaceflightnewsapi.net/) supply public feeds. The rocket catalogue falls back to Launch Library 2 when the SpaceX feed fails. Planet measurements use the [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).
- The eight [planet maps](./frontend/public/space/) are adapted from [Solar System Scope](https://www.solarsystemscope.com/textures/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The renderer projects and shades them. The Moon map comes from [NASA SVS / LROC](https://svs.gsfc.nasa.gov/4720/).
- The [star catalogue](./frontend/src/lab/stars.json) is adapted from [David Nash’s HYG v4.0](https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT). It retains stars of magnitude 5.1 or brighter, excluding the Sun. Rows contain right ascension in hours, declination in degrees, magnitude and proper name. Numeric values are rounded to four decimal places. This separate dataset remains under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## License

Cosmovoid’s code is available under the [MIT License](./LICENSE). The third-party assets and datasets above retain their own licences.

[Report a bug or suggest a feature](https://github.com/Harshcodes04/cosmovoid/issues)
