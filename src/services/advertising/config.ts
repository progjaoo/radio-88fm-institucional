import type { HeaderAdvertisement } from "./types";
export type { HeaderAdvertisement } from "./types";

// Empty fallback; published advertisements are delivered by the API.
export const headerAdvertisements: readonly HeaderAdvertisement[] = [];
export const showDevelopmentAdvertisementPlaceholder = () => import.meta.env.DEV || import.meta.env.VITE_HEADER_AD_PREVIEW === 'true';

export function isLocalHeaderAdvertisementUrl(value: string, siteHostname: string): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(siteHostname) &&
    /^http:\/\/127\.0\.0\.1:3012\/api\/public\/header-advertisement-media\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/(desktop|mobile)$/i.test(value);
}

export function safeAdvertisementUrl(value: string): boolean {
  if (typeof window !== "undefined" && isLocalHeaderAdvertisementUrl(value, window.location.hostname)) return true;
  if (/[\s\\]/.test(value) || Array.from(value).some(character => character.charCodeAt(0) < 32)) return false;
  try {
    const url = new URL(value, 'https://radio88.invalid');
    return !url.username && !url.password && (url.protocol === 'https:') && (/^\/(?!\/)/.test(value) || /^https:\/\//i.test(value));
  } catch { return false; }
}
