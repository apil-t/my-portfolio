---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components"]
---

# Surface brief: home (apil.live)

- Scope: the single-page portfolio (src/app/page.tsx and its section components), plus the site-wide background layer.
- Mode: Experience.
- Audience: general visitors forming an impression; visual memorability first, the work legible on a quick scroll.
- Proof: real metrics and projects from src/lib/portfolio-content.ts; Screen2UI paper is the only external project link.
- Constraints: static export on GitHub Pages; subtle interactive background through the whole site (brief); no flashiness; no template look; reduced-motion and no-JS safe; mid-range phones.

## Direction contract

THESIS: The portfolio is a living survey sheet of one engineer's terrain: projects are surveyed peaks with their heights written on them. It refuses the dark-navy dev portfolio with a glowing aurora and a card grid.

OWN-WORLD: Cool map-paper ground (#E9EDE6, never cream), sepia contour lines with heavier index contours, ink-black frame rules with coordinate ticks, glacier blue for links, survey red rationed to the active route and interactive state only. Archivo set expanded and uppercase for map titles, Archivo normal width for prose, JetBrains Mono only for coordinates, scales and measurements. Spot-height triangles, legend boxes with full ink borders, dashed red trails.

STORY: The visitor lands on a map, sees the name as the sheet title and three spot heights, and moves the cursor to watch the terrain rise under it. Scrolling, they follow the altitude rail through Work (each project a peak with its pipeline drawn as a trail), Experience (a timeline drawn to true scale), About and research, and end at the contact legend, where they email, open LinkedIn or download the résumé.

FIRST VIEWPORT: Full-bleed live contour field inside an inset ink frame with ticked margins and the Bengaluru coordinates. Lower left: a bordered legend block with APIL THAPA in expanded uppercase (about 6rem), the one-line intro, a red "Explore the work" and an outlined "Résumé". Right half: the 95%, 10× and 70% spot heights on peaks, linked to their projects, with a dashed red trail from the legend to the first. Right margin: the altitude rail marking the sections.

FORM: Grounded list position 6 (topographic survey sheet), seed:ac33e564d265981d.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

### Raised lines
- From Labanotation: the experience timeline is drawn to exact scale; each role's length equals its real duration.
- From Bauhaus: colour rationed by role: red only for the active route and interactive state, blue for links, sepia for structure.
- From Nixie: every metric is a spot height in one fixed numeral format with tabular figures.
- From Deep dive: one altitude readout in the margin tracks scroll position through the page.
- Kept from Balanced forces (declined): annotations sit on leader lines pinned to what they describe.

### Signature interaction and motion
- Signature: the cursor raises a soft hill in the contour field and the lines bend around it; hovering or focusing a project draws its dashed red trail.
- Focal moment: on load the contours draw in from the index lines outward (about 900 ms), then the spot heights drop onto their peaks. The only choreographed sequence.
- Everything else: 150 to 300 ms state changes; the background field drifts very slowly.
