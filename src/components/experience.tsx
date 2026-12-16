import { Award, MapPin } from "lucide-react";
import { Entrance } from "@/components/portfolio-motion";
import { Skills } from "@/components/skills";
import { TimelineProgress } from "@/components/timeline-progress";
import { person, roles } from "@/lib/portfolio-content";

export function Experience() {
  return (
    <section className="section experience-section" id="experience" aria-labelledby="experience-title">
      <div className="container">
        <Entrance className="section-heading">
          <h2 id="experience-title">Experience<span className="accent">.</span></h2>
        </Entrance>
        <div className="experience-grid">
          <div className="employer">
            <h3>{person.employer}</h3>
            <p className="employer-location">
              <MapPin aria-hidden="true" size={15} /> {person.location}
            </p>
            <p className="employer-award">
              <Award aria-hidden="true" size={20} />
              <span><strong>5</strong> Samsung Excellence Awards</span>
            </p>
          </div>
          <div className="timeline">
            <TimelineProgress />
            <ol>
              {roles.map((role) => (
                <li className="timeline-role" key={role.title}>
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
