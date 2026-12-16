import { ArrowDown, ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import BlurText from "@/components/BlurText";
import DotGrid from "@/components/DotGrid";
import { HeroConstellation } from "@/components/hero-constellation";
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
  { label: "UI analysis", href: "#ui-understanding" },
  { label: "Translation", href: "#live-translation" },
  { label: "Mobile performance", href: "#gaming-optimization" },
];

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-dots" aria-hidden="true">
        <DotGrid
          dotSize={2.1}
          gap={26}
          baseColor="#87744f"
          activeColor="#f5c87a"
          proximity={105}
          strength={0.25}
          swell={0.55}
          stretch={0.15}
          glow={0.25}
          opacity={0.5}
          dpr={1}
          intro={false}
          clickShock={false}
        />
      </div>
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
              Building intelligence at the edge. I engineer low‑latency <strong>on‑device machine learning</strong> and Android systems for flagship phones.
            </p>
            <div className="hero-actions">
              <Magnet padding={12} maxOffset={4} magnetStrength={6} spring={buttonSpring}>
                <a className="action action-primary" href="#work">
                  Explore my work <ArrowDownRight aria-hidden="true" size={18} />
                </a>
              </Magnet>
              <Magnet padding={12} maxOffset={4} magnetStrength={6} spring={buttonSpring}>
                <a className="action action-outline" href={person.resume}>
                  View résumé <ArrowUpRight aria-hidden="true" size={17} />
                </a>
              </Magnet>
            </div>
            <ul className="hero-focus" aria-label="Featured project shortcuts">
              {featuredLinks.map(({ label, href }) => (
                <li key={href}><a href={href}><span>{label}</span></a></li>
              ))}
            </ul>
          </Entrance>
        </div>
        <HeroConstellation />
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
