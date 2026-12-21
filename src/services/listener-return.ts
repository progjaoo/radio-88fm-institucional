// Only known listener journeys may be used as a post-login destination.
export function safeListenerReturn(value: string | null): string | null {
  if (value === "/minhas-inscricoes") return value;
  if (value && /^\/area-do-ouvinte(?:\?section=(?:entries|music|poll|chat|account))?$/.test(value)) return value;
  return value && /^(?:\/promocoes\/|\/enquetes\/|\/sorteio-)[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    && value.replace(/^(?:\/promocoes\/|\/enquetes\/|\/sorteio-)/, '').length <= 100 ? value : null;
}

export function listenerLoginHref(destination: string): string {
  const target = safeListenerReturn(destination);
  return target ? `/minha-conta?returnTo=${encodeURIComponent(target)}` : "/minha-conta";
}
