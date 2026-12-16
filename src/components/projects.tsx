import {
  ArrowRight,
  BrainCircuit,
  Cpu,
  Database,
  Gauge,
  Languages,
  Layers3,
  ListChecks,
  MessageSquare,
  MousePointer2,
  ScanLine,
  ScanText,
  Smartphone,
  Tag,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Entrance } from "@/components/portfolio-motion";
import SpotlightCard from "@/components/SpotlightCard";
import { projects } from "@/lib/portfolio-content";
import { cn } from "@/lib/utils";

type Project = (typeof projects)[number];

const diagrams = {
  "bixby-intent": { color: "#f3c36f", icons: [MessageSquare, BrainCircuit, Tag] },
  "pac-glance": { color: "#a5d7ce", icons: [ScanText, ListChecks, Database] },
  "screen-action-model": { color: "#b8c3fc", icons: [ScanLine, BrainCircuit, MousePointer2] },
  "ui-understanding": { color: "#f3c36f", icons: [ScanLine, Layers3, MousePointer2] },
  "live-translation": { color: "#b8c3fc", icons: [ScanText, BrainCircuit, Languages] },
  "gaming-optimization": { color: "#b9d2ac", icons: [Smartphone, Cpu, Gauge] },
} as const;

function ProjectCard({ project }: { project: Project }) {
  const { color, icons } = diagrams[project.id];
  const wide = project.id === "screen-action-model" || project.id === "gaming-optimization";

  return (
    <article className={cn("project", wide && "project-wide")} aria-labelledby={project.id}>
      <SpotlightCard
        className="project-surface"
        style={{
          "--spotlight-card-surface": "var(--card)",
          "--spotlight-card-shadow": "none",
          "--spotlight-card-border": "transparent",
        } as CSSProperties}
        spotlightColor={color}
        intensity={0.11}
        spotlightSize={340}
        borderGlow={0.4}
        flare={false}
      >
        <div className={cn("project-diagram", `diagram-${project.id}`)}>
          <ol className="diagram-stages" aria-label="Conceptual pipeline">
            {project.stages.map((stage, index) => {
              const Icon = icons[index];

              return (
                <li key={stage}>
                  <span className="diagram-node">
                    <Icon aria-hidden="true" size={24} strokeWidth={1.55} />
                  </span>
                  <span>{stage}</span>
                  {index < project.stages.length - 1 && <ArrowRight className="diagram-arrow" aria-hidden="true" size={15} />}
                </li>
              );
            })}
          </ol>
        </div>
        <div className="project-body">
          <div>
            <h3 id={project.id}>{project.title}</h3>
            <p className="project-description">{project.description}</p>
          </div>
          {"result" in project && (
            <p className="project-result">
              <strong>{project.result}</strong>
              <span>{project.resultLabel}</span>
            </p>
          )}
          <ul className="tags" aria-label="Architecture and technologies">
            {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
      </SpotlightCard>
    </article>
  );
}

export function Projects() {
  return (
    <section className="section work-section" id="work" aria-labelledby="work-title">
      <div className="container">
        <Entrance className="section-heading work-heading">
          <h2 id="work-title">Selected systems<span className="accent">.</span></h2>
          <p>Work at Samsung R&amp;D across Bixby, agentic AI, and on-device computer vision.</p>
        </Entrance>
        <div className="projects-grid">
          {projects.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </div>
    </section>
  );
}
