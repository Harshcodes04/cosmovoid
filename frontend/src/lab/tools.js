import { LuMoonStar, LuWaypoints, LuScale, LuHistory, LuOrbit, LuSatellite, LuTelescope, LuEclipse } from "react-icons/lu";

export const tools = [
  { path: "/tonight", name: "Tonight’s sky", icon: LuMoonStar, title: "Tonight’s", accent: "sky", hint: "Find a time and direction to look" },
  { path: "/universe", name: "Universe explorer", icon: LuWaypoints, title: "Universe", accent: "explorer", hint: "Travel from Earth to the cosmic web" },
  { path: "/compare", name: "Planet comparison", icon: LuScale, title: "Planet", accent: "comparison", hint: "See two worlds side by side" },
  { path: "/time-machine", name: "Time machine", icon: LuHistory, title: "Space time", accent: "machine", hint: "See the planets on a date you choose" },
  { path: "/solar-system", name: "Solar system", icon: LuOrbit, title: "Solar", accent: "system", hint: "Explore planetary orbits in 3D" },
  { path: "/iss", name: "ISS tracker", icon: LuSatellite, title: "ISS", accent: "tracker", hint: "Follow the space station around Earth" },
  { path: "/stargazing", name: "Stargazing", icon: LuTelescope, title: "Night", accent: "sky", hint: "Plan an evening under the stars" },
  { path: "/black-hole", name: "Black hole", icon: LuEclipse, title: "Black", accent: "hole", hint: "Bend light around a black hole" },
];
