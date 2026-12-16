"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./hero-constellation.module.css";

const points = [
  [19, 69, "anchor", "On-device ML"],
  [48, 46, "junction", "Agentic AI"],
  [77, 21, "anchor", "Florence-2"],
  [11, 30, "point", "OCR"],
  [35, 16, "point", "Vision Transformers"],
  [90, 43, "point", "RAG"],
  [68, 66, "point", "Memory profiling"],
  [80, 81, "point", "UI automation"],
] as const;

const connections = [
  [0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [4, 1],
  [2, 5], [2, 6], [5, 6], [6, 1], [6, 0], [6, 7], [7, 0],
] as const;

function position([x, y]: (typeof points)[number]) {
  return { left: `${x}%`, top: `${y}%` };
}

type NodeLabel = (typeof points)[number][3];

export function HeroConstellation() {
  const constellation = useRef<HTMLDivElement>(null);
  const [pinnedNode, setPinnedNode] = useState<NodeLabel | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (!constellation.current?.querySelector('button:is(:hover, :focus-visible, [aria-pressed="true"])')) return;

      setDismissed(true);
      setPinnedNode(null);
    }

    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, []);

  return (
    <div
      ref={constellation}
      className={styles.constellation}
      role="group"
      aria-label="AI technology constellation"
      data-dismissed={dismissed || undefined}
    >
      <div className={styles.mesh}>
        {connections.map(([start, end]) => {
          const from = points[start];
          const to = points[end];
          const dx = to[0] - from[0];
          const dy = to[1] - from[1];

          return (
            <span
              aria-hidden="true"
              className={styles.connection}
              key={`${start}-${end}`}
              style={{
                ...position(from),
                width: `${Math.hypot(dx, dy)}%`,
                rotate: `${Math.atan2(dy, dx)}rad`,
              }}
            />
          );
        })}
        {points.map((point) => {
          const [x, , kind, label] = point;
          return (
            <button
              key={label}
              type="button"
              className={styles.node}
              aria-label={label}
              aria-pressed={pinnedNode === label}
              data-align={x < 25 ? "start" : x > 65 ? "end" : "center"}
              style={position(point)}
              onPointerEnter={() => setDismissed(false)}
              onFocus={() => setDismissed(false)}
              onBlur={() => {
                setPinnedNode((current) => current === label ? null : current);
              }}
              onClick={() => {
                setDismissed(false);
                setPinnedNode((current) => current === label ? null : label);
              }}
            >
              <span className={styles.point} data-node={kind} aria-hidden="true" />
              <span className={styles.label} aria-hidden="true">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
