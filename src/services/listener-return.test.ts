import { describe, expect, it } from "vitest";
import { listenerLoginHref, safeListenerReturn } from "./listener-return";

describe("listener return destination", () => {
  it("allows only an exact promotion or private entries route", () => {
    expect(safeListenerReturn("/promocoes/presente-da-88")).toBe("/promocoes/presente-da-88");
    expect(listenerLoginHref("/minhas-inscricoes")).toBe("/minha-conta?returnTo=%2Fminhas-inscricoes");
  });
  it("allows only known listener-area sections as a post-login destination", () => {
    expect(listenerLoginHref('/area-do-ouvinte?section=music')).toBe('/minha-conta?returnTo=%2Farea-do-ouvinte%3Fsection%3Dmusic');
    expect(safeListenerReturn('/area-do-ouvinte?section=invalid')).toBeNull();
    expect(safeListenerReturn('/area-do-ouvinte?section=entries&next=https://evil.test')).toBeNull();
  });
  it.each([null, "https://evil.test", "//evil.test", "/\\evil.test", "/promocoes/../ouvir", "/promocoes/a?next=evil", "/promocoes/a#token", "/promocoes/%2e%2e", "/promocoes/" + "a".repeat(101), "/administracao"])("rejects unsafe or unrelated target %s", (target) => {
    expect(safeListenerReturn(target)).toBeNull();
  });
});

it('accepts only the reserved root namespace for a post-login return', () => {
  expect(safeListenerReturn('/sorteio-premio-sintetico')).toBe('/sorteio-premio-sintetico');
  for (const path of ['/sorteio-evil?next=https://evil.test', '/sorteio-a#inscricao', '/sorteio-a/b', '/sorteio-%2fhost', '/sorteio-' + 'a'.repeat(101)]) expect(safeListenerReturn(path)).toBeNull();
});

it('allows only a concrete poll journey and no public poll catalog return',()=>{
 expect(safeListenerReturn('/enquetes/tema-do-dia')).toBe('/enquetes/tema-do-dia');
 for(const path of ['/enquetes','/enquetes/a?next=evil','/enquetes/a#token','//evil.test','https://evil.test/enquetes/a','/enquetes/%2fhost'])expect(safeListenerReturn(path)).toBeNull();
});
