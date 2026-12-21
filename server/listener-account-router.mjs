import { account88Handler, isAccount88Path } from './account88.mjs';
import { listenerAccountHandler } from './listener-account.mjs';

export function createListenerAccountRouter({ account88 = account88Handler, legacy = listenerAccountHandler } = {}) {
  return (req, res) => {
    if (process.env.TEAM_PREVIEW_ENABLED === 'true') {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const queryKeys = [...url.searchParams.keys()];
      res.setHeader('X-Preview-Route-Kind', url.pathname.includes('[') ? 'template' : url.pathname.endsWith('/sweepstakes') ? 'catalog' : 'other');
      res.setHeader('X-Preview-Url-Form', /^https?:\/\//.test(req.url ?? '') ? 'absolute' : 'relative');
      res.setHeader('X-Preview-Canonical-Path', url.pathname + url.search === req.url ? 'true' : 'false');
      res.setHeader('X-Preview-Query-Count', String(queryKeys.length));
      res.setHeader('X-Preview-Query-Shape', queryKeys.slice(0,8).map(key => key === '' ? 'empty-name' : ['page','pageSize','state'].includes(key) ? key : 'other-name').join(','));
    }
    // Preserve the original URL and request: each handler validates its own
    // methods, paths, body, identity and origin before contacting the API.
    const handler = isAccount88Path(req.url ?? '') ? account88 : legacy;
    return handler(req, res);
  };
}

export default createListenerAccountRouter();
