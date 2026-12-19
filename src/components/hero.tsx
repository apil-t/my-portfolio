import { ArrowDown, ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import BlurText from "@/components/BlurText";
import { HeroAurora } from "@/components/hero-aurora";
import Magnet from "@/components/Magnet";
import { Entrance } from "@/components/portfolio-motion";
import { person } from "@/lib/portfolio-content";

const titleMotion = {
  animationFrom: { filter: "blur(5px)", opacity: 0.8, y: 8 },
  animationTo: [{ filter: "blur(0px)", opacity: 1, y: 0 }],
  easing: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

const buttonSpring = { stiffness: 180, damping: 24, mass: 1.1 };
const [firstName, ...lastName] = person.name.split(" ");
const featuredLinks = [
  { label: "Bixby", href: "#bixby-intent" },
  { label: "Agent harness", href: "#pac-glance" },
  { label: "UI automation", href: "#screen-action-model" },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroAurora />
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1 className="hero-title" id="hero-title">
            <span className="sr-only">{person.name}</span>
            <span className="hero-name" aria-hidden="true">
              <BlurText as="span" text={firstName} trigger="load" stepDuration={0.52} {...titleMotion} />
              <BlurText as="span" className="hero-title-accent" text={`${lastName.join(" ")}.`} trigger="load" stepDuration={0.52} {...titleMotion} />
            </span>
          </h1>
          <Entrance onMount>
            <p className="hero-intro">
              Building intelligence at the edge. I engineer agentic AI harnesses, <strong>on‑device machine learning</strong>, and Android systems for flagship phones.
            </p>
            <div className="hero-actions">
              <Magnet padding={12} maxOffset={4} magnetStrength={6} spring={buttonSpring}>
                <a className="action action-primary" href="#work">
                  Explore my work <ArrowDownRight aria-hidden="true" size={18} />
                </a>
              </Magnet>
              <a className="action action-outline" href={person.resume}>
                View résumé <ArrowUpRight aria-hidden="true" size={17} />
              </a>
            </div>
            <ul className="hero-focus" aria-label="Featured project shortcuts">
              {featuredLinks.map(({ label, href }) => (
                <li key={href}><a href={href}><span>{label}</span></a></li>
              ))}
            </ul>
          </Entrance>
        </div>
      </div>
      <div className="container hero-rail">
        <p className="hero-location">
          <MapPin aria-hidden="true" size={15} /> {person.location}
        </p>
        <a className="hero-scroll" href="#work">
          Scroll to explore <ArrowDown aria-hidden="true" size={15} />
        </a>
      </div>
    </section>
  );
}
