import { ArrowUp, ArrowUpRight } from "lucide-react";
import { About, Contact } from "@/components/about-contact";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { person } from "@/lib/portfolio-content";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header backdrop-blur-md">
        <div className="container header-inner">
          <a className="site-brand" href="#top" aria-label="Apil Thapa, home">
            <span className="site-mark" aria-hidden="true">AT</span>
            <span>{person.name}</span>
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#about">About</a>
          </nav>
          <a className="header-contact" href="#contact">
            Get in touch <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Hero />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <span>{person.name} <span className="footer-divider" aria-hidden="true">/</span> {person.location}</span>
          <a className="text-link" href="#top">
            Back to top <ArrowUp aria-hidden="true" size={16} />
          </a>
        </div>
      </footer>
    </>
  );
}
