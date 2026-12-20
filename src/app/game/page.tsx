import type { Metadata } from "next";
import Link from "next/link";
import { TidemarkGame } from "./tidemark-game";

const title = "Tidemark | A tide puzzle by Apil Thapa";
const description =
  "A small isometric puzzle: record every benchmark on the survey sheet by raising and lowering the tide.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/game/" },
  twitter: { title, description },
};

export default function GamePage() {
  return (
    <>
      <div className="map-frame" aria-hidden="true" />
      <header className="site-header">
        <Link className="site-mark" href="/" aria-label="Apil Thapa, back to the portfolio">AT</Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/">Portfolio</Link>
        </nav>
      </header>
      <main id="main">
        <TidemarkGame />
      </main>
    </>
  );
}
