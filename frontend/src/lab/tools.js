import { LuMoonStar, LuWaypoints, LuScale, LuHistory, LuOrbit, LuSatellite, LuTelescope, LuEclipse } from "react-icons/lu";

export const tools = [
  { path: "/tonight", name: "Tonight’s sky", icon: LuMoonStar, title: "Tonight’s", accent: "sky", hint: "Which planets are up tonight?" },
  { path: "/universe", name: "Universe explorer", icon: LuWaypoints, title: "Universe", accent: "explorer", hint: "From Earth to the cosmic web" },
  { path: "/compare", name: "Planet comparison", icon: LuScale, title: "Planet", accent: "comparison", hint: "Compare sizes, gravity and temperatures" },
  { path: "/time-machine", name: "Time machine", icon: LuHistory, title: "Space time", accent: "machine", hint: "Where were the planets on a given date?" },
  { path: "/solar-system", name: "Solar system", icon: LuOrbit, title: "Solar", accent: "system", hint: "Watch the planets orbit the Sun" },
  { path: "/iss", name: "ISS tracker", icon: LuSatellite, title: "ISS", accent: "tracker", hint: "Where is the station now?" },
  { path: "/stargazing", name: "Stargazing", icon: LuTelescope, title: "Night", accent: "sky", hint: "Match the stars to your view" },
  { path: "/black-hole", name: "Black hole", icon: LuEclipse, title: "Black", accent: "hole", hint: "Can a ray of light escape?" },
];
