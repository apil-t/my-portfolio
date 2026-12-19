# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
A general audience: anyone who lands on apil.live from a link, a résumé, LinkedIn, or GitHub. They have no specific task; they are forming an impression of who Apil Thapa is and what he builds. The site should be visually memorable to them first, with the work legible on a quick scroll.

## Product Purpose
A personal portfolio for Apil Thapa, Senior Software Engineer at Samsung R&D Bengaluru. It presents his shipped work (on-device ML, agentic AI harnesses, Android framework components), his research, and a way to contact him. Success: a visitor leaves remembering the site and understanding that he builds intelligence that runs on phones.

## Positioning
He works "where the model meets the device": latency, memory, and thermals are design constraints, and his research (Screen2UI) generates UI hierarchies from pixels alone on-device. No neighboring portfolio can truthfully claim this body of shipped Samsung work and this research.

## Operating Context
Visitors arrive on phones and laptops, often from a shared link (LinkedIn, Slack, WhatsApp), so the link preview and the first viewport both matter. Mid-range Android phones are a realistic device.

## Capabilities and Constraints
- Next.js 16 (App Router), React 19, Tailwind 4; static export deployed to GitHub Pages (`GITHUB_PAGES=true`), custom domain apil.live.
- Single page: hero, selected projects, experience + skills, about + research, contact. Résumé PDF at `public/resume.pdf`.
- All content lives in `src/lib/portfolio-content.ts`.
- The device that shipped the Bixby intent classifier is described only as "Samsung flagship devices"; unreleased device names are not used.

## Brand Commitments
- Name: Apil Thapa. Monogram "AT" exists in `src/app/icon.svg`.
- Voice: plain, first person, specific; numbers over adjectives.
- Binding brief from the owner: a subtle, interactive background that runs through the whole site (in the spirit of React Bits backgrounds such as Aurora, but more interactive), and motion throughout.
- Must not feel like a generic dev-portfolio template, and must not be flashy or distracting.

## Evidence on Hand
- Real metrics in `portfolio-content.ts`: 95% intent accuracy, 70% smaller vision models, 10× latency reduction, up to 25% performance gain, 98% color detection, 97% Smart Capture accuracy, 17 languages, 5 Samsung Excellence Awards.
- Published research: Screen2UI (ICVGIP 2025, ACM, DOI link) and an LDA topic-modeling paper (Global Transitions Proceedings).
- No public demos, videos, screenshots, or repos for the Samsung projects; only the Screen2UI paper may be linked. Do not fabricate demos, testimonials, or metrics.
- No portrait photo is used.

## Product Principles
1. Proof over polish: every claim on the page is real and specific.
2. The work leads; decoration recedes behind it.
3. Interactive, never noisy: motion rewards attention instead of demanding it.
4. Runs well on a phone, the same constraint he designs for.

## Accessibility & Inclusion
Respect `prefers-reduced-motion`; keep content readable and visible without JavaScript; keyboard-reachable interactions with visible focus; WCAG AA contrast.
