# Portfolio Redesign Implementation Plan

> **For agentic workers:** executed natively in one session (superpowers:executing-plans), with one independent review of the whole branch at the end. Anderson approved the design and asked to build on 2026-12-31, and asked for more detail in every step.

**Goal:** Replace the published site with the approved design: a home driven by the real dbt graph and eight projects told as a chain of reasoning, in Portuguese and English, light and dark.

**Architecture:** Each project page is a lazy chunk with typed bilingual content and one React figure per step, all reading the committed JSON. The current project pages stay, restyled, at `/projects/<slug>/report`, so no result or limitation is lost. Old routes become static redirect pages.

**Tech Stack:** React 19, TypeScript, Vite 8, Tailwind 3 (report pages), plain CSS (story pages), Playwright + axe, pytest.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-redesign-requirements.md` (what) and `2026-12-31-portfolio-redesign-design.md` (how).

## Global Constraints

- Palette, fonts and sizes from the design document. Red marks only what the text claims.
- Every number in copy or figures comes from `web/src/data/*.json` or has a copy test.
- No documented limitation is dropped. The report pages keep theirs verbatim.
- PT and EN carry the same content; TypeScript makes a missing half a build error.
- WCAG 2.2 AA; no horizontal scroll from 320 to 1920 px; CLS under 0.1.
- No slogans, no job-seeking message, no "Engenharia de dados e ML".
- Commits and PRs carry no AI attribution.

## Review Focus

- A shared link with `?leitura=detalhada` opens in the detailed reading, also after switching language.
- An old address (`/archive`, `/method`, `/collections/olist`, `/pt/...`) still lands somewhere useful, without JavaScript too.
- Touch and keyboard users can read every value a mouse user can.
- A figure at 320 px neither clips nor overlaps its labels.
- `/pt` and `/pt/` both mark the current page in the menu.

## Files

| Path | Responsibility |
|---|---|
| `web/src/story/types.ts` | `Story`, `Step`, `Fig`, `StoryModule` |
| `web/src/story/figures/kit.tsx` | Panel, Plot, bars, dumbbell, lines, legend, tooltip, data table |
| `web/src/story/projects/<slug>.tsx` | Content in both languages and the figures of one project |
| `web/src/story/snippets.json` | Repository code shown in the detailed reading, checked by pytest |
| `web/src/story/StoryPage.tsx` | Page shell, reading switch, steps, conclusion |
| `web/src/story/story.css` | Layout and figure styles |
| `web/src/home/lineageLayout.ts`, `LineageGraph.tsx`, `HomePage.tsx` | Graph positions, canvas, home |
| `web/src/pages/ReportPage.tsx` | The former `ProjectPage` |
| `web/scripts/spa-fallback.mjs` | Routes, metadata and redirect pages |

## Tasks

- [ ] **1. Base:** tokens, fonts, header, footer, routes, redirects, SEO shells. Test: `pytest test_seo_shells.py`, `npm run build`, `verify:dist`.
- [ ] **2. Figure kit and story page:** with one project (`route-or-period`) end to end. Test: `tests/story.spec.ts` covers the reading switch, one-step detail, the shared link, tooltips by focus and tables.
- [ ] **3. The other seven projects,** each with content in both languages, figures, tables and snippets. Test: `test_story_copy.py` compares the numbers in the copy with the JSON, and each snippet with its source file.
- [ ] **4. Home and about,** with the graph computed from `lineage.json`. Test: label collision for the eight projects at 1024, 1360 and 1600 px.
- [ ] **5. Report pages:** restyled, all current content kept. Test: existing copy tests stay green.
- [ ] **6. Measurement:** overflow, clipping and overlap from 320 to 1600 px, axe, line length, CLS.
- [ ] **7. Records:** ADR 0021 replacing 0020, DESIGN.md, README, AGENTS.md layout table.
- [ ] **8. Independent review** of the whole branch, fixes, PR with a preview for Anderson. Merge only after Anderson approves.
