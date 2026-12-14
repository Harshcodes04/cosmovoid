import { useLayoutEffect, useEffectEvent } from "react";

// Use elapsed time rather than frame counts. A return from a hidden tab must
// not advance a simulation by all the time the user spent away.
export function useFrame(target, enabled, render, fps = 60) {
  const paint = useEffectEvent(render);
  useLayoutEffect(() => {
    const element = target.current;
    if (!enabled || !element) return;
    let request;
    let disposed = false;
    let visible = false;
    let last;
    const interval = 1000 / fps;
    function frame(now) {
      if (disposed || target.current !== element) return;
      const dt = now - last;
      if (dt >= interval - 1) {
        last = now;
        paint(Math.min(dt, 100) / 1000);
      }
      if (!disposed) request = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(request);
      if (!disposed && visible && !document.hidden) {
        last = performance.now();
        request = requestAnimationFrame(frame);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(request);
    };
  }, [enabled, target, fps]);
}

export const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
