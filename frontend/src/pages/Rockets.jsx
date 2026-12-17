import { LuArrowUpRight, LuPlus } from "react-icons/lu";
import FeedNotice from "../components/FeedNotice";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRockets } from "../api/space";

const metrics = {
  height: { label: "Height", unit: "m", read: r => r.height?.meters },
  mass: { label: "Launch mass", unit: "t", read: r => r.mass?.kg == null ? null : r.mass.kg / 1000 },
  payload: { label: "Payload to low Earth orbit", unit: "kg", read: r => r.payload_weights?.find(p => p.id === "leo")?.kg },
};
const format = (value, unit) => value == null ? "—" : value.toLocaleString("en-US") + (unit === "%" ? "%" : " " + unit);

function Vehicle({ rocket, metric, maximum }) {
  const [failed, setFailed] = useState(false);
  const image = rocket.flickr_images?.[0];
  const value = metric.read(rocket);
  const width = maximum && value != null ? (value / maximum) * 100 : 0;
  return (
    <details className="vehicle">
      <summary>
        <span className="vehicle-name">
          <strong>{rocket.name}</strong>
          <small>{rocket.company} · {rocket.active ? "Active" : "Retired"}</small>
        </span>
        <span className="measure" aria-hidden="true"><span style={{ width: width + "%" }} /></span>
        <span className="reading">{format(value, metric.unit)}</span>
        <LuPlus aria-hidden="true" />
      </summary>
      <div className="vehicle-spec">
        {image && !failed && (
          <figure>
            <img src={image} alt={rocket.name} loading="lazy" onError={() => setFailed(true)} />
            {rocket.image_credit && <figcaption>{rocket.image_credit} {rocket.image_license}</figcaption>}
          </figure>
        )}
        <div>
          {rocket.description && <p>{rocket.description}</p>}
          <dl>
            {Object.entries(metrics).map(([key, item]) => (
              <div key={key}><dt>{item.label}</dt><dd>{format(item.read(rocket), item.unit)}</dd></div>
            ))}
            <div><dt>First flight</dt><dd>{rocket.first_flight || "—"}</dd></div>
            <div><dt>Stages</dt><dd>{rocket.stages ?? "—"}</dd></div>
            <div><dt>Success rate</dt><dd>{format(rocket.success_rate_pct, "%")}</dd></div>
          </dl>
          <Link to={"/rockets/" + rocket.id}>View {rocket.name} specs <LuArrowUpRight /></Link>
        </div>
      </div>
    </details>
  );
}

const Rockets = () => {
  const [rockets, setRockets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("height");
  const metric = metrics[sort];

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getRockets();
      setRockets(res.data || []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Failed to load rocket data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = rockets.filter((r) => {
    if (filter === "active") return r.active === true;
    if (filter === "inactive") return r.active === false;
    return true;
  });

  // Keep the scale stable across status filters. Missing values sort last.
  const maximum = Math.max(0, ...rockets.map(r => metric.read(r) ?? 0));
  filtered.sort((a, b) => (metric.read(b) ?? -1) - (metric.read(a) ?? -1));

  const filters = [
    { key: "all", label: "All Rockets" },
    { key: "active", label: "Active" },
    { key: "inactive", label: "Retired" },
  ];

  return (
    <main className="wrap catalogue">
      <header>
        <div>
          <h1 className="page-title">Rocket catalogue</h1>
          <p>Compare launch vehicles. Open a row for flight history and specifications.</p>
        </div>
        <label>Compare by
          <select value={sort} onChange={event => setSort(event.target.value)}>
            {Object.entries(metrics).map(([key, item]) => (
              <option key={key} value={key}>{item.label}</option>
            ))}
          </select>
        </label>
      </header>

      <div className="filter-line">
        {filters.map(f => (
          <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
        {!loading && !error && <span role="status">{filtered.length} of {rockets.length} vehicles</span>}
      </div>
      {error ? <FeedNotice retry={load}>{error}</FeedNotice>
        : loading ? <p role="status" className="py-12">Loading launch vehicles…</p>
        : filtered.length ? filtered.map(rocket => (
          <Vehicle key={rocket.id} rocket={rocket} metric={metric} maximum={maximum} />
        )) : <p className="py-12">No rockets match this filter.</p>}
      {rockets[0]?.source && (
        <a className="catalogue-source" href="https://thespacedevs.com/llapi" target="_blank" rel="noreferrer">
          Data from The Space Devs · {rockets[0].source}
        </a>
      )}
    </main>
  );
};

export default Rockets;
