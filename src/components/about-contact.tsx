import { ArrowUpRight, BriefcaseBusiness, Download, GitFork, GraduationCap, Mail } from "lucide-react";
import { CopyEmail } from "@/components/copy-email";
import { person, research } from "@/lib/portfolio-content";

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container about-grid">
        <div className="about-main knockout">
          <header className="section-heading">
            <h2 id="about-title">About me</h2>
          </header>
          <p className="about-lead">I like working where the model meets the device.</p>
          <p className="about-copy">
            I treat latency, memory, and thermals as design constraints from the start. I measure the full path from a user request or screen frame to the action a person is waiting for.
          </p>
          <div className="education">
            <GraduationCap aria-hidden="true" size={22} />
            <div>
              <h3>National Institute of Technology, Silchar</h3>
              <p>B.Tech, Computer Science &amp; Engineering</p>
              <p className="mono">2018–2022</p>
            </div>
          </div>
        </div>
        <div className="legend research">
          <h3>Research</h3>
          <ul>
            {research.published.map((item) => (
              <li key={item.url}>
                <a className="research-link" href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.title} <ArrowUpRight aria-hidden="true" size={16} />
                </a>
                <p>{item.venue}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container">
        <div className="legend contact-legend">
          <header className="section-heading">
            <h2 id="contact-title">Let’s talk</h2>
            <p>Have a question about my work or want to collaborate? Send me a note.</p>
          </header>
          <div className="contact-email">
            <a href={`mailto:${person.email}`} className="email-link">
              <Mail aria-hidden="true" size={21} />
              <span>{person.email}</span>
            </a>
            <CopyEmail email={person.email} />
          </div>
          <ul className="contact-links">
            <li><a href={person.github} target="_blank" rel="noopener noreferrer"><GitFork aria-hidden="true" size={16} /> GitHub <ArrowUpRight aria-hidden="true" size={14} /></a></li>
            <li><a href={person.linkedin} target="_blank" rel="noopener noreferrer"><BriefcaseBusiness aria-hidden="true" size={16} /> LinkedIn <ArrowUpRight aria-hidden="true" size={14} /></a></li>
            <li><a href={person.resume} download="Apil-Thapa-Resume.pdf"><Download aria-hidden="true" size={16} /> Résumé PDF</a></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
