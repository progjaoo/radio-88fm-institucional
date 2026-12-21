import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router";
import { AppContent } from "./App";
import { getRouteSeoConfig, notFoundSeoConfig } from "./services/seo/seoConfig";
import { normalizePathname } from "./services/seo/url";
import type { FeedPostDocument } from "./services/feed/feed.types";
import type { InitialSweepstakes } from './services/sweepstakes/bootstrap';
export { SWEEPSTAKES_BOOTSTRAP_ID, serializeSweepstakesBootstrap } from './services/sweepstakes/bootstrap';

export interface RenderResult {
  appHtml: string;
  headHtml: string;
  statusCode: 200 | 404;
}

type HelmetContext = {
  helmet?: {
    title: { toString(): string };
    priority: { toString(): string };
    meta: { toString(): string };
    link: { toString(): string };
    script: { toString(): string };
  };
};

export function render(url: string, initialFeedPosts: Record<string, FeedPostDocument> = {}, initialSweepstakes: InitialSweepstakes = {}): RenderResult {
  const pathname = normalizePathname(url);
  const route = getRouteSeoConfig(pathname);
  const helmetContext: HelmetContext = {};
  const previousCanUseDom = HelmetProvider.canUseDOM;
  HelmetProvider.canUseDOM = false;
  let appHtml: string;
  try { appHtml = renderToString(
    <StaticRouter location={pathname}>
      <AppContent helmetContext={helmetContext as Record<string, unknown>} initialFeedPosts={initialFeedPosts} initialSweepstakes={initialSweepstakes} />
    </StaticRouter>,
  ); } finally { HelmetProvider.canUseDOM = previousCanUseDom; }
  const helmet = helmetContext.helmet;
  const headHtml = helmet
    ? [helmet.title, helmet.priority, helmet.meta, helmet.link, helmet.script]
        .map((entry) => entry.toString())
        .filter(Boolean)
        .join("\n")
    : "";

  return {
    appHtml,
    headHtml,
    statusCode: initialSweepstakes.catalog || Object.keys(initialSweepstakes.pages ?? {}).length ? 200 : route === notFoundSeoConfig ? 404 : 200,
  };
}
