---
name: motion-design
description: >-
  Define and enforce professional 2D motion-design principles, animation
  specifications, easing systems, kinetic typography choreography, scroll-linked
  motion, and interactive behaviours for PLAY//GROUND. Activate when planning
  motion direction, authoring animation specs, or auditing motion quality and
  accessibility.
---

# Motion Design Principles — PLAY//GROUND

## Purpose

Direct expressive, purposeful, and technically refined 2D motion design for **PLAY//GROUND**. Every animation must serve a clear communicative, spatial, or playful interactive purpose—never arbitrary movement.

## When to Activate

Activate this skill when:
- Establishing the project's motion direction, easing library, and timing system during Phase 2.
- Specifying kinetic typography, morphing shapes, scroll-triggered choreography, parallax depth, interactive poster behaviours, or page/section transitions.
- Reviewing animations for timing discipline, visual hierarchy, performance, or usability/accessibility (`prefers-reduced-motion`).

Do **not** activate this skill to write premature application code before motion specifications are documented and approved.

## Core 2D Motion Principles to Apply

1. **Timing & Spacing**: Use deliberate duration tiers (micro-interaction `120–220ms`, UI transition `260–420ms`, expressive hero/poster choreography `500–900ms`) and spacing curves that give objects believable weight.
2. **Easing Curves**: Define a disciplined, reusable set of curves (e.g., crisp deceleration for entrances, quick acceleration for exits, controlled elastic/back overshoot for playful accents) rather than ad-hoc random curves.
3. **Anticipation**: Use subtle wind-up (scale dip, slight counter-shift) before bold launches or morphs so motion feels intentional.
4. **Follow-Through & Overshoot**: Allow expressive graphic elements to settle slightly past their target before resting, scaled to their visual mass.
5. **Squash & Stretch**: Apply restrained, volume-preserving deformation to playful geometric objects on impact, drag, or click.
6. **Staggering**: Cascade related elements (letters, poster layers, cards) with tight, rhythmic offsets (`25–60ms`) to guide the eye without making users wait.
7. **Morphing**: Transition shapes smoothly between intentional graphic states with matched geometry and clear visual continuity.
8. **Kinetic Typography**: Animate scale, position, masking, weight, or split-line rhythm so typography acts as a visual performer while staying legible.
9. **Motion Hierarchy**: Designate one primary focal motion per viewport moment; secondary and ambient motions must stay subordinate.
10. **Looping Animations**: Keep ambient loops seamless, slow, and non-fatiguing; never compete with primary reading or controls.
11. **Scroll-Based Motion**: Tie scroll triggers and scrubbed parallax to clear narrative beats—never hijack native scrolling or trap the user.
12. **Interactive Motion**: Provide immediate, tactile cursor/pointer/hover/click feedback that rewards curiosity and exploration.

## Detailed Workflow

### 1. Define the Motion Rationale
- Before designing any animation, answer: **Why does this animation exist?** (e.g., direct attention, explain spatial relationship, reward interaction, express PLAY//GROUND's playful graphic identity).
- If an animation has no clear purpose, cut it.

### 2. Establish the Global Motion System
- Define PLAY//GROUND's canonical **duration tokens**, **easing tokens** (exact cubic-bezier / spring parameters), **stagger intervals**, and **reduced-motion fallbacks**.
- Align motion temperament with the approved creative direction in `01-RESEARCH/CREATIVE-DIRECTION.md`.

### 3. Document Every Major Animation Specification
For every major animation or interactive experiment, document a complete spec block containing:
- **Name & ID** (e.g., `ANIM-HERO-01`)
- **Purpose**: Why it exists
- **Trigger**: Page load, scroll threshold/scrub, hover, click, drag, or idle loop
- **Duration**: Exact ms or scroll distance
- **Easing**: Named token + curve definition
- **Start State**: Exact transform, opacity, clip-path, or SVG path state
- **End State**: Exact resting or target state
- **Interaction Behaviour**: Interruptibility, reverse behaviour, hover/focus response, mobile/touch adaptation
- **Reduced-Motion Fallback**: How it degrades gracefully under `prefers-reduced-motion: reduce`

### 4. Performance & Accessibility Audit
- Restrict continuous/high-frequency animations to GPU-composited properties (`transform`, `opacity`, `clip-path`, lightweight SVG transforms) to maintain smooth 60fps performance.
- Verify no animation obscures controls, delays core content readability, or induces motion sickness (avoid rapid flashing, aggressive zoom loops, or full-screen disorienting parallax).

## Rules & Constraints

**Strictly avoid:**
- Random or unmotivated movement
- Excessive, cartoonish bouncing across unrelated UI elements
- Unnecessary animation that slows user interaction
- Inconsistent easing curves between sibling components
- Motion that distracts from content or compromises usability
- Uninterruptible animations that ignore user input
- Missing `prefers-reduced-motion` fallbacks

## Quality-Control Checklist

- [ ] Every proposed animation has a documented purpose explaining why it exists.
- [ ] A unified set of duration and easing tokens is defined and reused consistently.
- [ ] Every major animation specifies: **Trigger, Duration, Easing, Start State, End State, and Interaction Behaviour**.
- [ ] Motion hierarchy ensures only one primary focal animation dominates each viewport moment.
- [ ] Scroll-driven animations preserve natural scrolling and remain legible on mobile/touch devices.
- [ ] GPU-friendly properties are prioritized for 60fps performance.
- [ ] `prefers-reduced-motion` fallbacks are explicitly specified for every animated sequence.

## Expected Deliverables

- Motion principles & global timing/easing token specification (integrated into `02-DESIGN/DESIGN-SYSTEM.md` or dedicated motion spec section).
- Animation direction & choreography map aligned with `02-DESIGN/WIREFRAMES.md`.
- Complete per-animation specification tables (Trigger, Duration, Easing, Start/End states, Interaction behaviour).
- Interaction guidelines & curated animation reference library.
