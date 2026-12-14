// Loopback only. Preview real public data with the in-memory cache, without
// connecting to MongoDB or exposing the account, email and token endpoints.
const express = require("express");
const { spaceLimiter } = require("./src/middleware/rateLimiter");
const space = require("./src/controller/spaceController");
const app = express();

app.use("/api/space", spaceLimiter);
const routes = {
  "/apod": space.getApod,
  "/news": space.getSpaceNews,
  "/asteroids": space.getAsteroids,
  "/events/sky": space.getSkyEvents,
  "/iss": space.getStationOrbit,
  "/media/search": space.searchNasaMedia,
  "/global/launches/upcoming": space.getGlobalUpcomingLaunches,
  "/global/launches/previous": space.getGlobalPreviousLaunches,
  "/global/launches/:id": space.getGlobalLaunchById,
  "/astronauts": space.getAstronauts,
  "/astronauts/:id": space.getAstronautById,
  "/rockets": space.getRockets,
  "/rockets/:id": space.getRocketById,
};
for (const [path, handler] of Object.entries(routes)) app.get("/api/space" + path, handler);
app.get("/api/auth/me", (req, res) => res.json({ user: null }));
app.use((req, res) => res.status(503).json({ message: "This feature requires the full server. Public preview is running." }));
app.use((err, req, res, next) => {
  console.warn(req.path, err.code || err.response?.status || "unavailable");
  res.status(502).json({ message: "This feed is temporarily unavailable." });
});
app.listen(5500, "127.0.0.1", () => console.log("Public preview API on http://127.0.0.1:5500"));
