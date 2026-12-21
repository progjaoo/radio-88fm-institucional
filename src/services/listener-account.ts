import { z } from "zod";
import { listenerIdentityEpoch, notifyListenerIdentity } from './listener-identity';

const profileSchema = z.object({
  id: z.string(), name: z.string(), neighborhood: z.string(), city: z.string(),
  phone: z.string(), email: z.string(), cpfMasked: z.string(), origin: z.string(),
});
const credentialsSchema = z.object({ csrfToken: z.string().min(1), expiresAt: z.string().min(1) });
const sessionSchema = credentialsSchema.extend({ profile: profileSchema });
const sessionSummarySchema = credentialsSchema.extend({ authenticated: z.literal(true), subject: z.string().uuid(), displayName: z.string() });
export type ListenerSessionSummary = z.infer<typeof sessionSummarySchema>;

export type ListenerProfile = z.infer<typeof profileSchema>;
export type ListenerSession = z.infer<typeof sessionSchema>;
export type ProfileChanges = Pick<ListenerProfile, "name" | "neighborhood" | "city" | "phone">;
export type SignupInput = ProfileChanges & { cpf: string; email: string; password: string };
export type ListenerAction = { action: "verify" | "reset"; token: string } | { action: "invalid" };

export class ListenerAccountError extends Error {
  constructor(public readonly status: number) {
    super(status === 503 ? "O acesso de ouvintes está temporariamente indisponível. A rádio pode ser ouvida normalmente, sem login. Tente novamente mais tarde."
      : status === 401 ? "E-mail ou senha inválidos, ou sua sessão expirou. Entre novamente."
      : status === 403 ? "Não foi possível autorizar esta ação. Atualize a página e entre novamente."
      : status === 429 ? "Muitas tentativas. Aguarde alguns minutos e tente novamente."
      : status === 400 || status === 422 ? "Confira os dados. Se usou um link de e-mail, ele pode estar inválido ou expirado."
      : status === 409 ? "Não foi possível concluir o cadastro. Tente entrar ou recuperar sua senha."
      : "Não foi possível acessar sua conta. Tente novamente em instantes.");
    this.name = "ListenerAccountError";
  }
}

async function request(path: string, method: "GET" | "POST" | "PATCH", body?: unknown, csrfToken?: string, signal?: AbortSignal) {
  const epoch = listenerIdentityEpoch();
  const response = await fetch(`/api/listener-account${path}`, {
    method, credentials: "same-origin", cache: "no-store", signal,
    headers: {
      Accept: "application/json", "Content-Type": "application/json", "X-Listener-Client": "web",
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  // Never reflect an arbitrary server response (which could contain personal data) in the UI.
  if (!response.ok) throw new ListenerAccountError(response.status);
  if (epoch !== listenerIdentityEpoch()) throw new DOMException('Session changed', 'AbortError');
  return response;
}

export const listenerAccount = {
  async summary(signal?: AbortSignal): Promise<ListenerSessionSummary | null> {
    const epoch = listenerIdentityEpoch();
    try { const response = await request('/session-summary', 'GET', undefined, undefined, signal); const data = await response.json(); if (epoch !== listenerIdentityEpoch()) throw new DOMException('Session changed', 'AbortError'); return sessionSummarySchema.parse(data); }
    catch (error) { if (error instanceof ListenerAccountError && error.status === 401) return null; throw error; }
  },
  async session(signal?: AbortSignal): Promise<ListenerSession | null> {
    const epoch = listenerIdentityEpoch();
    try {
      const response = await request("/session", "GET", undefined, undefined, signal);
      const data = await response.json();
      if (epoch !== listenerIdentityEpoch()) throw new DOMException('Session changed', 'AbortError');
      return sessionSchema.parse(data);
    } catch (error) {
      if (error instanceof ListenerAccountError && error.status === 401) { if (epoch === listenerIdentityEpoch()) notifyListenerIdentity('expired'); return null; }
      throw error;
    }
  },
  async signup(input: SignupInput, signal?: AbortSignal) {
    const { name, neighborhood, city, phone, cpf, email, password } = input;
    await request("/signup", "POST", { name, neighborhood, city, phone, cpf, email, password, origin: "web", privacyAccepted: true }, undefined, signal);
  },
  async login(input: { email: string; password: string }, signal?: AbortSignal) {
    const response = await request("/login", "POST", { email: input.email, password: input.password }, undefined, signal);
    const result = credentialsSchema.parse(await response.json());
    notifyListenerIdentity('login');
    return result;
  },
  async updateProfile(input: ProfileChanges, csrfToken: string, signal?: AbortSignal) {
    const { name, neighborhood, city, phone } = input;
    await request("/profile", "PATCH", { name, neighborhood, city, phone }, csrfToken, signal);
  },
  async logout(csrfToken: string, signal?: AbortSignal) {
    notifyListenerIdentity('logout');
    await request("/logout", "POST", {}, csrfToken, signal);
    notifyListenerIdentity('logout');
  },
  async forgotPassword(email: string, signal?: AbortSignal) {
    await request("/forgot-password", "POST", { email }, undefined, signal);
  },
  async requestVerification(email: string, signal?: AbortSignal) {
    await request("/request-verification", "POST", { email }, undefined, signal);
  },
  async completeAction(action: "verify" | "reset", token: string, password: string, signal?: AbortSignal) {
    if (password.length < 15 || password.length > 128) throw new ListenerAccountError(422);
    await request(action === "verify" ? "/verify-email" : "/reset-password", "POST", { token, password }, undefined, signal);
    if (action === 'reset') notifyListenerIdentity('expired');
  },
};

// This short-lived handoff makes URL removal idempotent under StrictMode's double initialization.
// It is released after mounting; the pending action then lives only in the page's memory.
let pendingAction: ListenerAction | null = null;
export function captureListenerAction(): ListenerAction | null {
  if (typeof window === "undefined" || window.location.pathname !== "/minha-conta") return null;
  const hash = window.location.hash;
  if (!hash) return pendingAction;
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  const params = new URLSearchParams(hash.slice(1));
  const action = params.get("action");
  const token = params.get("token");
  pendingAction = (action === "verify" || action === "reset") && token?.trim() && token.length <= 4096
    && params.getAll("action").length === 1 && params.getAll("token").length === 1
    ? { action, token } : { action: "invalid" };
  return pendingAction;
}

export function releaseListenerAction() { pendingAction = null; }

// Clear an initial deep link before the app mounts effects, requests, or analytics.
captureListenerAction();
