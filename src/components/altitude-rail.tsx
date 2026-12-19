"use client";

import { useEffect, useRef, useState } from "react";

type Section = { id: string; label: string };

/*
 * One axis for the whole sheet: ticks sit at each section's real position in
 * the document, and a red marker with a readout (section and how far down the
 * page you are) tracks scroll. Also publishes the active section on
 * <html data-section> so the header can mark its route.
 */
export function AltitudeRail({ sections }: { sections: Section[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const [stops, setStops] = useState<number[]>([]);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    let tops: number[] = [];
    let frame = 0;

    const update = () => {
      frame = 0;
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, window.scrollY / range);
      element.style.setProperty("--progress", String(progress));
      // A section is active once its top passes 40% of the viewport; the page end activates the last one.
      const line = window.scrollY + window.innerHeight * 0.4;
      let index = progress > 0.995 ? tops.length - 1 : 0;
      tops.forEach((top, i) => {
        if (top <= line && i > index) index = i;
      });
      document.documentElement.dataset.section = sections[index].id;
      if (readout.current) readout.current.textContent = `${sections[index].label} ${Math.round(progress * 100)}%`;
    };

    const measure = () => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      tops = sections.map(({ id }) => {
        const target = id === "top" ? null : document.getElementById(id);
        return target ? target.getBoundingClientRect().top + window.scrollY : 0;
      });
      setStops(tops.map((top) => Math.min(1, top / range)));
      update();
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [sections]);

  return (
    <div className="altitude-rail" ref={rail} aria-hidden="true">
      {sections.map(({ id }, index) => (
        <span key={id} className="altitude-stop" style={{ top: `${(stops[index] ?? index / (sections.length - 1)) * 100}%` }} />
      ))}
      <span className="altitude-marker">
        <span className="altitude-readout" ref={readout} />
      </span>
    </div>
  );
}
