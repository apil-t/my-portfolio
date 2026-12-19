---
name: Apil Thapa
description: A living topographic survey sheet of one engineer's terrain.
colors:
  map-paper: "#e9ede6"
  legend-paper: "#f1f4ee"
  survey-ink: "#1b201c"
  ink-soft: "#39403b"
  ink-muted: "#565e58"
  contour-sepia: "#9c6a3c"
  relief-green: "#c3d4b8"
  glacier-blue: "#2a6290"
  survey-red: "#c13a28"
  survey-red-deep: "#9f2e1f"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(3rem, 7.2vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 5vw, 3.75rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 125"
  spot-height:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 750
    lineHeight: 1.2
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "0.07em"
  measure:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1
rounded:
  none: "0px"
  station: "50%"
spacing:
  frame: "14px"
  frame-mobile: "8px"
  header: "60px"
  section: "clamp(88px, 12vw, 168px)"
  container: "1120px"
components:
  button-route:
    backgroundColor: "{colors.survey-red}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-route-hover:
    backgroundColor: "{colors.survey-red-deep}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.survey-ink}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-outline-hover:
    backgroundColor: "{colors.survey-ink}"
    textColor: "{colors.map-paper}"
  tag:
    backgroundColor: "{colors.map-paper}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "5px 8px 4px"
  legend-panel:
    backgroundColor: "{colors.legend-paper}"
    textColor: "{colors.survey-ink}"
    rounded: "{rounded.none}"
    padding: "28px"
  text-link:
    textColor: "{colors.glacier-blue}"
  text-link-hover:
    textColor: "{colors.survey-red}"
---

# Design System: Apil Thapa

## Overview

**Creative North Star: "The Survey Sheet"**

The site is a printed topographic survey sheet that happens to be alive. A WebGL contour field fills the viewport behind every section, sepia lines with a heavier index contour every fifth line, and it rises gently under the cursor and under each spot-height triangle. Everything else is map furniture: an inset ink frame with ticked margins and coordinates, legend boxes with full ink borders, spot heights with leader lines, dashed red trails, and an altitude rail that reads scroll position as elevation.

The sheet is cool and daylit, never cream and never dark. Colour is rationed by role the way a cartographer rations ink: sepia for terrain structure, black for the frame and type, glacier blue for links, survey red only for the active route and interactive state. Motion is the terrain breathing, not decoration competing with the work; the only choreographed sequence is the opening draw-in of contours followed by the spot heights dropping onto their peaks.

It rejects the dark-navy developer portfolio with a glowing aurora and a card grid, the generic template look, and anything flashy enough to distract from the work.

**Key Characteristics:**
- Living contour field behind the whole page; text sits on legend panels or paper knockouts, never on raw lines.
- Square, ink-bordered forms; the only circle is a trail station.
- Expanded uppercase Archivo for sheet titles, normal-width Archivo for prose, JetBrains Mono for coordinates, scales and durations.
- Every metric is a spot height: triangle, tabular numeral, leader-lined label.
- Red means "route or interaction", nowhere else.

## Colors

A cool map-paper palette with black ink, sepia terrain and two rationed signal colours.

### Primary
- **Survey Red** (#c13a28): the active route. Primary action fill, dashed trails, nav active underline, altitude marker and readout, hover state of spot marks and pipeline stations, focus ring, text selection, copy error text.
- **Survey Red Deep** (#9f2e1f): hover fill of the primary action only.

### Secondary
- **Glacier Blue** (#2a6290): inline text links and the research link at rest. Hover turns them red.

### Tertiary
- **Contour Sepia** (#9c6a3c): terrain structure. Contour lines in the field, the resting dashed pipeline trail, role-highlight triangles. Never text.
- **Relief Green** (#c3d4b8): the field's high-ground tint above the upper contours, at 30% at most.

### Neutral
- **Map Paper** (#e9ede6): page ground, sheet frame band, header, knockouts, ink-inverted text. Overlaid by a faint fixed radial lift (#dde6d6) at upper right.
- **Legend Paper** (#f1f4ee): legend panels (as `--panel` at 93% opacity; the hero legend uses it solid).
- **Survey Ink** (#1b201c): type, frame rule, every border, inverted button fills, current timeline segment.
- **Ink Soft** (#39403b): body prose and secondary copy.
- **Ink Muted** (#565e58): metadata: dates, locations, legend-key terms, spot-height captions.
- **Hairline** (rgb(27 32 28 / 0.22)): dividers inside legends and tag borders.

### Named Rules
**The Rationed Red Rule.** Survey red marks the route and interactive state only. If a red element is neither the primary action, a trail, the current position, nor a hover or focus state, it is wrong.

**The Map Paper Rule.** The ground is cool grey-green paper (#e9ede6). Never cream, never dark mode.

## Typography

**Display / Body Font:** Archivo (variable, with the width axis), fallback system-ui. Expanded (125% width) and uppercase it is the sheet title; at 112% it sets headings and numerals; at normal width it carries prose.
**Measure Font:** JetBrains Mono, fallback ui-monospace. Reserved for coordinates, scale ticks, durations, dates and the altitude readout.

### Hierarchy
- **Display** (800, clamp(3rem, 7.2vw, 6rem), 0.9, -0.01em, 125% width, uppercase, max 6ch): the name in the hero legend only. The contact heading reuses the same voice at clamp(2.5rem, 7vw, 5.5rem).
- **Headline** (800, clamp(2.125rem, 5vw, 3.75rem), 0.95, 125% width, uppercase, balanced): section headings.
- **Spot Height** (800, 2.5rem, 1, 112% width, tabular figures; hero spots clamp(2rem, 3.2vw, 2.75rem)): every metric and award count.
- **Title** (750, 1.375rem to 1.5rem, 1.15 to 1.2, 112% width): project names, employer, role titles, skills heading. About lead scales it to clamp(1.5rem, 2.6vw, 2.125rem).
- **Body** (400, 1.0625rem, 1.6, max 60 to 70ch): prose in Ink Soft.
- **Label** (650 to 700, 0.6875rem to 0.8125rem, 0.07em to 0.1em, uppercase): nav links, tags, skill categories, legend-key terms. Always naming a value beside it, never floating above a heading.
- **Measure** (JetBrains Mono 500, 10px to 0.8125rem): frame coordinates, scale ticks, durations, role dates, altitude readout.

### Named Rules
**The Mono Means Measured Rule.** JetBrains Mono appears only on things a surveyor would measure: coordinates, dates, durations, scale ticks, elevation. Never prose, never buttons.

## Layout

- **Sheet frame:** a fixed inset border of map paper (14px; 8px under 720px) with a 1px inner ink rule, tick marks every 120px along the bottom and 100px down both sides, and coordinates (12°58′N, 77°35′E) set into the bottom band on desktop.
- **Header:** fixed inside the frame, 60px (54px under 720px), map-paper fill with a 1px ink bottom rule.
- **Container:** min(100% minus twice the gutter, 1120px); gutter is the frame plus clamp(16px, 4.5vw, 64px).
- **Section rhythm:** clamp(88px, 12vw, 168px) block padding; heading block clamps 32px to 56px below.
- **Grids:** project entries 190px / fluid / 300px; experience 300px sticky employer legend / fluid; skills 200px / fluid; about 1.25fr / 1fr. All collapse to one column under 900px (skills under 640px).
- **Breakpoints:** 480, 640, 720, 900, 960 (hero map layout), 1360 (altitude rail appears).
- **Hero:** full small-viewport height, legend anchored lower left (max 620px, 46vw at 960+), spot heights absolutely placed on the map at 960+, stacked and staggered above the legend below that.

## Elevation & Depth

The sheet is flat. Depth comes from the contour field beneath and from paper laid over it, never from drop shadows.

**Shadow Vocabulary** (all `box-shadow` here is structural, none ambient):
- `inset 0 0 0 1px var(--ink)`: the frame's inner rule.
- `0 0 0 clamp(12px, 2vw, 24px)` of map paper at 88%: the knockout halo that extends paper ground around text on the open map.
- `inset 1.5px 0 0 var(--ink)`: divider between timeline scale segments.
- Text halo `0 0 2px, 0 0 5px, 0 0 9px` of map paper: lifts headings, list text and readouts off the contours.

### Named Rules
**The Paper Over Terrain Rule.** Copy never sits directly on contour lines: it sits in a legend panel, on a knockout, or behind the paper halo.

## Shapes

Square corners everywhere (0px). Borders are full ink rules at 1.5px for legend panels, buttons, copy and contact links, the monogram and the scale bar; 1px ink for section rules and role headers; hairline for internal dividers and tags. The recurring marks are the spot-height triangle (18 by 16, filled ink, red on hover), the small sepia triangle bullet in role highlights, the dashed trail (7/6 dash in the hero, 2px dashed in pipelines, 5/4 in the map key), and the circular trail station (14px, 2px ink ring).

## Components

### Buttons
Survey-grade, rectangular, bordered. 48px tall, 0 20px padding, 650 weight, 1.5px border, arrow icon with 10px gap.
- **Route (primary):** survey red fill and border, white text; hover deepens to #9f2e1f. One per view.
- **Outline:** transparent with ink border; hover inverts to ink fill and paper text. The arrow nudges 2px on hover.
- **Copy button and contact links:** the outline pattern at 40px and 44px heights.

### Legend Panel
The sheet's legend box: legend paper (93%), 1.5px ink border, square, 28px to 36px padding. Holds the hero intro, project gazetteer, employer, skills, research, contact. Internal dividers are hairlines.

### Spot Height (signature)
Triangle mark, tabular numeral, and a caption joined to the triangle by an L-shaped leader line. Each mark raises a hill in the contour field beneath it. Hover or focus turns triangle and numeral red and lifts the triangle 3px.

### Peak Entry
A project row in the gazetteer: spot height, body (title, prose, tags, optional paper link), and a three-station pipeline trail. Hovering or focusing the entry turns the sepia dashed trail and all stations red, the stations staggered 90ms apart.

### Timeline Scale
A 56px bordered bar with segments sized to true role duration, hatched at 135 degrees; the current role is solid ink with paper text. Mono durations hide when a segment is under 52px. Mono year ticks below.

### Navigation and Altitude Rail
Uppercase label links; hover and current section turn red with a 2px red underline scaling in from the left. At 1360px and wider a 1px ink rail in the right margin carries section stops and a red marker with a mono readout tracking scroll.

### Tags
Square, hairline border, map paper at 80%, uppercase label type in Ink Soft.

### Links
Glacier blue, 650 weight, 1px underline offset 4px; hover turns red. The email link is a 2px-underlined title-weight variant in ink.

## Do's and Don'ts

### Do:
- **Do** keep the ground at map paper (#e9ede6) with the contour field visible behind every section.
- **Do** set metrics as spot heights: triangle, Archivo 800 at 112% width with tabular figures, leader-lined caption.
- **Do** put copy in a legend panel, a knockout, or behind the paper halo.
- **Do** use 1.5px ink borders and square corners for panels and controls.
- **Do** keep state changes between 150ms and 300ms on the shared ease (cubic-bezier(0.22, 1, 0.36, 1)), and keep the field static and fully drawn under reduced motion.
- **Do** draw timelines to true scale.

### Don't:
- **Don't** use survey red (#c13a28) for anything except the route, the current position, and hover, focus or error states.
- **Don't** set prose, buttons or headings in JetBrains Mono.
- **Don't** add drop shadows, rounded cards, gradients on panels, or glow; the only box-shadows are the structural rules and knockouts above.
- **Don't** add a dark theme, cream paper, a glowing aurora, or a card grid.
- **Don't** add uppercase eyebrow labels above headings; uppercase labels only name a value beside them.
- **Don't** add a second choreographed sequence beyond the opening contour draw and spot drop.
