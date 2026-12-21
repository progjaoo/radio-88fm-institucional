import { useEffect } from "react";
import { useLocation } from "react-router";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const shouldReduceMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (hash === '#inscricao') {
      const target = document.getElementById('inscricao');
      if (target) { target.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' }); return; }
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [pathname, hash, shouldReduceMotion]);

  return null;
};

export default ScrollToTop;
