import { skillGroups } from "@/lib/portfolio-content";

export function Skills() {
  return (
    <section className="skills-section" aria-labelledby="skills-title">
      <h3 id="skills-title" className="knockout">Technical capabilities</h3>
      <dl className="legend skills-legend">
        {skillGroups.map((group) => (
          <div className="skill-row" key={group.id}>
            <dt>{group.name}</dt>
            <dd>
              <ul className="tags">
                {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
