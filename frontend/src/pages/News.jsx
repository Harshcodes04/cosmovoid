import { useEffect, useMemo, useState } from "react";
import { getNews } from "../api/space";

const formatDate = (value) =>
  value && Number.isFinite(Date.parse(value))
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "Date pending";

const trimText = (value, limit) => {
  if (!value) return "";
  return value.length > limit ? `${value.slice(0, limit).trimEnd()}...` : value;
};

const blockedSourceHosts = new Set(["nasaspaceflight.com"]);

const getArticleHost = (article) => {
  try {
    return new URL(article?.url || "").hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

const isBlockedSource = (article) =>
  blockedSourceHosts.has(getArticleHost(article)) ||
  article?.news_site?.toLowerCase() === "nasaspaceflight";

const canOpenSource = (article) =>
  Boolean(article?.url) && !isBlockedSource(article);

const ArticleLink = ({ article, children, className = "" }) =>
  canOpenSource(article) ? (
    <a
      href={article.url}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );

const SourceAction = ({ article }) =>
  canOpenSource(article) ? (
    <span className="mt-5 text-sm font-medium text-zinc-300 transition-colors group-hover:text-white">
      Read article ↗
    </span>
  ) : (
    <span className="mt-5 inline-flex w-fit rounded-full border border-amber-300/20 bg-amber-300/8 px-3 py-1.5 text-xs font-medium text-amber-100">
      Source blocked
    </span>
  );

const ImageBlank = ({ className = "" }) => (
  <div
    aria-hidden="true"
    className={`overflow-hidden bg-[linear-gradient(135deg,rgba(8,12,24,0.98)_0%,rgba(24,28,48,0.95)_52%,rgba(6,8,18,0.98)_100%)] ${className}`}
  >
    <div className="absolute inset-0 animate-pulse bg-[linear-gradient(110deg,transparent_0%,rgba(255,255,255,0.06)_45%,transparent_70%)]" />
  </div>
);

const ArticleImage = ({ article, className = "", loading = "lazy" }) => {
  const src = article?.image_url;
  const [loadedSrc, setLoadedSrc] = useState("");
  const [failedSrc, setFailedSrc] = useState("");
  const isLoaded = Boolean(src && loadedSrc === src);
  const hasFailed = Boolean(src && failedSrc === src);

  return (
    <div className={`relative overflow-hidden bg-zinc-950 ${className}`}>
      {src && !hasFailed && !isLoaded && <ImageBlank className="absolute inset-0" />}
      {(!src || hasFailed) && <div aria-hidden="true" className="absolute inset-0 bg-[url(/space/nebula.webp)] bg-cover bg-center opacity-50" />}
      {src && !hasFailed && (
        <img
          src={src}
          alt={article?.title || ""}
          loading={loading}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`h-full w-full object-cover object-center transition-all duration-500 group-hover:scale-105 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
};

const SkeletonCard = ({ large = false }) => (
  <div
    className={`overflow-hidden rounded-3xl border border-white/10 bg-white/5 ${
      large ? "lg:col-span-2" : ""
    }`}
  >
    <div className={`${large ? "h-80" : "h-48"} animate-pulse bg-white/8`} />
    <div className="space-y-3 p-5">
      <div className="h-3 w-28 animate-pulse rounded-full bg-white/8" />
      <div className="h-5 w-4/5 animate-pulse rounded-full bg-white/8" />
      <div className="h-4 w-full animate-pulse rounded-full bg-white/8" />
      <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/8" />
    </div>
  </div>
);

const News = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [activeSource, setActiveSource] = useState("All");

  const loadNews = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getNews();
      const items = Array.isArray(response.data) ? response.data : response.data?.results;
      if (!Array.isArray(items)) throw new Error("Invalid news response");
      setArticles(items);
      setActiveSource(previous => items.some(item => item.news_site === previous) ? previous : "All");
    } catch {
      setError("The news feed could not be reached right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const sources = useMemo(() => {
    const uniqueSources = new Set(
      articles.map((article) => article.news_site).filter(Boolean),
    );
    return ["All", ...Array.from(uniqueSources).sort()];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return articles.filter((article) => {
      const sourceMatches =
        activeSource === "All" || article.news_site === activeSource;
      const queryMatches =
        !normalizedQuery ||
        [article.title, article.summary, article.news_site]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedQuery));

      return sourceMatches && queryMatches;
    });
  }, [activeSource, articles, query]);

  const leadStory = filteredArticles[0];

  return (
    <main className="relative min-h-screen overflow-hidden px-5 pb-16 pt-8 md:px-10 lg:px-14 xl:px-20">

      <section className="relative mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div className="space-y-5">
            <div className="max-w-3xl space-y-4">
              <h1 className="page-title">Space <em>news</em></h1>
              <p className="max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">Discoveries, spaceflight and mission updates from across the industry.</p>
            </div>
          </div>

          <div className="news-search">
            <label
              className="sr-only"
              htmlFor="news-search"
            >
              Search stories
            </label>
            <input
              id="news-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search stories…"
              className="mt-3 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-zinc-600 focus:border-white/50"
            />
            <div className="mt-4 flex items-center justify-between gap-3 text-xs text-zinc-500">
              <span>{loading ? "Loading stories…" : error && !articles.length ? "Feed unavailable" : filteredArticles.length + " stories showing"}</span>
              <button
                type="button"
                disabled={loading}
                onClick={loadNews}
                className="rounded-full border border-white/10 px-3 py-1.5 text-zinc-300 transition-colors hover:bg-white/8 hover:text-white"
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        {articles.length > 0 && <div className="filter-line mt-8">
          {sources.map((source) => (
            <button
              type="button"
              key={source}
              aria-pressed={activeSource === source}
              onClick={() => setActiveSource(source)}
              className="shrink-0"
            >
              {source}
            </button>
          ))}
        </div>}

        {!loading && error && (
          <div className="mt-6 rounded-3xl border border-amber-300/20 bg-amber-300/8 p-5 text-sm text-amber-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p>{error}</p>
              <button
                type="button"
                onClick={loadNews}
                className="rounded-full bg-amber-100 px-4 py-2 font-semibold text-zinc-950 transition-opacity hover:opacity-90"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        <div className="stories">
          {loading ? (
            <>
              <SkeletonCard large />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : leadStory ? (
            <>
              {filteredArticles.map((article, i) => (
                <article key={article.id} className="group">
                  <ArticleLink article={article} className="report">
                    <ArticleImage article={article} className="report-image" loading={i===0 ? "eager" : "lazy"} />
                    <div>
                      <p className="report-credit">{article.news_site || "Space News"} · {formatDate(article.published_at)}</p>
                      <h2>{article.title}</h2>
                      {article.summary && <p className="report-summary">{trimText(article.summary,i===0 ? 220 : 140)}</p>}
                      <SourceAction article={article} />
                    </div>
                  </ArticleLink>
                </article>
              ))}
            </>
          ) : error ? null : (
            <div className="rounded-3xl border border-dashed border-white/12 bg-white/5 p-8 text-center text-sm text-zinc-400 lg:col-span-3">
              {articles.length ? <>No stories match these filters.{" "}<button className="text-white underline" onClick={() => { setActiveSource("All"); setQuery(""); }}>Clear filters</button></> : "No stories available yet."}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default News;
