import { account88Handler, isAccount88Path } from './account88.mjs';
import { listenerAccountHandler } from './listener-account.mjs';

export function createListenerAccountRouter({ account88 = account88Handler, legacy = listenerAccountHandler } = {}) {
  return (req, res) => {
    // Preserve the original URL and request: each handler validates its own
    // methods, paths, body, identity and origin before contacting the API.
    const handler = isAccount88Path(req.url ?? '') ? account88 : legacy;
    return handler(req, res);
  };
}

export default createListenerAccountRouter();
