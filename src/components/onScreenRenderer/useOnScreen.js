import { useState, useEffect } from "react";

export default function useOnScreen(ref, rootElementRef, rootMargin) {

  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      { root: rootElementRef?.current, rootMargin: `${rootMargin || 0}px` }
    );

    observer.observe(ref.current);
    return () => {
      observer.disconnect();
    }

  }, [ref.current, rootElementRef?.current, rootMargin]);

  return isIntersecting;

}