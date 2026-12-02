"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * Home page animations (Dec 2026): parts of the page rise into view as the
 * visitor scrolls to them. Inside this wrapper, mark an element with
 * `data-reveal` ("up", "left", "right" or "zoom"), or a list with
 * `data-reveal-stagger` so its items follow one after another. Styles:
 * "Home page animations" in globals.css.
 *
 * The marked parts start hidden through CSS alone (only when the browser runs
 * JavaScript), so nothing flashes before this runs. Without JavaScript, or with
 * "reduce motion" on, everything simply shows.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = area.current;
    if (!root) return;
    for (const list of root.querySelectorAll<HTMLElement>("[data-reveal-stagger]")) {
      Array.from(list.children).forEach((child, index) => {
        (child as HTMLElement).style.setProperty("--i", String(index));
      });
    }
    // Anything that has reached the lower part of the screen, or been scrolled
    // past (a fast jump to the end), is shown; checked once per frame on scroll.
    let pending = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-stagger]"));
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = window.innerHeight * 0.9;
      pending = pending.filter((target) => {
        if (target.getBoundingClientRect().top > line) return true;
        target.classList.add("is-visible");
        return false;
      });
      if (pending.length === 0) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={area} className="reveal-area">
      {children}
    </div>
  );
}
