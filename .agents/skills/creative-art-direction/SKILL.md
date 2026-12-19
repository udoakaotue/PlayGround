---
name: creative-art-direction
description: >-
  Conduct creative art direction research, reference analysis, moodboard curation,
  and concept exploration for PLAY//GROUND. Activate during Phase 1 research,
  when exploring visual directions, analyzing contemporary experimental websites
  and graphic/motion-design studios, or defining visual principles before design
  system work begins.
---

# Creative Art Direction — PLAY//GROUND

## Purpose

Establish a bold, original, and coherent visual direction for **PLAY//GROUND** (an experimental 2D interactive motion-design website) grounded in real, verifiable contemporary graphic design, kinetic typography, experimental web design, and digital art references.

## When to Activate

Activate this skill when:
- Starting **Phase 1: Creative Research** (`01-RESEARCH/`).
- Auditing contemporary experimental websites, graphic design studios, motion designers, or digital art installations.
- Building or refining moodboards, reference analyses, or visual principles.
- Exploring multiple creative directions before committing to a single visual direction.
- Reviewing whether a proposed design concept feels derivative, generic, or misaligned with PLAY//GROUND's experimental identity.

Do **not** activate this skill to write application code, finalize CSS design tokens, or produce final SVG/raster assets.

## Detailed Workflow

### 1. Define the Research Scope
- Anchor exploration in PLAY//GROUND's core creative pillars: bold, experimental, expressive, playful, graphic, visually unconventional, and strongly art-directed.
- Treat the starting colour palette (`#FF4D00` Orange, `#DFFF00` Lime, `#7038FF` Purple, `#FF4FA3` Pink, `#F5F0E8` Cream, `#171717` Dark) as an initial hypothesis—test whether it should be kept, tightened, shifted, or rebalanced based on real references.
- Target at least four reference categories:
  1. Experimental interactive websites & creative coding showcases
  2. Contemporary graphic design & poster studios (Swiss/neo-grotesque, brutalist, kinetic print)
  3. 2D motion-design studios & kinetic typography reels
  4. Digital art installations & interactive editorial experiences

### 2. Research & Document Real References
- Inspect real, accessible websites, studio portfolios, and motion-design works using web search or browser tools where permitted.
- For every reference recorded in `01-RESEARCH/REFERENCES.md`, document:
  - **Title / Studio / Creator** and **verified URL**
  - **Screenshot or visual capture** (only where permitted and actually inspected)
  - **Layout & Composition analysis**: grid breaks, asymmetry, framing, negative space, scale shifts
  - **Typography & Hierarchy analysis**: display vs. body contrast, kinetic behaviour, layering
  - **Colour & Surface analysis**: contrast ratios, dominant/accent balance, texture/grain/flatness
  - **Motion & Interaction notes**: transitions, scroll choreography, cursor/hover responses
  - **Why it works** and **how to translate the principle** without copying the execution

### 3. Curate the Moodboard
- Synthesize recurring visual patterns, colour tensions, typographic pairings, shape vocabularies, and compositional rhythms in `01-RESEARCH/MOODBOARD.md`.
- Group moodboard entries by theme (e.g., *Kinetic Poster Energy*, *Tactile Print vs. Digital Vector*, *Playful Geometric Tension*, *Micro-Interaction Delight*).
- Explicitly call out **anti-references** (clichés and patterns to avoid, such as generic SaaS gradients, predictable bento grids, or meaningless floating blobs).

### 4. Develop Three Distinct Visual Directions
- Before recommending a final direction, develop **at least three genuinely distinct visual directions** in `01-RESEARCH/CREATIVE-DIRECTION.md`.
- Each direction must differ meaningfully in art direction, visual metaphor, typographic attitude, colour balance, shape language, and motion personality—not merely minor palette swaps.
- For each direction, define:
  - Concept name & one-sentence thesis
  - Visual & typographic attitude
  - Palette balance (primary surface, ink, and accent hierarchy)
  - Graphic & geometric vocabulary
  - Motion temperament (e.g., snappy mechanical, elastic playful, editorial kinetic)
  - Strengths, risks, and best-fit interactive experiments

### 5. Recommend the Final Direction & Visual Principles
- Compare the three directions against PLAY//GROUND's goals (experimental impact, 2D motion expressiveness, technical feasibility, readability, and distinctiveness).
- Recommend one primary direction (or a clearly justified synthesis) and codify **5–7 actionable Visual Principles** that Phase 2 (`graphic-design-system`, `svg-illustration`, `motion-design`) will enforce.
- Pause for user review and approval before advancing to Phase 2.

## Rules & Constraints

- **No fabricated references**: Never invent URLs, studio names, projects, or descriptions of sites you have not actually accessed or verified.
- **No direct copying**: Extract underlying compositional, typographic, or motion principles—never clone a reference's layout, illustration, or branding.
- **Minimum three directions**: Never lock in a single creative direction without presenting at least three distinct alternatives first.
- **Evidence over adjectives**: Replace vague praise ("cool", "modern", "clean") with concrete visual analysis (grid ratios, contrast jumps, pacing, hierarchy).
- **Respect permissions**: Only capture or store screenshots where permitted.

## Quality-Control Checklist

- [ ] Every reference in `01-RESEARCH/REFERENCES.md` has a verified URL and was genuinely inspected.
- [ ] Each reference includes concrete analysis of layout, typography, colour, motion, and why it is effective.
- [ ] Clear distinction is documented between inspiration and copying.
- [ ] `01-RESEARCH/MOODBOARD.md` groups real visual patterns and includes explicit anti-references.
- [ ] `01-RESEARCH/CREATIVE-DIRECTION.md` presents **at least 3 distinct visual directions**.
- [ ] Palette refinements (or confirmation of the starting palette) are justified by research.
- [ ] 5–7 concrete Visual Principles are defined and ready to hand off to Phase 2.
- [ ] A clear final recommendation is presented for user approval.

## Expected Deliverables

- `01-RESEARCH/REFERENCES.md` — Structured reference analysis with verified URLs and visual breakdowns.
- `01-RESEARCH/MOODBOARD.md` — Curated thematic moodboard, visual pattern synthesis, and anti-references.
- `01-RESEARCH/CREATIVE-DIRECTION.md` — Three distinct visual directions, comparison matrix, visual principles, and final recommended direction.
