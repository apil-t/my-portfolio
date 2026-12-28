import { ArrowUp, Gamepad2 } from "lucide-react";
import { About, Contact } from "@/components/about-contact";
import { AltitudeRail } from "@/components/altitude-rail";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { person } from "@/lib/portfolio-content";

const navigation = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="map-frame" aria-hidden="true">
        <span className="map-coord map-coord-lat">12°58′N</span>
        <span className="map-coord map-coord-lon">77°35′E</span>
      </div>
      <header className="site-header">
        <a className="site-mark" href="#top" aria-label={`${person.name}, back to top`}>AT</a>
        <nav className="site-nav" aria-label="Main navigation">
          {navigation.map(({ id, label }) => (
            <a key={id} href={`#${id}`} data-nav={id}>{label}</a>
          ))}
          <a
            className="game-link"
            href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/game/`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Play Pocket Flat (opens in a new tab)"
            title="Play Pocket Flat"
          >
            <Gamepad2 size={21} aria-hidden="true" />
          </a>
        </nav>
      </header>
      <AltitudeRail sections={[{ id: "top", label: "Start" }, ...navigation]} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <footer className="site-footer">
        <span>{person.location}</span>
        <a className="text-link" href="#top">
          Back to top <ArrowUp aria-hidden="true" size={15} />
        </a>
      </footer>
    </>
  );
}
