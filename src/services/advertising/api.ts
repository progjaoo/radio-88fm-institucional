import { headerAdvertisementDeliverySchema } from "./types";
import type { HeaderAdvertisementDelivery } from "./types";

const apiBase = (import.meta.env.VITE_PROGRAMMING_API_URL ?? "").replace(/\/$/, "");

export async function fetchHeaderAdvertisements(signal?: AbortSignal): Promise<HeaderAdvertisementDelivery> {
  const response = await fetch(`${apiBase}/api/public/header-advertisements`, {
    method: "GET",
    signal,
    cache: "no-cache",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Public header advertisement request failed: ${response.status}`);
  return headerAdvertisementDeliverySchema.parse(await response.json());
}
