export function publicRequestCredentials(teamPreview = import.meta.env.VITE_TEAM_PREVIEW_ENABLED === 'true'): RequestCredentials {
  // Protected Preview needs the Vercel cookie on this same-origin facade.
  // Public handlers still strip cookies before requesting the integrated API.
  return teamPreview ? 'same-origin' : 'omit';
}
