import { Link } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";

const guides = {
  "/tonight": [
    "When should I go outside?",
    "Pick your city and choose Best time. If the Moon rises at midnight, the half hour before it rises may be your best chance to see faint stars.",
    "Move the slider to see what will be up when you leave. If there’s no forecast, the planner uses twilight and moonlight alone.",
    "/events", "Check upcoming meteor showers",
  ],
  "/stargazing": [
    "Which way is east?",
    "Imagine holding the map over your head. With north at the top, east falls on your left. Turn the map until the direction you’re facing is at the bottom.",
    "The centre is straight overhead. Each ring takes you 30° closer to the horizon. A planet near the rim might be hiding behind the neighbours’ roof.",
    "/tonight", "Find a clear viewing time",
  ],
  "/compare": [
    "Would you spot the difference?",
    "Pick Earth and Venus at true scale. They’re so close in size that you may have to check the diameter row. Now look at their temperatures.",
    "Switch Venus to Jupiter. You could fit just over eleven Earths side by side across Jupiter’s equator. Choose Equal size for a closer look at its cloud bands.",
    "/solar-system", "Follow the planets around the Sun",
  ],
  "/solar-system": [
    "A race around the Sun",
    "Turn off auto-rotation and watch Mercury for one Earth year. Count how many times it circles the Sun. Then look at how far Neptune has moved.",
    "Mercury has a shorter route and moves faster along it. To fit all eight orbits on screen, we’ve squeezed the distances and drawn the planets larger.",
    "/time-machine", "See the solar system on a specific date",
  ],
  "/time-machine": [
    "On your birthday",
    "Set the date to a birthday and step ahead one year. Earth comes back to almost the same spot. Where does Mars end up?",
    "Dates run from 1600 to 2400 in UTC. This view looks down on the orbits. Use the sky map to see where a planet appears from the ground.",
    "/stargazing", "Locate a planet in the night sky",
  ],
  "/universe": [
    "Where did Earth go?",
    "Step outward twice and find the Sun. The whole solar system is tucked into that dot. One more step and the Milky Way is just one of three spirals on the screen.",
    "At the last stop, follow a strand to a bright knot. That’s where galaxies cluster. The drawing shows how galaxies group together. Their locations are illustrative.",
    "/gallery", "Browse NASA images of galaxies",
  ],
  "/iss": [
    "Will I see it pass?",
    "Ground track shows the path directly beneath the station, from 45 minutes ago to 45 minutes ahead. Move the slider to check when it passes near you.",
    "For a sighting, your sky needs to be dark while the station is still in sunlight. Check the orbit epoch too. Older data makes the timing less certain.",
    "/tonight", "Check darkness and cloud cover",
  ],
  "/black-hole": [
    "One small change in aim",
    "Choose Near orbit. Move Incoming offset a single step with an arrow key. Watch how long the ray stays near the dashed circle.",
    "That circle marks the photon sphere. In this model, light can orbit there, but the orbit is unstable. A tiny shift can send the ray back out or into the black hole.",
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
