"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { skillGroups } from "@/lib/portfolio-content";

type GroupFilter = "all" | (typeof skillGroups)[number]["id"];

const filters = [{ id: "all", name: "All skills" }, ...skillGroups] as const;

export function Skills() {
  const [activeFilter, setActiveFilter] = useState<GroupFilter>("all");
  const groups = skillGroups.filter((group) => activeFilter === "all" || group.id === activeFilter);

  return (
    <section className="skills-section" aria-labelledby="skills-title">
      <h3 id="skills-title">Technical capabilities</h3>
      <div className="skill-filters" role="group" aria-label="Filter technical capabilities">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="skill-filter"
            aria-pressed={activeFilter === filter.id}
            aria-controls="skill-results"
            onClick={() => setActiveFilter(filter.id)}
          >
            {activeFilter === filter.id && <motion.span className="skill-filter-highlight" layoutId="skill-filter" />}
            <span>{filter.name}</span>
          </button>
        ))}
      </div>
      <div id="skill-results">
        <p className="sr-only" role="status">
          {activeFilter === "all" ? "Showing all skill groups" : `Showing ${groups[0].name}`}
        </p>
        <div className="skills-grid">
          {groups.map((group) => (
            <div className="skill-group" key={group.id}>
              <h4>{group.name}</h4>
              <ul className="tags">
                {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
