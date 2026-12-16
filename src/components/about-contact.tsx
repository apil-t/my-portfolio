import { ArrowUpRight, BookOpen, BriefcaseBusiness, Download, GitFork, GraduationCap, Mail } from "lucide-react";
import { CopyEmail } from "@/components/copy-email";
import { Entrance } from "@/components/portfolio-motion";
import { person, research } from "@/lib/portfolio-content";

export function About() {
  return (
    <section className="section about-section" id="about" aria-labelledby="about-title">
      <div className="container about-grid">
        <div>
          <Entrance className="section-heading">
            <h2 id="about-title">About me<span className="accent">.</span></h2>
          </Entrance>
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
        <div className="research">
          <h3><BookOpen aria-hidden="true" size={20} /> Research</h3>
          <ul>
            {research.published.map((item) => (
              <li key={item.url}>
                <a className="research-link" href={item.url}>
                  {item.title} <ArrowUpRight aria-hidden="true" size={16} />
                </a>
                <p>{item.venue} · Published</p>
              </li>
            ))}
            {research.submissions.map((item) => (
              <li key={item.title}>
                <p className="research-title">{item.title}</p>
                <p>{item.venue} · Submitted as co-author</p>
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
      <div className="container contact-grid">
        <Entrance className="section-heading">
          <h2 id="contact-title">Let’s talk<span className="accent">.</span></h2>
          <p>Have a question about my work or want to collaborate? Send me a note.</p>
        </Entrance>
        <div className="contact-details">
          <div className="contact-email">
            <a href={`mailto:${person.email}`} className="email-link">
              <Mail aria-hidden="true" size={21} />
              <span>{person.email}</span>
            </a>
            <CopyEmail email={person.email} />
          </div>
          <ul className="contact-links">
            <li><a href={person.github}><GitFork aria-hidden="true" size={16} /> GitHub <ArrowUpRight aria-hidden="true" size={14} /></a></li>
            <li><a href={person.linkedin}><BriefcaseBusiness aria-hidden="true" size={16} /> LinkedIn <ArrowUpRight aria-hidden="true" size={14} /></a></li>
            <li><a href={person.resume} download="Apil-Thapa-Resume.pdf"><Download aria-hidden="true" size={16} /> Résumé PDF</a></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
