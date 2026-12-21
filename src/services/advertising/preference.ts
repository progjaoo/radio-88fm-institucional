import { useEffect, useState } from 'react';

const key = 'radio88:static-header-ad:v1';
const changeEvent = 'radio88:header-ad-preference';

export function useStaticAdvertisement() {
  const [fixed, setFixed] = useState(false);
  useEffect(() => {
    const refresh = () => {
      try { setFixed(window.localStorage.getItem(key) === 'true'); }
      catch { /* Storage may be unavailable in private browsing. */ }
    };
    const localChange = (event: Event) => setFixed((event as CustomEvent<boolean>).detail);
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(changeEvent, localChange);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(changeEvent, localChange);
    };
  }, []);
  function update(value: boolean) {
    setFixed(value);
    try { window.localStorage.setItem(key, String(value)); } catch { /* Keep the in-memory preference. */ }
    window.dispatchEvent(new CustomEvent(changeEvent, { detail: value }));
  }
  return [fixed, update] as const;
}
