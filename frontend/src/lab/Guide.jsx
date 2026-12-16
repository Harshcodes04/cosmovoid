import { Link } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";

const guides = {
  "/tonight": [
    "When is the best time to stargaze tonight?",
    "Pick a city and select Best time. A clear half hour before moonrise can be better than a cloudy one at midnight. Move the time slider to see which planets will be above the horizon when you step outside.",
    "If the forecast is unavailable, the planner still compares twilight and moonlight. Check for clouds locally and find a spot away from bright street lights.",
    "/events", "Check upcoming meteor showers",
  ],
  "/stargazing": [
    "How to read a night sky map",
    "Hold the map overhead with the direction you’re facing at the bottom. The centre represents the sky directly above you. The outer edge is the horizon, so east appears on the left when north is at the top.",
    "Select a planet and move the slider forward. A point near the edge is low in the sky, where buildings or trees can block your view. The rings mark 30° steps in altitude.",
    "/tonight", "Find a clear viewing time",
  ],
  "/compare": [
    "How much bigger is Jupiter than Earth?",
    "Jupiter measures 142,984 km across its equator. Earth measures 12,756 km. That makes Jupiter about 11.2 times as wide. Choose True scale to see the difference, then Equal size to compare surface features.",
    "Try Earth and Venus next. Their diameters are close, but the temperature row tells a very different story. For Saturn, the measurement leaves out the rings.",
    "/solar-system", "Follow the planets around the Sun",
  ],
  "/solar-system": [
    "Why do the inner planets move faster?",
    "Watch Mercury and Earth as you increase the time speed. Mercury follows a shorter path and moves faster along it, completing several orbits in one Earth year. Farther out, Neptune barely changes position in the same time.",
    "Turn off auto-rotation to hold the camera still. The model compresses the distances between orbits and enlarges the planets so you can follow them on one screen.",
    "/time-machine", "See the solar system on a specific date",
  ],
  "/time-machine": [
    "Where were the planets on your birthday?",
    "Enter a date between 1600 and 2400 in UTC. Step forward one year at a time and watch Earth return to nearly the same position while Mars and the outer planets move to different points in their orbits.",
    "The view shows positions around the Sun. To find a planet in your own sky tonight, use a map that takes your location and the time of night into account.",
    "/stargazing", "Locate a planet in the night sky",
  ],
  "/universe": [
    "Where is Earth in the Milky Way?",
    "Start at Earth and move outward twice. At the Milky Way stop, find the Sun in the galaxy’s disk. The entire solar system fits inside that single marker at this scale.",
    "Take two more steps to see the Local Group and the cosmic web. The bright strands in the final illustration represent concentrations of galaxies, separated by vast regions with fewer galaxies.",
    "/gallery", "Browse NASA images of galaxies",
  ],
  "/iss": [
    "What does the ISS ground track show?",
    "The marker shows the estimated point on Earth directly below the International Space Station. Turn on Ground track to see where it has been in the past 45 minutes and where it is expected to travel in the next 45.",
    "A pass near your city doesn’t guarantee a sighting. The station needs to catch sunlight while your sky is dark enough to see it. The orbit epoch tells you how recent the underlying data is.",
    "/tonight", "Check darkness and cloud cover",
  ],
  "/black-hole": [
    "Can light orbit a black hole?",
    "In this model of a non-rotating black hole, a light ray can circle at the photon sphere. That orbit is unstable. A tiny change in the ray’s path can send it outward or toward the event horizon.",
    "Choose Near orbit, then change Incoming offset by one step. Compare the ray with the dashed circle and try the Capture and Escape examples to see how the trajectories differ.",
    "/universe", "Explore the Milky Way and beyond",
  ],
};

export default function Guide({ path }) {
  const [heading, first, second, to, label] = guides[path];
  return (
    <section className="lab-guide">
      <h2>{heading}</h2>
      <div>
        <p>{first}</p>
        <p>{second}</p>
        <Link to={to}>{label} <LuArrowUpRight /></Link>
      </div>
    </section>
  );
}
