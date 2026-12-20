import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import { SpotMark } from "@/components/spot-mark";
import { projects } from "@/lib/portfolio-content";

type Project = (typeof projects)[number];

function PeakEntry({ project }: { project: Project }) {
  const titleId = `${project.id}-title`;

  return (
    <article className="peak-entry" id={project.id} aria-labelledby={titleId}>
      <div className="peak-height">
        {"result" in project && (
          <>
            <SpotMark peak={0.32} radius={150} />
            <p>
              <strong>{project.result}</strong>
              <span>{project.resultLabel}</span>
            </p>
          </>
        )}
      </div>
      <div className="peak-body">
        <h3 id={titleId}>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="tags" aria-label="Technologies">
          {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        {"paper" in project && (
          <a className="text-link peak-paper" href={project.paper.url} target="_blank" rel="noopener noreferrer">
            {project.paper.label} <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        )}
      </div>
      <ol className="peak-trail" aria-label="Pipeline">
        {project.stages.map((stage, index) => (
          <li key={stage} style={{ "--i": index } as CSSProperties}>{stage}</li>
        ))}
      </ol>
    </article>
  );
}

export function Projects() {
  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="container">
        <header className="section-heading knockout">
          <h2 id="work-title">Selected systems</h2>
          <p>Work at Samsung R&amp;D across Bixby, agentic AI, and on-device computer vision.</p>
          <dl className="map-key" aria-label="Map key">
            <div><dt><SpotMark /></dt><dd>Spot height: a measured result</dd></div>
            <div><dt><svg className="map-key-route" viewBox="0 0 34 4" aria-hidden="true"><path d="M0 2h34" /></svg></dt><dd>Route: the system&rsquo;s pipeline</dd></div>
          </dl>
        </header>
        <div className="legend gazetteer">
          {projects.map((project) => <PeakEntry key={project.id} project={project} />)}
        </div>
      </div>
    </section>
  );
}
