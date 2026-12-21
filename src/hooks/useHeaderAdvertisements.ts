import { useEffect, useState } from "react";
import { fetchHeaderAdvertisements } from "@/services/advertising/api";
import type { HeaderAdvertisement } from "@/services/advertising/types";

export type HeaderAdvertisementsStatus = "loading" | "ready" | "unavailable";

export function useHeaderAdvertisements() {
  const [items, setItems] = useState<HeaderAdvertisement[]>([]);
  const [status, setStatus] = useState<HeaderAdvertisementsStatus>("loading");

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof window.setTimeout> | undefined;
    let controller: AbortController | undefined;

    const clearTimer = () => { if (timer !== undefined) window.clearTimeout(timer); };
    const refresh = async () => {
      clearTimer();
      if (disposed || document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      setItems([]);
      setStatus("loading");
      try {
        const delivery = await fetchHeaderAdvertisements(controller.signal);
        if (disposed || controller.signal.aborted) return;
        setItems(delivery.items);
        setStatus("ready");
        const wait = Date.parse(delivery.nextRevalidateAt) - Date.parse(delivery.serverNow);
        timer = window.setTimeout(() => { void refresh(); }, Math.max(25, wait));
      } catch (error) {
        if (disposed || controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) return;
        setItems([]);
        setStatus("unavailable");
        timer = window.setTimeout(() => { void refresh(); }, 60_000);
      }
    };
    const visibility = () => {
      clearTimer();
      if (document.hidden) controller?.abort();
      else void refresh();
    };

    if (!document.hidden) void refresh();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      controller?.abort();
      clearTimer();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return { items, status };
}
