export type ListenerIdentityChange = 'login' | 'logout' | 'expired';
const listeners = new Set<(reason: ListenerIdentityChange) => void>();
let channel: BroadcastChannel | null = null;
let epoch = 0;
export function listenerIdentityEpoch() { return epoch; }
function connect() {
  if (!channel && typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel('radio88-listener-identity');
    channel.onmessage = event => {
      if (['login', 'logout', 'expired'].includes(event.data)) { ++epoch; listeners.forEach(listener => listener(event.data)); }
    };
  }
}
export function subscribeListenerIdentity(listener: (reason: ListenerIdentityChange) => void) {
  connect(); listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function notifyListenerIdentity(reason: ListenerIdentityChange) {
  connect(); ++epoch; listeners.forEach(listener => listener(reason)); channel?.postMessage(reason);
}
