import { account88Handler, isAccount88Path } from './account88.mjs';
import { listenerAccountHandler } from './listener-account.mjs';

export function createListenerAccountRouter({ account88 = account88Handler, legacy = listenerAccountHandler } = {}) {
  return (req, res) => {
    const incomingUrl = req.url ?? '/';
    let normalizedUrl = incomingUrl;
    try {
      const url = new URL(incomingUrl, 'http://localhost');
      const prefix = '/api/listener-account/';
      const expectedRouteParam = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : '';
      const routeParams = ['...path','path'].flatMap(key => url.searchParams.getAll(key).map(value => ({ key, value })));
      if (expectedRouteParam && routeParams.length === 1 && routeParams[0].value === expectedRouteParam) {
        url.searchParams.delete(routeParams[0].key);
        normalizedUrl = url.pathname + (url.searchParams.size ? `?${url.searchParams.toString()}` : '');
      }
    } catch {
      normalizedUrl = incomingUrl;
    }
    if (process.env.TEAM_PREVIEW_ENABLED === 'true') {
      const url = new URL(incomingUrl, 'http://localhost');
      const queryKeys = [...url.searchParams.keys()];
      const routeSuffix = url.pathname.startsWith('/api/listener-account/') ? url.pathname.slice('/api/listener-account/'.length) : '';
      const routeParamCandidates = [...url.searchParams.entries()].filter(([key, value]) => !['page','pageSize','state'].includes(key) && value === routeSuffix);
      res.setHeader('X-Preview-Route-Kind', url.pathname.includes('[') ? 'template' : url.pathname.endsWith('/sweepstakes') ? 'catalog' : 'other');
      res.setHeader('X-Preview-Url-Form', /^https?:\/\//.test(incomingUrl) ? 'absolute' : 'relative');
      res.setHeader('X-Preview-Canonical-Path', url.pathname + url.search === incomingUrl ? 'true' : 'false');
      res.setHeader('X-Preview-Query-Count', String(queryKeys.length));
      res.setHeader('X-Preview-Query-Shape', queryKeys.slice(0,8).map(key => key === '' ? 'empty-name' : ['page','pageSize','state','path'].includes(key) ? key : /^[A-Za-z0-9_.-]{1,64}$/.test(key) ? key : key.includes('[') || key.includes(']') ? 'bracketed-name' : 'punctuated-name').join(','));
      res.setHeader('X-Preview-Route-Param-Match', routeParamCandidates.length === 1 ? 'true' : 'false');
    }
    // Preserve the original URL and request: each handler validates its own
    // request stream; remove only Vercel's exact, self-consistent catch-all path parameter.
    const handler = isAccount88Path(req.url ?? '') ? account88 : legacy;
    if (normalizedUrl === incomingUrl) return handler(req, res);
    req.url = normalizedUrl;
    try {
      const result = handler(req, res);
      if (result && typeof result.then === 'function') return result.finally(() => { req.url = incomingUrl; });
      req.url = incomingUrl;
      return result;
    } catch (error) {
      req.url = incomingUrl;
      throw error;
    }
  };
}

export default createListenerAccountRouter();
