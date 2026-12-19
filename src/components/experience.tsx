import { MapPin } from "lucide-react";
import { Skills } from "@/components/skills";
import { SpotMark } from "@/components/spot-mark";
import { TimelineScale } from "@/components/timeline-scale";
import { person, roles } from "@/lib/portfolio-content";

export function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <header className="section-heading knockout">
          <h2 id="experience-title">Experience</h2>
        </header>
        <div className="experience-grid">
          <div className="legend employer">
            <h3>{person.employer}</h3>
            <p className="employer-location">
              <MapPin aria-hidden="true" size={15} /> {person.location}
            </p>
            <p className="employer-award">
              <SpotMark />
              <strong>5</strong>
              <span>Samsung Excellence Awards</span>
            </p>
          </div>
          <div className="experience-roles knockout">
            <TimelineScale />
            <ol className="roles">
              {roles.map((role) => (
                <li className="role" key={role.title}>
                  <div className="role-header">
                    <h3>{role.title}</h3>
                    <p>{role.dates}</p>
                  </div>
                  <p className="role-description">{role.description}</p>
                  <ul className="role-highlights">
                    {role.highlights.map((text) => <li key={text}>{text}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Skills />
      </div>
    </section>
  );
}
