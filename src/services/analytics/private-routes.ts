export function isPrivateListenerRoute(pathname: string) {
  return pathname === "/minha-conta" || pathname === "/minhas-inscricoes" || pathname.startsWith("/promocoes/") || pathname.startsWith('/sorteio-');
}
