import { account88Handler, isAccount88Path } from './account88.mjs';
import { listenerAccountHandler } from './listener-account.mjs';

export function createListenerAccountRouter({ account88 = account88Handler, legacy = listenerAccountHandler } = {}) {
  return (req, res) => {
    if (process.env.TEAM_PREVIEW_ENABLED === 'true') {
      const url = new URL(req.url ?? '/', 'http://localhost');
      res.setHeader('X-Preview-Route-Kind', url.pathname.includes('[') ? 'template' : url.pathname.endsWith('/sweepstakes') ? 'catalog' : 'other');
      res.setHeader('X-Preview-Query-Keys', [...url.searchParams.keys()].filter(key => /^[a-zA-Z_]{1,30}$/.test(key)).slice(0,8).join(','));
    }
    // Preserve the original URL and request: each handler validates its own
    // methods, paths, body, identity and origin before contacting the API.
    const handler = isAccount88Path(req.url ?? '') ? account88 : legacy;
    return handler(req, res);
  };
}

export default createListenerAccountRouter();
