import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { person } from "@/lib/portfolio-content";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--type-display",
  subsets: ["latin"],
});

const sans = Inter({
  variable: "--type-sans",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--type-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Apil Thapa | Agentic AI, On-device ML & Android",
  description:
    "Apil Thapa is a Senior Software Engineer at Samsung R&D Bengaluru building agentic AI harnesses, on-device machine learning, and Android systems.",
  authors: [{ name: person.name }],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} dark antialiased`}
    >
      <body id="top">
        <PortfolioMotion>{children}</PortfolioMotion>
      </body>
    </html>
  );
}
