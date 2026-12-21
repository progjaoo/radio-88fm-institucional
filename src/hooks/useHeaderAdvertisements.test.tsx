import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useHeaderAdvertisements } from "./useHeaderAdvertisements";

const textItem = {
  id: "4d96ee86-09ef-46e9-8441-d97ed40eb880", contentType: "text" as const, order: 1,
  startsAt: "2026-12-15T11:00:00.000Z", endsAt: "2026-12-15T12:00:06.000Z",
  desktopText: "Aviso vigente", mobileText: "Aviso", backgroundToken: "radio-yellow" as const,
  foregroundToken: "neutral-dark" as const, fontToken: "body" as const,
};
const delivery = { revision: "a".repeat(64), serverNow: "2026-12-15T12:00:00.000Z", nextRevalidateAt: "2026-12-15T12:00:06.000Z", items: [textItem] };
function Subject() {
  const { items, status } = useHeaderAdvertisements();
  return <div><span>{status}</span>{items.map(item => item.contentType === "text" ? <p key={item.id}>{item.desktopText}</p> : null)}</div>;
}

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-15T12:00:00.000Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("useHeaderAdvertisements", () => {
  it("revalidates at the server boundary and drops the expired delivery on a network error", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => delivery })
      .mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetcher);
    render(<Subject />);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(screen.getByText("Aviso vigente")).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(6000); await Promise.resolve(); await Promise.resolve(); });
    expect(screen.queryByText("Aviso vigente")).toBeNull();
    expect(screen.getByText("unavailable")).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("refreshes immediately when a hidden tab becomes visible", async () => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ...delivery, items: [] }) });
    vi.stubGlobal("fetch", fetcher);
    const { unmount } = render(<Subject />);
    expect(fetcher).not.toHaveBeenCalled();
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); await Promise.resolve(); await Promise.resolve(); });
    expect(fetcher).toHaveBeenCalledTimes(1);
    unmount();
  });
});
