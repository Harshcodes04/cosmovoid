import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { Link } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";
import { getApod, getNews, getGlobalUpcomingLaunches, getAsteroids, getJournalEntries } from "../api/space";

export default function Observations() {
  const { user } = useAuth();
  const [feeds, setFeeds] = useState({});
  const [failedImage, setFailedImage] = useState(null);

  useEffect(() => {
    let active = true;
    function load(key, request) {
      request.then(({ data }) => {
        if (active) setFeeds(prev => ({ ...prev, [key]: data }));
      }).catch(() => {
        // Each unavailable feed keeps its permanent directory link.
      });
    }
    load("picture", getApod());
    load("news", getNews());
    load("missions", getGlobalUpcomingLaunches(5));
    load("objects", getAsteroids());
    if (user) load("journal", getJournalEntries());
    return () => { active = false; };
  }, [user]);

  const mission = feeds.missions?.results?.[0];
  const asteroids = Object.values(feeds.objects?.near_earth_objects || {})[0];
  const news = (feeds.news?.results || feeds.news)?.[0];
  const entry = user && feeds.journal?.entries?.[0];
  const picture = feeds.picture;
  const hasImage = picture?.media_type === "image" && picture.url !== failedImage && picture.url;
  const rows = [
    ["Next launch", mission?.name || "Launch schedule", mission?.id ? "/launches/" + mission.id : "/launches"],
    ["Space news", news?.title || "Recent headlines", "/news"],
    ["Near Earth", asteroids ? `${asteroids.length} asteroids in today’s feed` : "Asteroid tracker", "/asteroids"],
    ["Journal", entry?.title || "Record an observation", entry ? "/journal/" + entry._id : "/journal/new"],
  ];

  return (
    <section className="observations wrap">
      <div className="section-head">
        <h2>From the observatory</h2>
        <Link to="/dashboard">Dashboard <LuArrowUpRight /></Link>
      </div>
      <div className="digest">
        <Link to="/gallery" className="daily-picture">
          <img loading="lazy" alt="" src={hasImage || "/space/nebula.webp"}
            onError={hasImage ? () => setFailedImage(picture.url) : undefined} />
          <span className="kicker">{hasImage ? "NASA · Picture of the day" : "Image gallery"}</span>
          <h3>{hasImage ? picture.title : "Deep space"}</h3>
        </Link>
        <div className="digest-list">
          {rows.map(([label, title, to]) => (
            <Link key={label} to={to}>
              <span className="kicker">{label}</span>
              <span>{title}</span>
              <LuArrowUpRight />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
