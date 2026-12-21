import fs from "node:fs";
import { StrictMode, useEffect } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import ListenerAccount from "./ListenerAccount";
import { listenerAccount, releaseListenerAction } from "@/services/listener-account";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const password = "uma senha longa e segura";
const profile = { id: "listener-1", name: "Ana Silva", neighborhood: "Centro", city: "Volta Redonda", phone: "24999998888", email: "ana@example.com", cpfMasked: "***.***.***-09", origin: "web" };
const credentials = { csrfToken: "csrf-memory-only", expiresAt: "2099-11-20T14:00:00Z" };
const session = { profile, ...credentials };
const fetcher = vi.fn<typeof fetch>();
const storageSpies: ReturnType<typeof vi.spyOn>[] = [];

function response(status: number, body?: unknown) {
  return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
function mount(strict = false, before?: React.ReactNode) {
  const content = <HelmetProvider><MemoryRouter>{before}<ListenerAccount /></MemoryRouter></HelmetProvider>;
  return render(strict ? <StrictMode>{content}</StrictMode> : content);
}
function change(label: string, value: string) { fireEvent.change(screen.getByLabelText(label), { target: { value } }); }
function chooseSignup() { fireEvent.mouseDown(screen.getByRole("tab", { name: "Criar conta" }), { button: 0, ctrlKey: false }); }
async function loggedOut() { mount(); await screen.findByRole("button", { name: "Entrar na conta" }); }
function fillProfile() {
  change("Nome completo", " Ana Silva "); change("Bairro", " Centro "); change("Cidade", " Volta Redonda "); change("WhatsApp com DDD", "24999998888");
}
function fillSignup() {
  fillProfile(); change("CPF", "12345678909"); change("E-mail", "ana@example.com"); change("Crie uma senha", password);
  fireEvent.click(screen.getByRole("checkbox", { name: /Li e aceito/ }));
}
function callsTo(endpoint: string) { return fetcher.mock.calls.filter(([url]) => url === `/api/listener-account/${endpoint}`); }
function bodyFor(endpoint: string) { return JSON.parse(callsTo(endpoint).slice(-1)[0][1]!.body as string); }

beforeEach(() => {
  window.history.replaceState({ preserved: true }, "", "/minha-conta");
  releaseListenerAction();
  fetcher.mockReset().mockImplementation(async () => response(401));
  vi.stubGlobal("fetch", fetcher);
  vi.clearAllMocks();
  storageSpies.push(...["getItem", "setItem", "removeItem", "clear"].map(method => vi.spyOn(Storage.prototype, method as "setItem")));
});
afterEach(() => {
  cleanup(); releaseListenerAction();
  for (const spy of storageSpies.splice(0)) expect(spy).not.toHaveBeenCalled();
  vi.restoreAllMocks(); vi.unstubAllGlobals();
});

describe("listener account access", () => {
  it("treats session 401 as logged out, with no global login gate or storage", async () => {
    await loggedOut();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Minha conta" })).toBeInTheDocument();
    expect(screen.getByText(/Você escolhe quando participar/)).toBeInTheDocument();
    expect(screen.getByText(/navegando no site sem entrar/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar à rádio" })).toHaveAttribute("href", "/");
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith("/api/listener-account/session", expect.objectContaining({
      method: "GET", credentials: "same-origin", cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json", "X-Listener-Client": "web" },
    }));
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("name", "email");
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Senha")).toHaveAttribute("autocomplete", "current-password");
    await waitFor(() => expect(document.title).toBe("Minha conta | Rádio 88 FM"));
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow,noarchive");
  });

  it("shows non-401 session errors and allows a retry without exposing private data", async () => {
    fetcher.mockResolvedValueOnce(response(503, { message: "private-server-detail" })).mockResolvedValueOnce(response(401));
    mount();
    expect(await screen.findByRole("alert")).toHaveTextContent("O acesso de ouvintes está temporariamente indisponível");
    expect(screen.queryByLabelText("Nome completo")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tentar verificar/ }));
    await screen.findByRole("button", { name: "Entrar na conta" });
    expect(screen.queryByText("private-server-detail")).not.toBeInTheDocument();
  });

  it("submits the exact signup payload with masks, consent, and no automatic login", async () => {
    fetcher.mockImplementation(async url => response(String(url).endsWith("/signup") ? 202 : 401));
    await loggedOut(); chooseSignup(); fillSignup();
    expect(screen.getByLabelText("CPF")).toHaveValue("123.456.789-09");
    expect(screen.getByLabelText("WhatsApp com DDD")).toHaveValue("(24) 99999-8888");
    expect(screen.getByLabelText("Crie uma senha")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Crie uma senha")).toHaveAttribute("minlength", "15");
    expect(screen.getByLabelText("Crie uma senha")).toHaveAttribute("maxlength", "128");
    fireEvent.click(screen.getByRole("button", { name: "Criar minha conta" }));
    await screen.findByText(/Cadastro recebido/);
    expect(bodyFor("signup")).toEqual({ name: "Ana Silva", neighborhood: "Centro", city: "Volta Redonda", phone: "24999998888", cpf: "12345678909", email: "ana@example.com", password, origin: "web", privacyAccepted: true });
    expect(callsTo("login")).toHaveLength(0);
    expect(callsTo("session")).toHaveLength(1);
    expect(screen.getByLabelText("Senha")).toHaveValue("");
    expect(screen.queryByLabelText(/CPF/)).not.toBeInTheDocument();
    expect(toast.success).toHaveBeenCalled();
  });

  it("blocks incomplete consent, short passwords and invalid profile fields", async () => {
    await loggedOut(); chooseSignup(); fillSignup();
    fireEvent.click(screen.getByRole("checkbox", { name: /Li e aceito/ }));
    fireEvent.submit(screen.getByRole("form", { name: "Criar conta" }));
    expect(callsTo("signup")).toHaveLength(0);
    fireEvent.click(screen.getByRole("checkbox", { name: /Li e aceito/ }));
    change("Crie uma senha", "short");
    fireEvent.submit(screen.getByRole("form", { name: "Criar conta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("15 a 128");
    change("Crie uma senha", password); change("WhatsApp com DDD", "12");
    fireEvent.submit(screen.getByRole("form", { name: "Criar conta" }));
    expect(screen.getByRole("alert")).toHaveTextContent("telefone válido");
    expect(callsTo("signup")).toHaveLength(0);
  });

  it("logs in using the HttpOnly cookie and fetches the protected profile", async () => {
    let authenticated = false;
    fetcher.mockImplementation(async url => {
      if (String(url).endsWith("/login")) { authenticated = true; return response(200, credentials); }
      return authenticated ? response(200, session) : response(401);
    });
    await loggedOut(); change("E-mail", profile.email); change("Senha", password);
    fireEvent.click(screen.getByRole("button", { name: "Entrar na conta" }));
    await screen.findByRole("heading", { name: "Seus dados" });
    expect(bodyFor("login")).toEqual({ email: profile.email, password });
    expect(screen.getByLabelText("E-mail (não editável)")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("CPF (não editável)")).toHaveAttribute("readonly");
    expect(screen.getByLabelText("CPF (não editável)")).toHaveValue(profile.cpfMasked);
    expect(screen.queryByDisplayValue(credentials.csrfToken)).not.toBeInTheDocument();
    expect(document.cookie).toBe("");
  });

  it("keeps login failures visible and does not reflect arbitrary response messages", async () => {
    await loggedOut(); change("E-mail", profile.email); change("Senha", password);
    fetcher.mockResolvedValueOnce(response(401, { message: profile.email }));
    fireEvent.click(screen.getByRole("button", { name: "Entrar na conta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha inválidos");
    expect(screen.getByRole("alert")).not.toHaveTextContent(profile.email);
    expect(toast.error).toHaveBeenCalled();
    expect(callsTo("session")).toHaveLength(1);
  });

  it.each([ ["Esqueci minha senha", "forgot-password"], ["Reenviar confirmação de e-mail", "request-verification"] ])("uses generic email feedback for %s", async (label, endpoint) => {
    await loggedOut(); fireEvent.click(screen.getByRole("button", { name: label }));
    change("E-mail", profile.email);
    fetcher.mockResolvedValueOnce(response(202));
    fireEvent.click(screen.getByRole("button", { name: "Enviar instruções" }));
    await screen.findByText(/Se houver uma conta elegível/);
    expect(bodyFor(endpoint)).toEqual({ email: profile.email });
    expect(screen.queryByLabelText("Senha")).not.toBeInTheDocument();
  });
});

describe("email action links", () => {
  it.each([ ["verify", "Confirmar e-mail", "verify-email", "Senha criada no cadastro"], ["reset", "Salvar nova senha", "reset-password", "Nova senha"] ])("removes %s secrets once before effects and requests, but requires an explicit submit", async (action, button, endpoint, label) => {
    window.history.replaceState({ preserved: true }, "", `/minha-conta?from=email#action=${action}&token=secret%2Btoken`);
    const replace = vi.spyOn(window.history, "replaceState");
    const effectLocations: string[] = [];
    function AnalyticsProbe() { useEffect(() => { effectLocations.push(window.location.href); }, []); return null; }
    fetcher.mockImplementation(async url => {
      expect(window.location.hash).toBe("");
      return response(String(url).endsWith("/session") ? 401 : 204);
    });
    mount(true, <AnalyticsProbe />);
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?from=email");
    expect(window.history.state).toEqual({ preserved: true });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(effectLocations.every(url => !url.includes("secret") && !url.includes("#"))).toBe(true);
    expect(callsTo(endpoint)).toHaveLength(0);
    expect(screen.queryByDisplayValue("secret+token")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: button }));
    expect(callsTo(endpoint)).toHaveLength(0);
    change(label, password);
    expect(callsTo(endpoint)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: button }));
    await screen.findByRole("button", { name: "Entrar na conta" });
    expect(bodyFor(endpoint)).toEqual({ token: "secret+token", password });
    expect(callsTo(endpoint)).toHaveLength(1);
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it.each(["#action=verify", "#action=reset&token=one&token=two", "#action=unknown&token=secret"]) ("removes invalid links without consuming them: %s", async hash => {
    window.history.replaceState(null, "", `/minha-conta${hash}`);
    mount();
    expect(screen.getByRole("heading", { name: "Link inválido" })).toBeInTheDocument();
    expect(window.location.hash).toBe("");
    await waitFor(() => expect(callsTo("session")).toHaveLength(1));
    expect(callsTo("verify-email")).toHaveLength(0); expect(callsTo("reset-password")).toHaveLength(0);
  });

  it("rejects passwords outside 15–128 characters without a request", async () => {
    await expect(listenerAccount.completeAction("reset", "secret", "x".repeat(14))).rejects.toThrow();
    await expect(listenerAccount.completeAction("verify", "secret", "x".repeat(129))).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("discards a cancelled token rather than reusing it on a later mount", async () => {
    window.history.replaceState(null, "", "/minha-conta#action=reset&token=secret");
    const view = mount();
    fireEvent.click(screen.getByRole("button", { name: "Voltar para entrar" }));
    await screen.findByRole("button", { name: "Entrar na conta" });
    view.unmount(); mount();
    await screen.findByRole("button", { name: "Entrar na conta" });
    expect(screen.queryByLabelText("Nova senha")).not.toBeInTheDocument();
    expect(callsTo("reset-password")).toHaveLength(0);
  });
});

describe("protected profile", () => {
  it("patches only editable fields and logs out with in-memory CSRF", async () => {
    fetcher.mockImplementation(async (url, init) => response(init?.method === "GET" ? 200 : 204, init?.method === "GET" ? session : undefined));
    mount(); await screen.findByRole("heading", { name: "Seus dados" });
    change("Nome completo", " Ana Atualizada "); change("Bairro", " Aterrado ");
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await screen.findByText("Dados atualizados.");
    expect(bodyFor("profile")).toEqual({ name: "Ana Atualizada", neighborhood: "Aterrado", city: profile.city, phone: profile.phone });
    expect(callsTo("profile")[0][1]).toEqual(expect.objectContaining({ method: "PATCH", credentials: "same-origin", headers: expect.objectContaining({ "X-CSRF-Token": credentials.csrfToken, "X-Listener-Client": "web" }) }));
    fireEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    await screen.findByRole("button", { name: "Entrar na conta" });
    expect(callsTo("logout")[0][1]).toEqual(expect.objectContaining({ method: "POST", headers: expect.objectContaining({ "X-CSRF-Token": credentials.csrfToken }) }));
    expect(screen.queryByLabelText("Nome completo")).not.toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveValue("");
  });

  it("clears protected data after an expired-session mutation", async () => {
    fetcher.mockResolvedValueOnce(response(200, session)).mockResolvedValueOnce(response(401));
    mount(); await screen.findByRole("heading", { name: "Seus dados" });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("sessão expirou");
    expect(screen.queryByLabelText(/CPF/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar na conta" })).toBeInTheDocument();
  });

  it("clears private data and offers a real logout retry after failure", async () => {
    fetcher.mockResolvedValueOnce(response(200, session)).mockResolvedValueOnce(response(503));
    mount(); await screen.findByRole("heading", { name: "Seus dados" });
    fireEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Tente novamente");
    expect(screen.queryByLabelText("E-mail (não editável)")).toBeNull();
    expect(screen.getByRole('button', { name: 'Tentar sair novamente' })).toBeInTheDocument();
  });

  it("uses the same-origin JSON contract and strips additional profile properties", async () => {
    fetcher.mockResolvedValue(response(204));
    await listenerAccount.updateProfile({ ...profile, cpf: "sensitive", password: "do-not-send" } as typeof profile, credentials.csrfToken);
    expect(Object.keys(bodyFor("profile")).sort()).toEqual(["city", "name", "neighborhood", "phone"]);
    for (const [, init] of fetcher.mock.calls) {
      expect(init).toEqual(expect.objectContaining({ credentials: "same-origin", cache: "no-store", headers: expect.objectContaining({ "X-Listener-Client": "web", "Content-Type": "application/json", Accept: "application/json" }) }));
      expect(init?.headers).not.toHaveProperty("Authorization");
    }
  });

  it("keeps account access confined to its page and explicit SSO callback", () => {
    const app = fs.readFileSync("src/App.tsx", "utf8");
    expect(app.match(/<ListenerAccount\s*\/>/g)).toHaveLength(2);
    expect(app).toContain('<Route path="/minha-conta/sso-callback" element={<ListenerAccount />} />');
    expect(app).toContain('<Route path="/minha-conta" element={<ListenerAccount />} />');
    const source = fs.readFileSync("src/pages/ListenerAccount.tsx", "utf8") + fs.readFileSync("src/services/listener-account.ts", "utf8");
    expect(source).not.toMatch(/localStorage|sessionStorage|document\.cookie|Clerk|\balert\(/);
  });
});

it("returns to a validated promotion after login without enrolling automatically", async () => {
  fetcher.mockResolvedValueOnce(response(401)).mockResolvedValueOnce(response(200, credentials)).mockResolvedValueOnce(response(200, session));
  render(<HelmetProvider><MemoryRouter initialEntries={["/minha-conta?returnTo=%2Fpromocoes%2Fpresente-da-88"]}><Routes>
    <Route path="/minha-conta" element={<ListenerAccount />} />
    <Route path="/promocoes/presente-da-88" element={<h1>Regulamento retomado</h1>} />
  </Routes></MemoryRouter></HelmetProvider>);
  await screen.findByRole("button", { name: "Entrar na conta" });
  change("E-mail", "ana@example.com"); change("Senha", password);
  fireEvent.click(screen.getByRole("button", { name: "Entrar na conta" }));
  await screen.findByRole("heading", { name: "Regulamento retomado" });
  expect(fetcher.mock.calls.some(([url]) => String(url).includes("/entries"))).toBe(false);
});

describe('same-tab email handoff', () => {
  it('consumes a later email fragment without reloading and removes the secret', async () => {
    window.history.replaceState(null, '', '/minha-conta');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 401 })));
    mount();
    await screen.findByRole('button', { name: 'Entrar na conta' });
    window.history.replaceState(null, '', '/minha-conta#action=verify&token=later-local-token');
    fireEvent(window, new HashChangeEvent('hashchange'));
    await screen.findByRole('button', { name: 'Confirmar e-mail' });
    expect(window.location.hash).toBe('');
  });
});
