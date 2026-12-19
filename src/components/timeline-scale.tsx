"use client";

import { useSyncExternalStore } from "react";
import { roles } from "@/lib/portfolio-content";

const monthIndex = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
};

const noSubscribe = () => () => {};
const currentMonth = () => {
  const now = new Date();
  return now.getFullYear() * 12 + now.getMonth();
};

function duration(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} yr`, rest && `${rest} mo`].filter(Boolean).join(" ");
}

/* Career drawn to exact scale: each segment's length equals the role's real duration. */
export function TimelineScale() {
  // Server render has no "today"; it falls back to the latest fixed end date and corrects on hydration.
  const latestEnd = Math.max(...roles.map((role) => (role.end ? monthIndex(role.end) : 0)));
  const now = useSyncExternalStore(noSubscribe, currentMonth, () => latestEnd + 1);
  const chronological = [...roles].reverse();
  const start = monthIndex(chronological[0].start);
  const total = Math.max(1, now - start);
  const firstYear = Math.floor(start / 12);
  const years = Array.from({ length: Math.floor(now / 12) - firstYear + 1 }, (_, i) => firstYear + i);

  return (
    <figure className="timeline-scale">
      <div className="scale-bar">
        {chronological.map((role) => {
          const months = (role.end ? monthIndex(role.end) : now) - monthIndex(role.start);
          return (
            <div key={role.title} className="scale-segment" data-current={!role.end || undefined} style={{ flex: `${months} 1 0%` }}>
              <span className="sr-only">{role.title}: </span>
              <span className="scale-duration">{duration(months)}</span>
            </div>
          );
        })}
      </div>
      <div className="scale-ticks" aria-hidden="true">
        {years.map((year) => (
          <span key={year} style={{ left: `${((year * 12 - start) / total) * 100}%` }}>{year}</span>
        ))}
      </div>
      <figcaption className="sr-only">Career timeline drawn to scale, from January 2022 to today.</figcaption>
    </figure>
  );
}
