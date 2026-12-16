import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "vite";
import { metadata, origin, pages, privatePages, records } from "./src/seo.mjs";

const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export const renderHead = path => metadata(path).map(([tag, attrs, body]) => {
  const attributes = Object.entries(attrs).map(([key, value]) => ' ' + key + '="' + escape(value) + '"').join("");
  const open = "<" + tag + " data-seo" + attributes + ">";
  if (!body) return open;
  return open + (tag === "script" ? body.replaceAll("<", "\\u003c") : escape(body)) + "</" + tag + ">";
}).join("\n    ");

export const sitemap = () => [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Object.keys(pages).map(path => "  <url><loc>" + origin + path + "</loc></url>"),
  "</urlset>", "",
].join("\n");

async function prerender(root, dir) {
  const template = await readFile(resolve(dir, "index.html"), "utf8");
  if (!template.includes("<!-- page-head -->")) throw Error("Missing page head marker");
  const server = await createServer({
    root, configFile: false, appType: "custom",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { render } = await server.ssrLoadModule("/src/prerender.jsx");
    const routes = [...Object.keys(pages), ...Object.keys(privatePages), "/404",
      ...Object.keys(records).map(section => "/" + section + "/:id")];
    for (const path of routes) {
      const name = path === "/" ? "index" : path.slice(1).replace("/:id", "-detail");
      let html = template.replace("<!-- page-head -->", () => renderHead(path));
      if (pages[path]) {
        const body = render(path);
        if (!body.includes("<h1")) throw Error("Missing page heading on " + path);
        html = html.replace('<div id="root"></div>', () => '<div id="root" data-page="' + path + '">' + body + '</div>');
      }
      await writeFile(resolve(dir, name + ".html"), html);
    }
    await writeFile(resolve(dir, "sitemap.xml"), sitemap());
  } finally {
    await server.close();
  }
}

export function seoPlugin() {
  let config;
  return {
    name: "cosmovoid-pages",
    configResolved(value) { config = value; },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html;
      const path = new URL(ctx.originalUrl || ctx.path, origin).pathname;
      return html.replace("<!-- page-head -->", () => renderHead(path));
    },
    configureServer(server) {
      server.middlewares.use("/sitemap.xml", (_, res) => {
        res.setHeader("Content-Type", "application/xml");
        res.end(sitemap());
      });
    },
    configurePreviewServer(server) {
      // Mirror the production clean URLs and dynamic routes in vite preview.
      server.middlewares.use((req, res, next) => {
        const path = new URL(req.url, origin).pathname.replace(/\/+$/, "") || "/";
        if (path.includes(".") || path.startsWith("/api/")) return next();
        const detail = path.match(/^\/(crew|launches|rockets)\/[^/]+$/);
        if (path === "/apod") return res.writeHead(308, { Location: "/gallery" }).end();
        if (pages[path] || privatePages[path]) req.url = (path === "/" ? "/index" : path) + ".html";
        else if (detail) req.url = "/" + detail[1] + "-detail.html";
        else if (/^\/journal\/[^/]+(\/edit)?$/.test(path)) req.url = "/journal.html";
        else {
          // The static file middleware would override the response status with 200.
          readFile(resolve(config.root, config.build.outDir, "404.html")).then(html => {
            res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(html);
          }, next);
          return;
        }
        next();
      });
    },
    async closeBundle() {
      if (config.command === "build") await prerender(config.root, resolve(config.root, config.build.outDir));
    },
  };
}
