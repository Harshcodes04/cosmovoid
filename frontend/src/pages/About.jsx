import {
  FaBookOpen,
  FaGlobeAsia,
  FaRegCompass,
  FaSatellite,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const pillars = [
  {
    Icon: FaSatellite,
    label: "Spaceflight",
    title: "Follow a launch",
    to: "/launches",
    copy: "Look up launch windows, launch sites and mission objectives. Schedules can shift as teams prepare for flight.",
  },
  {
    Icon: FaGlobeAsia,
    label: "NASA imagery",
    title: "Browse the archive",
    to: "/gallery",
    copy: "Open the Astronomy Picture of the Day or look up photographs of a particular planet, galaxy or spacecraft.",
  },
  {
    Icon: FaBookOpen,
    label: "Field notes",
    title: "Keep an observation journal",
    to: "/journal",
    copy: "Sign in to record where you went, what you saw and which details you want to look for next time.",
  },
];

const stats = [
  ["Sky calculations", "Astronomy Engine"],
  ["Cloud forecasts", "Open-Meteo"],
  ["Mission data", "Launch Library 2"],
];

const About = () => {
  return (
    <main className="min-h-screen px-6 pt-6 pb-16 md:px-12 lg:px-20 max-w-5xl mx-auto selection:bg-zinc-800 selection:text-white">
      {/* Narrative Hero */}
      <section className="max-w-2xl mt-4 mb-12">
        <p className="text-[var(--lilac)] font-medium mb-4">About Cosmovoid</p>
        <h1 className="text-4xl sm:text-5xl text-white font-bold tracking-tight mb-8">
          A quiet place to watch <em>the universe.</em>
        </h1>
        <div className="text-zinc-400 space-y-5 text-sm sm:text-base leading-relaxed">
          <p>
            Cosmovoid is an independent astronomy website for people who want to know
            what they can see from home. Start with the <Link className="underline" to="/tonight">local sky map</Link> to
            find a bright planet or use the <Link className="underline" to="/events">astronomy calendar</Link> to plan a night around a meteor shower.
          </p>
          <p>
            All eight interactive tools are free to use without an account. You can
            compare planets, trace the path of the space station or travel from Earth
            to the cosmic web in the <Link className="underline" to="/universe">Universe Explorer</Link>.
          </p>
        </div>
        <div className="flex gap-6 mt-12"></div>
      </section>

      {/* Structural Info */}
      <section className="border-t border-zinc-800/60 pt-10 pb-12 grid md:grid-cols-[1fr_minmax(250px,300px)] gap-12 md:gap-16 items-start">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6">
            Where the numbers come from
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed mb-6">
            Your browser calculates the positions of the Sun, Moon and planets.
            Weather forecasts help narrow down a good time to observe. The{" "}
            <Link className="underline" to="/iss">ISS tracker</Link> uses the latest available orbital data
            to estimate the station’s position each second.
          </p>
        </div>

        <ul className="space-y-4 text-sm w-full">
          {stats.map(([label, value]) => (
            <li
              key={label}
              className="flex justify-between items-end border-b border-zinc-800/40 pb-3"
            >
              <span className="text-zinc-500 pr-4 font-medium">{label}</span>
              <span className="text-white text-right font-medium">{value}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Capabilities */}
      <section className="border-t border-zinc-800/60 pt-10">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-8">
          More ways to explore
        </h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-x-10 gap-y-12">
          {pillars.map((pillar) => (
            <article key={pillar.title} className="group">
              <div className="text-[var(--lilac)] mb-5 transition-colors group-hover:text-blue-400">
                <pillar.Icon className="size-6" />
              </div>
              <p className="text-[var(--lilac)] font-medium text-xs mb-3">
                {pillar.label}
              </p>
              <h3 className="text-white text-lg font-bold mb-3">
                <Link to={pillar.to} className="hover:underline">{pillar.title}</Link>
              </h3>
              <p className="text-zinc-500 text-sm leading-relaxed">
                {pillar.copy}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default About;
