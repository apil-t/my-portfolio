import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { SpotMark } from "@/components/spot-mark";
import { person, projects, spotHeights } from "@/lib/portfolio-content";

/* Peak positions on the opening map, as a share of the hero's width and height. */
const positions = [
  { x: 70, y: 27 },
  { x: 81, y: 58 },
  { x: 61, y: 75 },
];

const spots = spotHeights.map((spot, index) => {
  const project = projects.find(({ id }) => id === spot.id);
  return { ...spot, value: project && "result" in project ? project.result : "", ...positions[index] };
});

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <svg className="hero-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M36,74 C48,66 55,52 60,44 S66,32 69.2,28.4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="legend hero-legend">
        <h1 className="hero-title" id="hero-title">{person.name}</h1>
        <p className="hero-intro">
          Building intelligence at the edge. I engineer agentic AI harnesses, on‑device machine learning, and Android systems for flagship phones.
        </p>
        <div className="hero-actions">
          <a className="action action-route" href="#work">
            Explore the work <ArrowDownRight aria-hidden="true" size={18} />
          </a>
          <a className="action" href={person.resume} target="_blank" rel="noopener noreferrer">
            Résumé <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
        <dl className="legend-key">
          <div><dt>Based in</dt><dd>{person.location}</dd></div>
          <div><dt>Role</dt><dd>{person.role}, {person.employer}</dd></div>
        </dl>
      </div>
      <ul className="hero-spots" aria-label="Headline results">
        {spots.map((spot, index) => (
          <li key={spot.id} style={{ "--x": `${spot.x}%`, "--y": `${spot.y}%`, "--i": index } as CSSProperties}>
            <a className="spot" href={`#${spot.id}`}>
              <SpotMark peak={0.6} radius={140} />
              <span className="spot-value">{spot.value}</span>
              <span className="spot-label">{spot.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
