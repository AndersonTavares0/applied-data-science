---
name: "Applied Data Science"
description: "Concrete grey, near-black ink and one red. The dbt graph is the identity; the red line of the graph runs through every project."
colors:
  paper: "#D3D5D1"
  panel: "#E3E5E1"
  raised: "#C6C9C4"
  ink: "#151715"
  soft: "#444944"
  neutral-mark: "#6B716C"
  rule: "#B3B7B2"
  finding: "#A81707"
  dark-paper: "#151715"
  dark-panel: "#1E211E"
  dark-ink: "#E8EAE6"
  dark-soft: "#AEB3AD"
  dark-neutral-mark: "#7C827C"
  dark-finding: "#FF6650"
typography:
  text:
    fontFamily: "'Familjen Grotesk Variable', system-ui, sans-serif"
    fontSize: "16px"
    lineHeight: 1.6
  data:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace"
    fontSize: "13px"
---

# Design

Requirements and how each is checked: [`docs/superpowers/specs/2026-12-31-portfolio-redesign-requirements.md`](docs/superpowers/specs/2026-12-31-portfolio-redesign-requirements.md). The tokens live in `web/src/index.css`; the styles of the pages in `web/src/story/story.css`.

## Rules

1. **Red is the finding.** It marks what the text of the step claims, the path of the data and nothing else. Links, buttons and active states use ink.
2. **One thing, one colour.** If the GPU is black in the first figure of a project, it is black in all of them.
3. **Sizes:** 13, 14, 16, 18, 22 and 32 px, plus 12 px for the labels of the graph. Nothing larger.
4. **Lines of text stay under 75 characters.** In this typeface that is about `58ch`.
5. **Use the whole screen.** The page is up to `120rem` wide. From 1500 px on, extra width goes to a third column of text, to the figures and to the graph, never to longer lines.
6. **No empty space without a job.** A step is text beside figure, or full width when its chart or controls need it. In the detailed reading of a side-by-side step, the calculation sits with the explanation and the notes follow the figure and table. The code has the width of the whole step.
7. **Every figure** has a title, the unit, a table with its numbers and links to the data and the code. Invented examples say so.
8. **Bars start at zero, one axis per chart,** labels on the marks before a legend.
9. **Never name a colour other than red in the copy.** Ink and greys swap in the dark theme.
10. **Motion shows where something comes from:** the graph draws once, then only the path of the chosen project moves, with a pause button. In a project, each figure is drawn the first time it is on screen, in the order it is read: lines left to right, bars from zero, pipeline stages one after the other. The red chain between the steps fills as the page is read. Nothing moves only to decorate, the step's text never waits, and reduced motion shows everything finished.

## Pieces

- **Graph** (`web/src/home/`): positions computed from `lineage.json`. The pipeline project lights all of it, because CI rebuilds every table.
- **Step** (`web/src/story/StoryPage.tsx`): question, text, finding, "explain this step", panel. A red line links the steps, like the path in the graph.
- **Panel and figure kit** (`web/src/story/figures/kit.tsx`): bars, dumbbell, lines, squares, slider, choice, tooltip, table.
- **Conclusion:** the only dark block of a page.
- **Technical report** (`web/src/pages/ReportPage.tsx`): the summary sits beside the opening on desktop. The question, motivation and scope share a row on wide screens. Longer reference sections use readable text columns. The figures use Recharts.

## Avoid

Dashboard cards, gradients, neon on black, badges larger than the result, a big name, slogans, repeated numbers.
