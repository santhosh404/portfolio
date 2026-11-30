"use client";

import { useEffect, useRef } from "react";

/**
 * "Embedding space": a slowly turning sphere of points with a sparse graph of
 * linked nodes and signals hopping between them. three.js is loaded only after
 * the page is idle, and rendering pauses whenever the hero is off-screen.
 */
export default function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;

    const load = () => {
      import("./heroScene")
        .then(({ mount }) => {
          if (!cancelled) dispose = mount(host);
        })
        .catch(() => {});
    };

    // Wait for the page to finish loading, then for an idle moment, so the
    // scene never competes with the first render. Safari has no
    // requestIdleCallback; fall back to a short timeout there.
    const idle = "requestIdleCallback" in window;
    let handle = 0;
    const schedule = () => {
      handle = idle ? window.requestIdleCallback(load, { timeout: 2000 }) : window.setTimeout(load, 400);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      dispose?.();
    };
  }, []);

  return <div ref={ref} className="hero-scene" aria-hidden="true" />;
}
