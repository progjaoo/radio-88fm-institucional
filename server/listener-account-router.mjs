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
