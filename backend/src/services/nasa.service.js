const axios = require("axios");
const mongoose = require("mongoose");
const ApiCache = require("../models/apiCache");
const { getOrRefresh } = require("../utils/staleCache");

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const unwrapCdata = (val = "") =>
  val.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1").trim();

const decodeEntities = (str = "") =>
  str
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");

const extractTag = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? unwrapCdata(m[1]) : "";
};

const stripHtml = (str) =>
  str
    ? decodeEntities(
        String(str)
          .replace(/<(?:br|\/p|\/div|\/li)[^>]*>/gi, " ")
          .replace(/<[^>]+>/g, ""),
      )
        .replace(/\s+/g, " ")
        .replace(/\(\s+/g, "(")
        .replace(/\s+\)/g, ")")
        .trim()
    : "";

const sanitizeApod = (apod) => {
  if (!apod || typeof apod !== "object") return apod;
  const copyright = apod.copyright ? stripHtml(apod.copyright) : "";
  return {
    ...apod,
    ...(apod.title ? { title: stripHtml(apod.title) } : {}),
    ...(apod.explanation ? { explanation: stripHtml(apod.explanation) } : {}),
    ...(copyright ? { copyright } : {}),
  };
};

const fetchApodFromRss = async () => {
  const { data: xml } = await axios.get("https://science.nasa.gov/feed/apod-basic/", {
    timeout: 8000,
    responseType: "text",
  });

  const itemMatch = xml.match(/<item>([\s\S]*?)<\/item>/i);
  if (!itemMatch) throw new Error("APOD RSS feed contained no items");
  const item = itemMatch[1];

  const title = stripHtml(extractTag(item, "title")) || "Astronomy Picture of the Day";
  const pubDate = extractTag(item, "pubDate");
  const date = pubDate && !isNaN(new Date(pubDate))
    ? new Date(pubDate).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const hdurl = decodeEntities(extractTag(item, "apod:hdurl"));
  const copyright = stripHtml(
    extractTag(item, "apod:copyright") || extractTag(item, "apod:credit"),
  );
  const rawExplanation = extractTag(item, "apod:explanation") || extractTag(item, "description");
  const explanation = stripHtml(rawExplanation)
    .replace(/^\s*Explanation:\s*/i, "")
    .replace(/\s*Tomorrow's picture:[\s\S]*$/i, "")
    .trim();

  const contentHtml = extractTag(item, "content:encoded");
  const imgMatch = contentHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
  const iframeMatch = contentHtml.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  const videoMatch = contentHtml.match(/<video[^>]*>[\s\S]*?<source[^>]+src=["']([^"']+)["']/i);

  const imgUrl = hdurl || (imgMatch ? decodeEntities(imgMatch[1]) : "");
  const videoUrl = iframeMatch?.[1] || videoMatch?.[1] || "";

  if (!imgUrl && videoUrl) {
    return {
      date,
      title,
      explanation,
      url: decodeEntities(videoUrl),
      media_type: "video",
      ...(copyright ? { copyright } : {}),
      service_version: "v1-rss-fallback",
    };
  }

  if (!imgUrl) throw new Error("APOD RSS item had no media URL");

  return {
    date,
    title,
    explanation,
    url: imgUrl,
    hdurl: hdurl || imgUrl,
    media_type: "image",
    ...(copyright ? { copyright } : {}),
    service_version: "v1-rss-fallback",
  };
};

const readLatestCachedApod = async () => {
  if (mongoose.connection.readyState !== 1) return null;
  const doc = await ApiCache.findOne({
    key: /^nasa-apod:/,
    "data.url": { $exists: true },
  })
    .sort({ lastFetchedAt: -1 })
    .lean();
  return doc?.data || null;
};

exports.getApod = async () => {
  const date = new Date().toISOString().slice(0, 10);

  const data = await getOrRefresh({
    key: `nasa-apod:${date}`,
    source: "nasa",
    ttlMs: DAY,
    staleMs: 30 * DAY,
    fetcher: async () => {
      try {
        const response = await axios.get("https://api.nasa.gov/planetary/apod", {
          params: { api_key: process.env.NASA_API_KEY || "DEMO_KEY" },
          timeout: 6000,
        });
        return sanitizeApod(response.data);
      } catch (apiErr) {
        try {
          return await fetchApodFromRss();
        } catch (rssErr) {
          const cached = await readLatestCachedApod().catch(() => null);
          if (cached) return sanitizeApod(cached);
          throw new Error(
            `APOD unavailable (API: ${apiErr.response?.status || apiErr.message}; RSS: ${rssErr.message})`,
          );
        }
      }
    },
  });

  return sanitizeApod(data);
};

exports.getAsteroids = () => {
  const date = new Date().toISOString().slice(0, 10);

  return getOrRefresh({
    key: `nasa-asteroids:${date}`,
    source: "nasa",
    ttlMs: 6 * HOUR,
    staleMs: 7 * DAY,
    fetcher: async () => {
      const response = await axios.get("https://api.nasa.gov/neo/rest/v1/feed", {
        params: {
          start_date: date,
          end_date: date,
          api_key: process.env.NASA_API_KEY || "DEMO_KEY",
        },
      });
      return response.data;
    },
  });
};

exports.searchNasaMedia = (query, mediaType = "image", page = 1) =>
  getOrRefresh({
    key: `nasa-media:${query}:${mediaType}:page${page}`,
    source: "nasa-images",
    ttlMs: DAY,
    staleMs: 30 * DAY,
    fetcher: async () => {
      const response = await axios.get("https://images-api.nasa.gov/search", {
        params: { q: query, media_type: mediaType, page },
      });
      return response.data;
    },
  });

exports.getEarthEvents = () =>
  getOrRefresh({
    key: "nasa-eonet-events",
    source: "nasa",
    ttlMs: HOUR,
    staleMs: 7 * DAY,
    fetcher: async () => {
      const response = await axios.get("https://eonet.gsfc.nasa.gov/api/v3/events", {
        params: {
          status: "open",
          limit: 20,
          api_key: process.env.NASA_API_KEY || "DEMO_KEY",
        },
      });
      return response.data;
    },
  });
