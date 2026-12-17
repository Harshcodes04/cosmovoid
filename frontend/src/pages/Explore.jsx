import { useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowUpRight, LuSearch } from "react-icons/lu";
import { tools } from "../lab/tools";
import { sections } from "../sections";
import "./explore.css";

const groups = [
  { title: "Observing from Earth", image: "aurora", paths: ["/tonight", "/events", "/stargazing", "/asteroids"] },
  { title: "Planets & deep space", image: "saturn", paths: ["/solar-system", "/compare", "/time-machine", "/black-hole", "/universe"] },
  { title: "Spaceflight", image: "launch", paths: ["/iss", "/launches", "/rockets", "/crew"] },
  { title: "Images & stories", image: "nebula", paths: ["/gallery", "/news"] },
  { title: "Your observations", image: "aurora", paths: ["/journal", "/dashboard"] },
];

const entries = new Map([
  ...sections.map(({ to, label, description, image }) => [to, { label, description, image }]),
  ...tools.map(({ path, name, hint }) => [path, { label: name, description: hint }]),
]);
const keywords = {
  "/tonight": "moon weather sunrise sunset", "/stargazing": "stars constellations",
  "/events": "calendar lunar solar eclipse", "/iss": "international space station satellite",
};
const art = { "/universe": "quasar", "/black-hole": "black-hole", "/iss": "aurora" };

export default function Explore() {
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState(null);
  const search = query.trim().toLowerCase();
  const results = groups.map(group => ({
    ...group,
    paths: group.paths.filter(path => {
      const { label, description } = entries.get(path);
      return [group.title, label, description, keywords[path], path.slice(1)].join(" ").toLowerCase().includes(search);
    }),
  })).filter(group => group.paths.length > 0);
  const count = results.reduce((total, group) => total + group.paths.length, 0);
  const path = preview ?? results[0]?.paths[0];
  const image = art[path] ?? entries.get(path)?.image ?? results.find(group => group.paths.includes(path))?.image ?? "aurora";

  return (
    <main className="wrap subject-index">
      <header>
        <h1 className="page-title">Explore Cosmovoid</h1>
        <label>
          <LuSearch aria-hidden="true" />
          <input aria-label="Search sections" placeholder="Find a tool or subject" type="search"
            value={query} onChange={event => { setQuery(event.target.value); setPreview(null); }} />
        </label>
        <figure aria-hidden="true">
          <img key={image} decoding="async" src={"/space/" + image + ".webp"} alt="" />
          {path && <figcaption>{entries.get(path).label}</figcaption>}
        </figure>
      </header>
      <div>
        <p role="status" className={count ? "sr-only" : "no-results"}>
          {count ? count + (count === 1 ? " section" : " sections") : "No matches. Try “sky”, “planets” or “launches”."}
        </p>
        {results.map(({ title, paths }) => (
          <section key={title}>
            <h2>{title}</h2>
            {paths.map(to => {
              const { label, description } = entries.get(to);
              return (
                <Link to={to} key={to} onMouseEnter={() => setPreview(to)} onFocus={() => setPreview(to)}>
                  <span>{label}</span><small>{description}</small><LuArrowUpRight aria-hidden="true" />
                </Link>
              );
            })}
          </section>
        ))}
        <footer><Link to="/about">About Cosmovoid</Link><Link to="/contact">Contact</Link></footer>
      </div>
    </main>
  );
}
