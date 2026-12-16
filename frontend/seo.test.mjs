import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { metadata, origin, pages, privatePages, records } from "./src/seo.mjs";
import { renderHead, sitemap } from "./seo-plugin.mjs";

test("all public routes are discoverable with distinct metadata and canonical URLs", () => {
  const routes = readFileSync(new URL("./src/routes/AppRouter.jsx", import.meta.url), "utf8");
  const tools = readFileSync(new URL("./src/lab/tools.js", import.meta.url), "utf8");
  const paths = [...routes.matchAll(/path="(\/[^":]*)"/g), ...tools.matchAll(/path: "(\/[^"]+)"/g)]
    .map(match => match[1]).filter(path => !privatePages[path] && !path.startsWith("/journal/"));
  assert.deepEqual(paths.sort(), Object.keys(pages).sort());
  const urls = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls.sort(), paths.map(path => origin + path));
  for (const column of [0, 1]) assert.equal(new Set(Object.values(pages).map(p => p[column])).size, paths.length);
  for (const path of paths) {
    const html = renderHead(path);
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'));
    assert.ok(html.includes('property="og:url" content="' + origin + path + '"'));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    const graph = JSON.parse(html.match(/<script[^>]*>(.*)<\/script>/)[1])["@graph"];
    assert.equal(graph[1].url, origin + path);
    assert.equal(graph[2]["@type"], path === "/" ? "WebApplication" : "BreadcrumbList");
    assert.doesNotMatch(html, /noindex/);
  }
});

test("private and unknown URLs have no canonical, personal data or structured data", () => {
  for (const path of [...Object.keys(privatePages), "/journal/secret/edit", "/not-real", "/404"]) {
    const html = renderHead(path);
    assert.match(html, /noindex/);
    assert.doesNotMatch(html, /canonical|secret|ld\+json/);
  }
});

test("detail pages get their own URLs and failed records aren't indexed", () => {
  for (const section of Object.keys(records)) {
    assert.doesNotMatch(renderHead("/" + section + "/:id"), /canonical|:id/);
    const path = "/" + section + "/42";
    const tags = metadata(path, { name: "Record title" });
    assert.equal(tags[0][2], "Record title | Cosmovoid");
    assert.ok(tags.some(([, attrs]) => attrs.href === origin + path));
    assert.ok(metadata(path, { failed: true }).some(([, attrs]) => attrs.content === "noindex,follow"));
  }
});
