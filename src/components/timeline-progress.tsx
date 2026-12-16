"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function TimelineProgress() {
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = progress.current;
    if (!line) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: line.parentElement,
          start: "top 78%",
          end: "bottom 68%",
          scrub: true,
        },
      });
    });

    return () => media.revert();
  }, []);

  return <span className="timeline-progress" ref={progress} aria-hidden="true" />;
}
