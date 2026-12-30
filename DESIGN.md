---
name: "Applied Data Science — Operational Evidence Atlas"
description: "A quiet, exact, candid editorial evidence atlas for two data/ML engineering and reliability cases and a methodological archive."
colors:
  paper: "#f6f7f9"
  surface: "#ffffff"
  surface-2: "#eceff3"
  ink: "#14181d"
  ink-soft: "#3b4652"
  muted: "#586471"
  rule: "#dde1e6"
  grid: "#e4e8ec"
  brand: "#4a55d6"
  brand-strong: "#3a44b8"
  accent: "#a34a08"
  late: "#a34a08"
  danger: "#a4261a"
  ok: "#006d5b"
  chart-on-time: "#0072b2"
  chart-late: "#b45309"
  chart-non-delivery: "#5c6b7a"
  chart-null: "#006d5b"
  chart-alt: "#3b4652"
  chart-ref: "#6b7785"
  chart-accent: "#a34a08"
typography:
  display:
    fontFamily: "'Source Serif 4 Variable', 'Source Serif 4', Georgia, serif"
    fontSize: "3.4rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Source Serif 4 Variable', 'Source Serif 4', Georgia, serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Geist Variable', 'Geist', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Geist Variable', 'Geist', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0em"
  label-mono:
    fontFamily: "'Geist Mono Variable', 'Geist Mono', ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.08em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.body}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.brand}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "44px"
  badge-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
    typography: "{typography.label-mono}"
  evidence-plate:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Applied Data Science — Operational Evidence Atlas

## Overview

**Creative North Star: "Operational Evidence Atlas"**

Applied Data Science is a printed scientific atlas adapted for the web: cool drafting paper, graphite ink, thin rules, and evidence plates that carry both the finding and its limit in the same frame. It is an editorial instrument for reading evidence in two minutes and inspecting it for as long as needed.

The visual character is **quiet, exact, and candid**. Typography carries authority; colour does real semantic work instead of decorating; engineering proof sits after the narrative. The system must feel authored for an evidence-led engineering portfolio, not like a generic analytics dashboard or a marketing landing page.

Confirmed anti-references: SaaS dashboard card grids, neon terminal aesthetics, hype-driven landing pages, warm lifestyle-blog styling, gratuitous gradients or illustration, and any treatment that lets a status badge outrank the actual finding.

**Key Characteristics:**
- Cool paper ground with white evidence plates and graphite text.
- Source Serif 4 display for thesis and case titles; Geist for body and UI; Geist Mono for data, provenance and code.
- One accent per meaning: blueprint indigo for action, delay amber for lateness/caution, verified teal for pass/GO.
- Hairline rules and generous measure; one job per figure; redundant encoding for every status.
- Motion is restrained and switched off under `prefers-reduced-motion`.

## Colors

**Palette character:** Cool drafting paper, graphite ink, blueprint indigo, delay amber, and verified teal. The palette is restrained; neutrals carry most of the surface and colour appears only where it names a role.

