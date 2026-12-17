"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./portrait-tech-nodes.module.css";

const points = [
  [10, 59, "anchor", "On-device ML"],
  [87, 37, "junction", "Agentic AI"],
  [83, 18, "anchor", "Florence-2"],
  [10, 36, "point", "OCR"],
  [15, 15, "point", "Vision Transformers"],
  [90, 57, "point", "RAG"],
  [15, 80, "point", "Memory profiling"],
  [87, 78, "point", "UI automation"],
] as const;

function position([x, y]: (typeof points)[number]) {
  return { left: `${x}%`, top: `${y}%` };
}

type NodeLabel = (typeof points)[number][3];

export function PortraitTechNodes() {
  const nodes = useRef<HTMLDivElement>(null);
  const [pinnedNode, setPinnedNode] = useState<NodeLabel | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (!nodes.current?.querySelector('button:is(:hover, :focus-visible, [aria-pressed="true"])')) return;

      setDismissed(true);
      setPinnedNode(null);
    }

    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, []);

  return (
    <div
      ref={nodes}
      className={styles.nodes}
      role="group"
      aria-label="AI technologies"
      data-dismissed={dismissed || undefined}
    >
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
  );
}
