import type { BeforeSendEvent } from "@vercel/analytics/react";
import { canUseAnalyticsWithCurrentConsent } from "./consent";
import { isPrivateListenerRoute } from "./private-routes";

export function filterVercelAnalytics(event: BeforeSendEvent) {
  if (isPrivateListenerRoute(new URL(event.url, 'https://www.radio88fm.com').pathname)) return null;
  return canUseAnalyticsWithCurrentConsent() ? event : null;
}