### Primary
- **Blueprint Indigo** (#4a55d6): links, active navigation, primary buttons, focus rings and interactive emphasis. Hover/deep state is **Indigo Deep** (#3a44b8).

### Secondary
- **Delay Amber** (#a34a08; chart late mark #b45309): lateness, caution, episode highlighting and the primary limitation callout. Never decorative.
- **Verified Teal** (#006d5b): GO verdicts, verified evidence, pre-specified-null markers and positive status.

### Neutral
- **Cool Drafting Paper** (#f6f7f9): page ground.
- **Plate White** (#ffffff): evidence plates, cards, surfaces.
- **Recessed Plate** (#eceff3): secondary fields, tooltips, footnotes and inline code.
- **Graphite Ink** (#14181d): headings and primary text.
- **Soft Graphite** (#3b4652): body prose and secondary UI text.
- **Muted Slate** (#586471): metadata, captions and labels.
- **Rule Hairline** (#dde1e6): borders and dividers; grid #e4e8ec.
- **Danger Clay** (#a4261a): errors and destructive status.
- **Chart Slate** (#5c6b7a): non-delivery/missing series; **Chart Alt** #3b4652; **Chart Reference** #6b7785.

### Named Rules
**The Semantic Accent Rule.** Indigo means interaction; amber means lateness or caution; teal means verified/pass/GO. A colour that does not carry one of these meanings does not belong on the surface.

**The No-Colour-Only Rule.** Status is always encoded by shape, pattern or text in addition to colour (e.g. ● Go, ▲ Conditional, ◆ No-Go, ●/○ evidence states).

**The Dark Inversion Rule.** Dark mode keeps the same semantic roles using paper #0a0c0f, surface #0f1318, ink #e6e9ed, brand #9aa8ff, late #ffb454, ok #56b4e9 and the chart tokens #56b4e9 / #e69f00 / #8e9aa8 / #009e73; never reuse light hex values on dark surfaces.

## Typography

**Display / Body / Label-Mono Fonts:** Source Serif 4 Variable (display; fallback Source Serif 4, Georgia, serif), Geist Variable (body and UI; fallback Geist, system-ui, sans-serif), and Geist Mono Variable (data, code, provenance; fallback ui-monospace, SFMono-Regular, Menlo, monospace). Display carries editorial authority; Geist stays neutral and highly legible; Geist Mono is reserved for machine facts rather than eyebrows everywhere.

### Hierarchy
- **Display** (600, 2.2–3.4rem, line-height 1.05–1.06, tracking −0.03em): page thesis and case titles; max ~22–24ch, `text-wrap: balance`.
- **Headline** (600, 1.75–2rem, line-height 1.15–1.25, tracking −0.02em): section and chapter headings.
- **Title** (600, 1.125–1.25rem, line-height 1.35, tracking −0.01em): plate titles and card headings.
- **Body** (400, 1.0625rem / 17px, line-height 1.75): long-form prose; max 70ch (`max-w-prose`), `text-wrap: pretty`.
- **UI / controls** (Geist, 0.875–0.95rem, weight 500–600): navigation, buttons, form controls.
- **Label / Mono** (Geist Mono, 10–11px minimum for metadata, tracking 0.08–0.14em): provenance badges, table headers, axes and code. Essential content never drops below 11px; chart labels target 11–12px.

### Named Rules
**The One Measure Rule.** Case prose is capped at 70ch; headings are capped near 24ch; use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.

**The Tabular Numbers Rule.** Numbers in tables, stats, axes and confidence intervals use `font-variant-numeric: tabular-nums`.

**The 11px Floor Rule.** Chart marks, captions and metadata render at 11–12px minimum; never scale a wide SVG down until its labels become illegible.

## Layout

The site uses a quiet editorial atlas grid within a 75rem (`max-w-site`) container, with 16px mobile / 24–32px desktop gutters. A fixed desktop sidebar is 16rem wide (4.25rem collapsed); content scrolls in a single main column with an optional sticky table of contents (13rem) on case pages.

- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px.
- Density: comfortable default; compact mode scales the root font size to 14.5px, so new sizing should prefer rem/tokens over fixed pixels.
- Spacing rhythm: 4px baseline; 8/16/24/32/48px steps; generous separation above sections and tight grouping inside evidence units.
- Alignment: left aligned, asymmetric editorial grid on collection/case headers (context column plus evidence column); never center body prose.

### Named Rules
**The Narrative-Before-Chrome Rule.** Home and case pages lead with the thesis, decision and evidence; engineering proof and navigation chrome follow the narrative rather than preceding it.

**The One-Figure-Job Rule.** Each figure answers one question; a case has one lead figure, with supporting evidence behind progressive disclosure.

**The Mobile-First Figure Rule.** On narrow screens charts use their own responsive layout or horizontal alternatives; tables become stacked cards or focusable scroll regions with a sticky first column and an explicit caption.

## Elevation & Depth

Elevation is tonal first: page paper, white plates, recessed surface-2 fields, then a subtle ambient shadow on primary plates. Controls and metadata are flat; nothing floats unnecessarily.

**Shadow Vocabulary**
- **Plate Ambient** (`0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -16px rgb(15 23 42 / 0.18)`): primary evidence plates and major cards only.
- **Tooltip Lift** (`0 8px 24px -16px rgb(15 23 42 / 0.35)`): chart tooltips and transient overlays.

### Named Rules
**The Plate Rule.** Only evidence plates receive the ambient shadow; secondary surfaces use border, spacing and tonal contrast.

**The Flat-Control Rule.** Buttons, inputs, tabs and metadata badges do not receive drop shadows (except the active tab's subtle inset/raised state inside its segmented control).

## Shapes

Shapes are soft but restrained and consistent: 12px (`rounded-xl`) for primary plates and cards, 8px (`rounded-lg`) for inner panels and chart containers, 6px (`rounded-md`) for buttons and controls, 4px (`rounded`) for small code/source tags, and full pills for badges and status chips.

- Borders are 1px hairlines in `--rule`; emphasis borders use the semantic colour at full or sufficiently opaque strength.
- No clip-path decorative polygons, no oversized radii on data plates, no mixed radius languages inside one component.
- Focus ring: 2px solid `--brand` with 3px offset; never remove outline without an equivalent visible focus state.

### Named Rules
**The Consistent-Corner Rule.** Same role, same radius: plates 12px, inner panels 8px, controls 6px, pills full.

**The Hairline Rule.** Structure is communicated by spacing and a one-pixel rule before it is communicated by a heavier border or shadow.

## Components

**Buttons** are Geist semibold, rounded-md (6px), 44px minimum height for small/default, 48px large, and 44×44px icon controls. Primary is indigo with paper text and deep-indigo hover; secondary is white with hairline border and surface-2 hover; outline is indigo border/text with indigo fill on hover; ghost is text-only with surface-2 hover; link is underlined indigo. All states include hover, visible focus-visible ring, disabled 50% opacity and pointer-events disabled. Touch targets reach 44px on interactive controls.

**Badges and evidence status** are mono 10–11px uppercase pills with 1px border, 2px×10px padding and redundant shape/text. Evidence status badges are metadata: they never replace the headline claim. Avoid decorative variants beyond the semantic set (default/outline/muted/accent/late).

**Evidence plates / ChartFrame** are white 12px-radius plates with a 1px rule and plate ambient shadow. Each carries: a title as a claim, a one-line definition/subtitle, the data mark, an optional limitation/footnote, and a source note separated by a hairline. The mark itself, never an interactive wrapper or tabs/list, may carry the image role; interactive controls stay outside and expose a data table/summary alternative.

**Navigation** uses a fixed desktop sidebar (brand title, search trigger with Ctrl K, grouped collection/study links, language/theme/density/collapse controls) and a mobile sticky top bar with a full-screen sheet. Active items use a quiet surface-2 fill plus an indigo indicator; hover increases text contrast. Skip link is first in the tab order. Command palette and mobile sheet must trap focus, restore focus to the trigger, support Escape and lock background scroll.

**Data tables** use Geist with mono uppercase headers, hairline separators, left-aligned text, tabular numerals and a caption. On narrow screens tables either transform to labelled cards or live in a keyboard-focusable scroll region with a sticky first column and visible scroll affordance.

**Tabs** are a segmented control with a hairline-bordered surface-2 container, 8px radius, active tab in white with a subtle shadow, and roving tabindex with arrow/Home/End keys. Tabs sit outside any `role="img"` wrapper.

**Charts** use the semantic chart tokens, Recharts with `isAnimationActive={false}` and `initialDimension` to prevent layout shift; direct labels and redundant shapes; hover/focus details available in a table/`<details>` fallback. Axis ticks are 11–12px; no dual-axis distortion or decorative gauges.

**Interactive simulator** is a flat panel, not an image: labelled sliders with `aria-valuetext` and associated descriptions, preset buttons at least 44px high, a verdict panel where only the verdict sentence is `aria-live="polite"`, and explicit separation between single-slot batch semantics and interactive chatbot SLA semantics.

## Do's and Don'ts

### Do:
- Do use semantic CSS variables and RGB-channel tokens so opacity utilities (`bg-late/10`, `ring-brand/30`, `border-brand/50`) generate real CSS.
- Do pair every colour-coded status with text and/or shape.
- Do derive visible numbers, chart descriptions and labels from committed JSON/content, never hardcoded fallbacks.
- Do keep English and Portuguese structurally and numerically in parity.
- Do respect `prefers-reduced-motion` and keep content visible by default.
- Do make focus visible on every interactive control and preserve logical heading hierarchy (`h1` → `h2` → `h3`).

### Don't:
- Don't use amber or teal decoratively; they carry lateness/caution and verified/GO meanings.
- Don't place `role="img"` around tabs, lists, sliders or other interactive content.
- Don't use 8.5–10px chart labels or 32–36px touch targets for essential controls.
- Don't present badges, pills, tracked mono eyebrows or shadows as decoration; structure must encode information.
- Don't add generic SaaS card grids, gradient text, glassmorphism, neon terminal styling or autonomous carousels.
- Don't let a dark-mode or compact-density state rely on hardcoded pixels that fail to scale.
- Don't ship a number in copy that is not traceable to a committed artifact, script or JSON export.
