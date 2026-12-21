import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { routeSeoConfigs } from "../src/services/seo/seoConfig";
import { FEED_BOOTSTRAP_ID, serializeFeedBootstrap } from "../src/services/feed/feed-bootstrap";
import type { FeedPostDocument } from "../src/services/feed/feed.types";

type Render = (url: string, feedPosts?: Record<string, FeedPostDocument>) => {
  appHtml: string;
  headHtml: string;
  statusCode: 200 | 404;
};

const distDir = path.resolve("dist");
const templatePath = path.join(distDir, "index.html");
const serverEntry = path.join(distDir, "server/entry-server.js");
const cleanTemplatePath = path.join(distDir, "ssr-template.html");
const template = fs.readFileSync(fs.existsSync(cleanTemplatePath) ? cleanTemplatePath : templatePath, "utf8");
if (!template.includes('<div id="root"></div>')) throw new Error("O pre-render exige o template limpo do build client.");
// Public sweepstake pages are rendered against the live publication, not a stale SPA shell.
fs.writeFileSync(path.join(distDir, "ssr-template.html"), template, "utf8");
fs.copyFileSync(path.join(distDir, "sitemap.xml"), path.join(distDir, "sitemap-site.xml"));
const { render } = (await import(pathToFileURL(serverEntry).href)) as { render: Render };
// Private/dynamic listener routes start client-side, without hydrating the home page.
const listenerShell = template.replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/,
  '<!--seo-head-start--><title>Ouvinte | Rádio 88 FM</title><meta name="robots" content="noindex,nofollow,noarchive" /><meta name="referrer" content="no-referrer" /><!--seo-head-end-->');
fs.writeFileSync(path.join(distDir, "listener-shell.html"), listenerShell, "utf8");

function createHtml(url: string) {
  const route = routeSeoConfigs.find((item) => item.path === url);
  const slug = route?.schemaType === "Article" ? url.slice("/feed/".length) : undefined;
  const postPath = slug ? path.join(distDir, "feed/posts", `${slug}.json`) : "";
  const feedPosts = slug && fs.existsSync(postPath)
    ? { [slug]: JSON.parse(fs.readFileSync(postPath, "utf8")) as FeedPostDocument }
    : {};
  const result = render(url, feedPosts);
  const bootstrap = Object.keys(feedPosts).length
    ? `<script id="${FEED_BOOTSTRAP_ID}" type="application/json">${serializeFeedBootstrap(feedPosts)}</script>`
    : "";
  return template
    .replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, `<!--seo-head-start-->\n${result.headHtml}\n    <!--seo-head-end-->`)
    .replace('<div id="root"></div>', `<div id="root">${result.appHtml}</div>${bootstrap}`);
}

for (const route of routeSeoConfigs) {
  const outputPath =
    route.path === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, route.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, createHtml(route.path), "utf8");
}

fs.writeFileSync(path.join(distDir, "404.html"), createHtml("/404"), "utf8");
console.info(`Pré-render concluído para ${routeSeoConfigs.length} rotas e 404.`);
