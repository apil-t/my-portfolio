import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { TopoField } from "@/components/topo-field";
import { person } from "@/lib/portfolio-content";
import "./globals.css";

const archivo = Archivo({
  variable: "--type-sans",
  subsets: ["latin"],
  axes: ["wdth"],
});

const mono = JetBrains_Mono({
  variable: "--type-mono",
  subsets: ["latin"],
});

const title = "Apil Thapa | Agentic AI, On-device ML & Android";
const description =
  "Apil Thapa is a Senior Software Engineer at Samsung R&D Bengaluru building agentic AI harnesses, on-device machine learning, and Android systems.";

export const metadata: Metadata = {
  metadataBase: new URL("https://apil.live"),
  title,
  description,
  authors: [{ name: person.name }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: person.name,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`}>
      <body id="top">
        <TopoField />
        {children}
      </body>
    </html>
  );
}
