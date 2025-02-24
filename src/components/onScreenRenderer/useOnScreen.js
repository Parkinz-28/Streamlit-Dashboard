import { useState, useMemo, useEffect } from "react";

export default function useOnScreen(ref, root, rootMargin) {

  const [isIntersecting, setIsIntersecting] = useState(false);

  const observer = useMemo(() => new IntersectionObserver(
    ([entry]) => setIsIntersecting(entry.isIntersecting),
    { root, rootMargin: `${rootMargin || 0}px` }
  ), [ref]);


  useEffect(() => {
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, []);

  return isIntersecting;

}