---
name: graphic-design-system
description: >-
  Define and maintain the graphic design system for PLAY//GROUND, including colour
  systems, typography scales, asymmetrical layout rules, shape language, visual
  treatments, design tokens, and component styling principles. Activate during
  Phase 2 design after creative direction is approved, or whenever auditing visual
  consistency across sections.
---

# Graphic Design System — PLAY//GROUND

## Purpose

Translate the approved **PLAY//GROUND** creative direction into a rigorous, expressive 2D graphic design system that balances experimental visual boldness with structural consistency, legibility, and accessibility.

## When to Activate

Activate this skill when:
- Moving from approved Phase 1 creative direction into **Phase 2: Design System & Wireframes** (`02-DESIGN/`).
- Defining or refining colour roles, contrast pairs, typography pairings, type scales, spacing/grid systems, shape language, borders, textures, or graphic treatments.
- Authoring design tokens and component styling principles.
- Reviewing wireframes or Figma/Canva frames for visual consistency across sections.

Do **not** activate this skill before a creative direction is approved, or for writing final production app code.

## Detailed Workflow

### 1. Audit Approved Creative Direction
- Read `01-RESEARCH/CREATIVE-DIRECTION.md` and `01-RESEARCH/MOODBOARD.md`.
- Extract the approved visual principles, palette decisions, and typographic attitude.
- If Figma MCP is connected, inspect or align with the active Figma design file and token structure.

### 2. Establish the Colour System
- Start from the approved palette (initial reference: `#FF4D00` Orange, `#DFFF00` Lime, `#7038FF` Purple, `#FF4FA3` Pink, `#F5F0E8` Cream, `#171717` Dark; refine only if justified by Phase 1).
- Define **semantic roles**:
  - Primary canvas / surface tones (light & dark modes or section alternating grounds)
  - Primary and secondary ink tones
  - Accent hierarchy (hero energy, interactive affordance, highlight/sticker, contrast punctuation)
  - Border, stroke, and overlay tokens
- Verify **WCAG contrast compliance** (minimum 4.5:1 for body copy, 3:1 for large display text and UI graphics) and document explicitly which foreground/background pairs are **allowed** vs. **forbidden** (e.g., Lime `#DFFF00` on Cream `#F5F0E8` must never be used for text).

### 3. Build the Typography System (`02-DESIGN/TYPOGRAPHY.md`)
- Select complementary typefaces (e.g., an expressive/oversized display typeface paired with a sharp neo-grotesque or geometric sans for UI/body, plus an optional technical mono for labels, indices, and metadata).
- Define a fluid, dramatic **type scale** prioritizing oversized display headlines, tight display tracking/leading, and comfortable body readability.
- Specify kinetic typography rules: variable font axes (if used), split-line/character behaviour, max line lengths, and responsive scaling breakpoints.

### 4. Define Spacing, Grid & Asymmetrical Layout Rules (`02-DESIGN/WIREFRAMES.md`)
- Establish a base spacing scale (e.g., 4px/8px rhythm with generous macro section spacing).
- Design an expressive **asymmetrical grid system** (e.g., 12-column with intentional offset spans, poster-like framing, overlapping graphic layers, and deliberate negative space).
- Define section pacing rules so experimental compositions feel orchestrated rather than chaotic.
- Document wireframe structural plans for each key section/interactive poster.

### 5. Codify Graphic Language, Shape System & Surface Treatments
- Define the **shape language**: geometric primitives, cut-outs, organic blobs, framing strokes, sticker badges, and corner-radius rules (sharp vs. pill vs. irregular).
- Specify **borders, strokes, and textures**: hairline vs. chunky graphic borders, optional subtle paper/risograph grain or halftone overlays, and strict rules on shadows (e.g., flat graphic or hard offset shadows rather than muddy blurs, unless directed otherwise).

### 6. Author Design Tokens & Component Styling Principles (`02-DESIGN/DESIGN-SYSTEM.md`)
- Organize tokens in a clear three-layer architecture:
  1. **Primitive tokens** (raw hex colours, font families, raw dimensions)
  2. **Semantic tokens** (surface, ink, accent, border, elevation)
  3. **Component tokens** (buttons, interactive cards/posters, tags, nav bars, modal frames)
- Document component states (`default`, `hover`, `active`, `focus-visible`, `disabled`) so interactivity feels crisp and unmistakable.

## Rules & Constraints

- **Prioritize**: oversized typography, strong contrast, asymmetrical layouts, expressive composition, bold graphic elements, and strict readability/accessibility.
- **No decorative clutter**: Every graphic element, border, or texture must reinforce hierarchy or visual rhythm.
- **Contrast discipline**: Never pair low-contrast vibrant accents with light backgrounds for readable text; always document approved colour combinations.
- **Cross-section consistency**: Experimental sections may shift background polarity (e.g., Cream to Dark or Purple) while preserving shared typography scale, stroke weights, and spacing rhythm.
- **No premature code**: Keep deliverables in design documentation and token specifications (`02-DESIGN/`), not application builds.

## Quality-Control Checklist

- [ ] Palette includes primitive values, semantic roles, and an allowed/forbidden contrast pair matrix.
- [ ] All text/background pairs meet WCAG AA contrast requirements (4.5:1 body, 3:1 large display/UI).
- [ ] Typography system specifies font pairings, fallback stacks, fluid scale, line-height, letter-spacing, and kinetic usage guidelines.
- [ ] Layout system defines spacing tokens, asymmetrical grid rules, responsive breakpoints, and section rhythm.
- [ ] Shape language, stroke weights, corner radii, and surface/texture treatments are explicitly codified.
- [ ] Component styling principles cover interactive states including keyboard `focus-visible`.
- [ ] Design tokens are structured cleanly and ready for Phase 4 implementation.

## Expected Deliverables

- `02-DESIGN/DESIGN-SYSTEM.md` — Colour system, contrast matrix, spacing/layout rules, graphic language, design tokens, and component styling principles.
- `02-DESIGN/TYPOGRAPHY.md` — Typeface selection, pairing rationale, responsive type scale, hierarchy rules, and kinetic typography guidelines.
- `02-DESIGN/WIREFRAMES.md` — Section-by-section asymmetrical layout blueprints, visual hierarchy maps, and interactive poster compositions.
