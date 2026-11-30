# Santhosh Annamalai — Portfolio

Personal portfolio built with Next.js, set in Instrument Serif and Inter, with
a three.js "embedding space" hero and an animated agent-architecture diagram.

three.js and smooth scrolling load only after the page has finished loading, and the
3D scene pauses whenever it is off-screen. Visitors with reduced motion get a
still frame and no animation.

## Edit content

Everything shown on the site lives in `src/data/profile.ts`.

## Project cover images

Drop a WebP named after the project's `slug` into `public/covers/`
(e.g. `public/covers/agents.webp`) and it appears automatically. Prompts for
generating them are in [`docs/image-prompts.md`](docs/image-prompts.md).

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` builds a static export and publishes it to GitHub Pages
(Settings → Pages → Source: **GitHub Actions**).
