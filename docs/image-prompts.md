# Project cover prompts

Five covers for the **Selected Work** section. They appear as a floating preview
when hovering a project on desktop, and inline above each project on phones.

## How to generate

1. Open **one** ChatGPT chat and paste the **Series style** block first, then
   each project prompt one at a time in the same chat. Keeping them in one chat
   keeps the five images consistent.
2. Ask for **landscape, 1536 × 1024**.
3. If an image comes back with any text, letters or colour, reply:
   *"Same image, but remove all text and make it fully monochrome."*
4. Save each as PNG with the file name shown (e.g. `agents.png`) and send them over.
   They get converted to compressed WebP in `public/covers/<name>.webp`.

---

## Series style (paste first, applies to all five)

```
I'm going to ask you for a series of 5 images for my portfolio website. Every image must follow this style exactly:

STYLE
- Minimal abstract 3D render, studio product-shot quality.
- Strictly monochrome: charcoal, graphite and soft greys only. No colour at all, no blue or purple tints.
- Matte ceramic and brushed-metal materials, with occasional frosted glass.
- Soft diffused key light from the upper left, gentle falloff, soft contact shadows.
- Background: deep charcoal (#1c1c1b) with a very subtle vignette. Seamless, no horizon line.
- One central subject, centred, with generous empty space around it (subject fills about 50% of the frame).
- Calm, precise, premium, editorial, like an architecture magazine or a high-end tech brand.

NEVER INCLUDE
- Text, letters, numbers, logos, UI screens, code, icons, people, hands, robots, brains, glowing neon, lens flares, sci-fi clichés.

FORMAT
- Landscape, 1536 × 1024 (3:2).

Reply "ready" and wait for my first subject.
```

---

## 1. `agents.png` — Multi-Agent Learning Assistant

```
Subject: orchestration.
A single larger matte graphite sphere at the centre. Five smaller matte spheres float around it at different depths, each connected to the central sphere by a thin, perfectly straight brushed-metal rod. Two or three tiny polished beads sit partway along the rods, as if travelling between the spheres. Balanced, calm, slightly asymmetric arrangement, seen from a three-quarter angle.
```

## 2. `rag.png` — Hybrid RAG & Evaluation

```
Subject: retrieval.
A stack of about twelve thin, translucent frosted-glass sheets standing upright and slightly fanned out, like index cards. Hundreds of tiny matte grey beads are suspended between the sheets. A single narrow, soft beam of white light passes horizontally through the stack, and only the handful of beads it touches are brighter. Seen from a low three-quarter angle.
```

## 3. `multimodal.png` — Multimodal Assessment

```
Subject: video and speech becoming understanding.
A ribbon made of small matte grey rectangular panels, like an abstract film strip, flows in a gentle S-curve from the left. Towards the right, the panels gradually melt into one smooth continuous ribbon shaped like a sound waveform. A small, clear glass lens floats in front of the point where the two forms meet.
```

## 4. `deploy.png` — One-Click Deployment Platform

```
Subject: automated assembly.
Dozens of identical small matte cubes assembling themselves into one neat larger cube. Most of the cubes are already locked into place; five or six are still floating just above and beside it, about to slide in. Everything is perfectly aligned to a grid: orderly, precise, effortless. Seen from a three-quarter angle, slightly from above.
```

## 5. `code-review.png` — AI Code Review Agent

```
Subject: careful review.
A flat matte slab whose surface is engraved with neat rows of short horizontal grooves of varying lengths, like abstract lines of text, with no actual characters. A thick disc of clear optical glass rests at an angle above the slab like a magnifying lens. Through the lens, two of the grooves are softly highlighted with a slightly lighter grey. Seen from a three-quarter angle.
```
