import { LuArrowUpRight } from "react-icons/lu";
import FeedNotice from "../components/FeedNotice";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getGlobalUpcomingLaunches,
  getGlobalPreviousLaunches,
} from "../api/space";

const STATUS_MAP = {
  1: {
    label: "Go",
    dot: "bg-emerald-400",
  },
  2: {
    label: "TBD",
    dot: "bg-zinc-500",
  },
  3: {
    label: "TBC",
    dot: "bg-amber-400",
  },
  4: {
    label: "Success",
    dot: "bg-emerald-400",
  },
  5: {
    label: "Failure",
    dot: "bg-red-400",
  },
  6: {
    label: "In Flight",
    dot: "bg-white",
  },
  7: {
    label: "Partial",
    dot: "bg-amber-400",
  },
  8: {
    label: "Hold",
    dot: "bg-amber-400",
  },
};
const AGENCIES = [
  "All",
  "NASA",
  "SpaceX",
  "ESA",
  "ISRO",
  "CNSA",
  "Roscosmos",
  "ULA",
  "Rocket Lab",
];
const getStatus = (id) => STATUS_MAP[id] || STATUS_MAP[2];

const fmtDate = (iso) => {
  if (!iso) return "TBD";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getLaunchImage = (launch) => {
  if (!launch?.image) return "";
  if (typeof launch.image === "string") return launch.image;
  return launch.image.image_url || launch.image.thumbnail_url || "";
};

const Skeleton = () => <div className="flight-row animate-pulse" aria-hidden="true">
  <div className="h-5 w-28 bg-white/10" />
  <div className="h-20 bg-white/5" />
  <div className="h-6 w-4/5 bg-white/10" />
</div>;

function Flight({ launch }) {
  const [failed, setFailed] = useState(false);
  const status = getStatus(launch.status?.id);
  const image = getLaunchImage(launch);
  const agency = launch.launch_service_provider;
  const rocket = launch.rocket?.configuration;
  const pad = [launch.pad?.name, launch.pad?.location?.name].filter(Boolean).join(", ");
  return (
    <Link to={`/launches/${launch.id}`} className="flight-row">
      <time dateTime={launch.net || undefined}>{fmtDate(launch.net)}</time>
      <img alt="" loading="lazy" src={image && !failed ? image : "/space/launch.webp"}
        onError={() => setFailed(true)} />
      <div>
        <p>{[agency?.name || agency?.abbrev, rocket?.full_name || rocket?.name, launch.mission?.orbit?.name].filter(value => value && value !== "Unknown").join(" · ")}</p>
        <h2>{launch.name}</h2>
        {pad && <p>{pad}</p>}
      </div>
      <div className="flight-status">
        <span className={status.dot} />{launch.status?.name || status.label}
        {launch.webcast_live && <strong>Live</strong>}
      </div>
      <LuArrowUpRight aria-hidden="true" />
    </Link>
  );
}

export default function Launches() {
  const [tab, setTab] = useState("upcoming");
  const [agency, setAgency] = useState("All");
  const [data, setData] = useState({
    upcoming: [],
    previous: [],
    loading: true,
    error: null,
  });
  const [visibleCount, setVisibleCount] = useState(9);

  useEffect(() => {
    let live = true;
    (async () => {
      const [upR, prevR] = await Promise.allSettled([
        getGlobalUpcomingLaunches(40),
        getGlobalPreviousLaunches(40),
      ]);
      if (!live) return;
      setData({
        upcoming:
          upR.status === "fulfilled" ? upR.value.data?.results || [] : [],
        previous:
          prevR.status === "fulfilled" ? prevR.value.data?.results || [] : [],
        loading: false,
        error:
          upR.status === "rejected" && prevR.status === "rejected"
            ? "The launch schedule is temporarily unavailable."
            : null,
      });
    })();
    return () => {
      live = false;
    };
  }, []);

  const pool = tab === "upcoming" ? data.upcoming : data.previous;
  const launchesByAgency = { All: pool };
  for (const name of AGENCIES.slice(1)) {
    const key = name.toLowerCase();
    launchesByAgency[name] = pool.filter(({ launch_service_provider: provider }) =>
      provider?.abbrev?.toLowerCase() === key || provider?.name?.toLowerCase().includes(key)
    );
  }
  const filtered = launchesByAgency[agency];

  return (
    <>
      <main className="relative min-h-screen overflow-hidden">

        <div className="relative mx-auto max-w-7xl px-6 py-12 md:px-10 lg:px-16 xl:px-20">
          {/* header */}
          <div className="mb-10">
            <h1 className="page-title">Launch <em>schedule</em></h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-zinc-500">Launch windows can change. All times are shown in your local time zone.</p>
          </div>

          <div className="flight-filters">
            <div className="filter-line">
              {["upcoming","previous"].map(t => (
                <button key={t} aria-pressed={tab === t} className="capitalize"
                  onClick={() => { setTab(t); setVisibleCount(9); }}>
                  {t}
                </button>
              ))}
            </div>
            <select aria-label="Filter launches by agency" value={agency}
              onChange={e => { setAgency(e.target.value); setVisibleCount(9); }}>
              {AGENCIES.map(a => <option key={a} value={a}>
                {a === "All" ? "All agencies" : a}{!data.loading && ` (${launchesByAgency[a].length})`}
              </option>)}
            </select>
          </div>

          {data.loading ? (
            <div className="flight-list">
              {[...Array(9)].map((_, i) => (
                <Skeleton key={i} />
              ))}
            </div>
          ) : data.error ? (
            <FeedNotice>{data.error}</FeedNotice>
          ) : filtered.length === 0 ? (
            <div className="rounded-3xl border border-white/6 bg-white/3 p-12 text-center">
              <p className="text-sm text-zinc-500">
                No {tab} launches found for{" "}
                <span className="text-white">{agency}</span>
              </p>
            </div>
          ) : (
            <>
              <div className="flight-list">
                {filtered.slice(0, visibleCount).map((l) => (
                  <Flight key={l.id} launch={l} />
                ))}
              </div>
              {visibleCount < filtered.length && (
                <div className="mt-10 flex justify-center">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + 9)}
                    className="rounded-full border border-white/10 bg-white/5 px-8 py-2.5 text-xs font-medium uppercase tracking-widest text-zinc-300 transition-all hover:bg-white/10 hover:text-white hover:border-white/20"
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          )}

          {/* attribution */}
          <p className="mt-10 text-center text-[11px] text-zinc-500">
            Data from{" "}
            <a
              href="https://thespacedevs.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-600 transition-colors"
            >
              The Space Devs — Launch Library 2
            </a>
          </p>
        </div>
      </main>
    </>
  );
}
