import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowLeft, LuArrowRight, LuPause, LuPlay } from "react-icons/lu";
import SpaceScene from "../components/SpaceScene";
import Directory from "../components/Directory";
import Observations from "../components/Observations";
import SkyCalendar from "../sky/SkyCalendar";
import { useHydrated } from "../useHydrated";
import "./home.css";

const Moon = lazy(() => import("../sky/Moon"));
const LightTime = lazy(() => import("../sky/LightTime"));

const scenes = [
  {
    id: "black-hole", title: "Sagittarius A*", type: "Supermassive black hole",
    heading: ["The heart of", "our galaxy"],
    summary: "Send a ray of light past the black hole at the centre of the Milky Way. How close can it pass and still escape?",
    action: "Trace a light ray", to: "/black-hole",
  },
  {
    id: "quasar", title: "3C 273", type: "Quasar",
    heading: ["The light of", "a quasar"],
    summary: "The bright point at the centre of 3C 273 is hot gas swirling around a black hole. It outshines the stars of its own galaxy.",
    action: "Zoom out from Earth", to: "/universe",
  },
  {
    id: "saturn", title: "Saturn", type: "Gas giant",
    heading: ["A year on", "Saturn"],
    summary: "One lap around the Sun takes Saturn nearly thirty Earth years. Speed up the clock and count how often Earth passes it.",
    action: "Follow Saturn’s orbit", to: "/solar-system?planet=Saturn",
  },
];

export default function Home() {
  const [{ index, previous }, setSlide] = useState({ index: 0, previous: null });
  const touch = useRef(null);
  const [inView, setInView] = useState(false);
  const hero = useRef(null);
  const hydrated = useHydrated();
  const [motion, setPlaying] = useState(() => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const playing = hydrated && motion;
  const scene = scenes[index];
  const running = playing && inView;
  const select = next => {
    if (next !== index) setSlide({ index: next, previous: running ? index : null });
  };
  const change = by => select((index + by + scenes.length) % scenes.length);
  const finish = () => setSlide(current => ({ ...current, previous: null }));

  function startSwipe(event) {
    touch.current = event.touches.length === 1 && !event.target.closest("a,button")
      ? event.touches[0] : null;
  }

  function endSwipe(event) {
    if (!touch.current) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - touch.current.clientX;
    const dy = clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) change(dx < 0 ? 1 : -1);
  }

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + scenes.length) % scenes.length;
    select(next);
    event.currentTarget.querySelectorAll("button")[next].focus({ preventScroll: true });
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    let onScreen = false;
    const sync = () => setInView(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(hero.current);
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <main data-motion={playing ? "on" : "off"}>
      <h1 className="sr-only">Cosmovoid — Night sky, astronomy tools and spaceflight</h1>
      <section ref={hero} className="opening" aria-label="Space observatory" data-running={running} data-transition={previous !== null}
        onTouchStart={startSwipe} onTouchEnd={endSwipe} onTouchCancel={() => { touch.current = null; }}>
        <SpaceScene scenes={scenes} scene={scene.id} previous={scenes[previous]?.id} running={running} onRevealed={finish} />
        <div className="wrap opening-inner">
          <div className="intro" key={scene.id}>
            <p className="feature-label">Field notes <span>/</span> {scene.title}</p>
            <h2>{scene.heading[0]}<br />{scene.heading[1]}</h2>
            <p className="summary">{scene.summary}</p>
            <Link className="story-link" to={scene.to}>{scene.action} <LuArrowRight /></Link>
          </div>
          <div key={scene.id + "-caption"} className="scene-caption" aria-hidden="true">
            <svg viewBox="0 0 75 45" fill="none">
              <path d="M5 5L40 40H75" stroke="currentColor" strokeOpacity=".7" />
              <circle cx="5" cy="5" r="3" fill="currentColor" />
            </svg>
            <span>{scene.type}</span>
          </div>
          <div className="scene-bar" role="group" aria-label="Space scenes">
            <div className="scene-index" onKeyDown={navigate}>
              {scenes.map(({id,title},i) => (
                <button key={id} aria-label={`Show ${title}`} aria-pressed={i===index} onClick={()=>select(i)}>
                  <span aria-hidden="true">0{i+1}</span>{title}
                  {i===index && <i aria-hidden="true" onAnimationEnd={() => { if (running) change(1); }}/>}
                </button>
              ))}
            </div>
            <div className="scene-controls">
              <button aria-label="Previous scene" onClick={() => change(-1)}><LuArrowLeft /></button>
              <button aria-label={playing ? "Pause motion" : "Play motion"} onClick={() => { finish(); setPlaying(!playing); }}>
                {playing ? <LuPause /> : <LuPlay />}
              </button>
              <button aria-label="Next scene" onClick={() => change(1)}><LuArrowRight /></button>
            </div>
          </div>
        </div>
      </section>
      <Observations />
      <Suspense fallback={<div className="min-h-96" />}>{hydrated ? <Moon /> : <div className="min-h-96" />}</Suspense>
      <SkyCalendar compact />
      <Directory />
      <Suspense fallback={<div className="min-h-96" />}>{hydrated ? <LightTime playing={playing} /> : <div className="min-h-96" />}</Suspense>
    </main>
  );
}
