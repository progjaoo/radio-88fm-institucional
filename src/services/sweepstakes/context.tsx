import { createContext, useContext, useRef, type PropsWithChildren } from 'react';
import { useLocation } from 'react-router';
import type { InitialSweepstakes } from './bootstrap';
const SweepstakesContext = createContext<InitialSweepstakes>({});
export function SweepstakesProvider({ children, initial = {} }: PropsWithChildren<{ initial?: InitialSweepstakes }>) {
  const location = useLocation();
  const firstPath = useRef(location.pathname);
  const seedAvailable = useRef(true);
  // The bootstrap seeds hydration, not a cache to replay after leaving a public page.
  if (location.pathname !== firstPath.current) seedAvailable.current = false;
  return <SweepstakesContext.Provider value={seedAvailable.current ? initial : {}}>{children}</SweepstakesContext.Provider>;
}
export function useInitialSweepstakes() { return useContext(SweepstakesContext); }
