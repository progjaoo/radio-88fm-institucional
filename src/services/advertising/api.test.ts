import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchHeaderAdvertisements } from "./api";

const response = {
  revision: "a".repeat(64),
  serverNow: "2026-12-15T12:00:00.000Z",
  nextRevalidateAt: "2026-12-15T12:00:30.000Z",
  items: [{
    id: "4d96ee86-09ef-46e9-8441-d97ed40eb880", contentType: "text", order: 1,
    startsAt: "2026-12-15T11:00:00.000Z", endsAt: "2026-12-15T12:30:00.000Z",
    desktopText: "Aviso público", mobileText: "Aviso", backgroundToken: "radio-yellow",
    foregroundToken: "neutral-dark", fontToken: "body",
  }],
};

afterEach(() => vi.unstubAllGlobals());

describe("leitura pública da faixa", () => {
  it("reads the public API with HTTP cache revalidation and preserves UTC instants", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => response });
    vi.stubGlobal("fetch", fetcher);
    const result = await fetchHeaderAdvertisements();
    const base = (import.meta.env.VITE_PROGRAMMING_API_URL ?? "").replace(/\/$/, "");
    expect(fetcher).toHaveBeenCalledWith(base + "/api/public/header-advertisements", expect.objectContaining({ cache: "no-cache", headers: { Accept: "application/json" } }));
    expect(result.items[0]).toMatchObject({ startsAt: "2026-12-15T11:00:00.000Z", endsAt: "2026-12-15T12:30:00.000Z" });
  });

  it("accepts an empty eligible list and rejects an unsafe destination field", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ...response, items: [] }) });
    vi.stubGlobal("fetch", fetcher);
    await expect(fetchHeaderAdvertisements()).resolves.toMatchObject({ items: [] });
    fetcher.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ...response, items: [{ ...response.items[0], href: "https://outside.test" }] }) });
    await expect(fetchHeaderAdvertisements()).rejects.toThrow();
  });

  it("rejects public text colors with insufficient contrast", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ...response, items: [{ ...response.items[0], backgroundToken: "radio-blue", foregroundToken: "neutral-dark" }] }),
    });
    vi.stubGlobal("fetch", fetcher);
    await expect(fetchHeaderAdvertisements()).rejects.toThrow();
  });

  it("clears stale page state when the public endpoint is unavailable", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 503, json: async () => null });
    vi.stubGlobal("fetch", fetcher);
    await expect(fetchHeaderAdvertisements()).rejects.toThrow("503");
  });
});
