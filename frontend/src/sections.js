import {
  LuRocket, LuImages, LuOrbit, LuTelescope, LuNewspaper,
  LuUsers, LuBookOpen, LuSatellite, LuLayoutDashboard,
} from "react-icons/lu";

export const sections = [
  { to: "/launches", label: "Launches", icon: LuRocket, description: "Upcoming flights and mission history", image: "launch" },
  { to: "/gallery", label: "Gallery", icon: LuImages, description: "Space photography from NASA", image: "nebula" },
  { to: "/asteroids", label: "Asteroids", icon: LuOrbit, description: "Close approaches to Earth", image: "asteroid" },
  { to: "/events", label: "Sky events", icon: LuTelescope, description: "Eclipses, meteor showers and more", image: "aurora" },
  { to: "/rockets", label: "Rockets", icon: LuSatellite, description: "Vehicles, engines and payloads" },
  { to: "/crew", label: "Crew", icon: LuUsers, description: "Astronaut profiles and flight records" },
  { to: "/news", label: "News", icon: LuNewspaper, description: "Spaceflight and astronomy headlines" },
  { to: "/journal", label: "Journal", icon: LuBookOpen, description: "Your private observation log" },
  { to: "/dashboard", label: "Dashboard", icon: LuLayoutDashboard, description: "Your daily mission overview" },
];
