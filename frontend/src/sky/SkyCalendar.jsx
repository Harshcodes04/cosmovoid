import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getSkyEvents } from "../api/space";
import { LuArrowRight, LuArrowUpRight, LuBookmark, LuCalendarPlus, LuX } from "react-icons/lu";
import { calendarFile, labels, loadEvents, localDate, timeLeft } from "./events";
import FeedNotice from "../components/FeedNotice";
import "./sky.css";

const storageKey = "cosmovoid.sky.saved";
function readSaved() {
  if (typeof window === "undefined") return [];
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

function EventDialog({ event, dismiss, saved, toggle, now }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog className="event-dialog" ref={ref} onCancel={dismiss} aria-labelledby="event-heading"
      onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
      <div>
        <button className="sky-icon close-event" onClick={dismiss} aria-label="Close details"><LuX /></button>
        <p className="kicker">{labels[event.type]}</p>
        <h2 id="event-heading">{event.title}</h2>
        <time dateTime={event.peak}>
          {event.approximate ? "Estimated peak · " : event.type === "eclipse" ? "Global peak · " : ""}
          {localDate(event.peak, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })}
        </time>
        <div className="text-sm mt-1 text-zinc-400">{timeLeft(event.peak, now)}</div>
        <p>{event.description}</p>
        <dl>
          {[[ "Visibility", event.visibility ], ["Where to look", event.direction], ["Peak rate", event.rate], ["Viewing tip", event.tips]].map(([title, value]) =>
            value && <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}
        </dl>
        {event.type === "eclipse" && <div className="sky-links">
          <a href={`https://www.timeanddate.com/eclipse/${event.date.slice(0, 4)}`} target="_blank" rel="noreferrer">Eclipse maps <LuArrowUpRight /></a>
          {event.solar && <a href="https://science.nasa.gov/eclipses/safety/" target="_blank" rel="noreferrer">NASA viewing safety <LuArrowUpRight /></a>}
        </div>}
        <div className="sky-actions">
          <a className="pill primary" href={"data:text/calendar;charset=utf-8," + encodeURIComponent(calendarFile(event))} download={event.id + ".ics"}>
            <LuCalendarPlus /> Add to calendar
          </a>
          <button className="pill outline-pill" onClick={toggle} aria-pressed={saved}>
            <LuBookmark fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save event"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default function SkyCalendar({ compact = false }) {
  const [events, setEvents] = useState(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [params, setParams] = useSearchParams();
  const [preview, setPreview] = useState(new URLSearchParams());
  const filters = compact ? preview : params;
  const type = filters.get("type");
  const filter = type === "saved" || Object.hasOwn(labels, type) ? type : "all";
  const year = filters.get("year") || "";
  function changeFilter(key, value) {
    const next = new URLSearchParams(filters);
    if (!value || value === "all") next.delete(key);
    else next.set(key, value);
    if (compact) setPreview(next);
    else setParams(next, { replace: true, preventScrollReset: true });
  }
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(readSaved);
  const [temporary, setTemporary] = useState(false);
  const currentYear = new Date(now).getUTCFullYear();

  useEffect(() => {
    let active = true;
    loadEvents(getSkyEvents).then(data => {
      if (active) { setEvents(data); setFailed(false); }
    }).catch(() => { if (active) setFailed(true); });
    const tick = () => setNow(Date.now());
    const sync = () => setSaved(readSaved());
    const timer = setInterval(tick, 30000);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", tick);
    return () => {
      active = false;
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", tick);
      clearInterval(timer);
    };
  }, [currentYear]);

  function toggle(id) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setTemporary(true);
    }
  }
  const upcoming = (events ?? []).filter(event => Date.parse(event.peak) > now);
  const years = [...new Set(upcoming.map(e => String(new Date(e.peak).getFullYear())))];
  const activeYear = years.includes(year) ? year : "";
  const matches = upcoming.filter(e =>
    (!activeYear || String(new Date(e.peak).getFullYear()) === activeYear) &&
    (filter === "all" || (filter === "saved" ? saved.includes(e.id) : filter === e.type)));
  const shown = compact ? matches.slice(0, 4) : matches;
  const count = upcoming.filter(e => saved.includes(e.id)).length;

  return (
    <section className={compact ? "sky wrap sky-preview" : "sky wrap sky-full"} id="upcoming">
      {compact ? <div className="section-head">
        <h2>Upcoming events</h2>
        <Link to={{ pathname: "/events", search: preview.toString() }}>Full calendar <LuArrowRight /></Link>
      </div> : <>
        <p className="kicker">Observing calendar</p>
        <h1 className="page-title">Sky <em>events</em></h1>
        <p>Find meteor showers, eclipses and planetary events in your time zone. Eclipse times mark the global peak. Check the map in each event for local visibility.</p>
      </>}
      {failed ? <FeedNotice>Couldn’t calculate the calendar.</FeedNotice> : !events ?
        <div role="status" className="sky-empty">Loading sky events…</div> : <>
        <div className="sky-tools">
          <div className="sky-filters" role="group" aria-label="Event type">
            {Object.entries({ all: "All events", ...labels, saved: "Saved (" + count + ")" }).map(([key, label]) => (
              <button key={key} aria-pressed={filter === key} onClick={() => changeFilter("type", key)}>
                {key === "saved" && <LuBookmark />} {label}
              </button>
            ))}
          </div>
          <select aria-label="Year" value={activeYear} onChange={e => changeFilter("year", e.target.value)}>
            <option value="">All years</option>
            {years.map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
        <div className="sky-info">
          <span aria-live="polite">{compact && matches.length > shown.length ? "Next " + shown.length + " of " : ""}{matches.length} event{matches.length === 1 ? "" : "s"}</span>
          <span>{Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ")}</span>
        </div>
        {!shown.length && <p className="sky-empty">{filter === "saved" && !count
          ? "Bookmark an event to find it here on this device."
          : "No upcoming events match these filters."}</p>}
        {shown.map(event => {
          const marked = saved.includes(event.id);
          return (
            <div className="sky-row" key={event.id}>
              <button className="sky-detail" onClick={() => setSelected(event)}>
                <time dateTime={event.peak}>
                  <strong>{localDate(event.peak, { day: "2-digit" })}</strong>
                  <span>{localDate(event.peak, { month: "short", year: "numeric" })}</span>
                </time>
                <span className="sky-name">
                  <span className="kicker">{labels[event.type]}</span>
                  <strong>{event.title}</strong>
                  <span>{event.approximate ? "Estimated peak" : event.type === "eclipse" ? "Global peak" : "Local time"} · {localDate(event.peak, {hour:"2-digit",minute:"2-digit"})}</span>
                </span>
                <span className="sky-countdown">{timeLeft(event.peak, now)}</span>
                <LuArrowUpRight />
              </button>
              <button className="sky-icon" onClick={() => toggle(event.id)} aria-pressed={marked}
                aria-label={(marked ? "Unsave " : "Save ") + event.title + ", " + localDate(event.peak)}>
                <LuBookmark fill={marked ? "currentColor" : "none"} />
              </button>
            </div>
          );
        })}
        {(temporary || count > 0) && <p className="sky-note" role="status">{temporary ? "Storage unavailable. Saved only until you leave this page." : "Bookmarks are saved in this browser."}</p>}
      </>}
      {!compact && <p className="sky-note">Calculated with <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noreferrer">Astronomy Engine</a>. Meteor peaks are estimates based on the <a href="https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25" target="_blank" rel="noreferrer">IMO shower catalogue</a>. Before heading outside, <Link to="/tonight">check tonight’s cloud cover and moonlight</Link>.</p>}
      {selected && <EventDialog event={selected} now={now} dismiss={() => setSelected(null)}
        saved={saved.includes(selected.id)} toggle={() => toggle(selected.id)} />}
    </section>
  );
}
