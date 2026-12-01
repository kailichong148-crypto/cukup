# Lifebook 🌱

A calm, warm personal life companion — a mobile-first PWA that blends a life journal,
a minimalist planner, gentle financial insight, and a quiet voice assistant.

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4
- React Router 7
- vite-plugin-pwa (installable, offline-ready)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 (ideally in a mobile viewport or on your phone via `--host`).

## Build for production

```bash
npm run build
npm run preview   # serves the production build locally
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel          # framework auto-detected as Vite; no extra config needed
```

Or push to GitHub and import the repo at vercel.com — defaults work out of the box.

## Install on a phone

Serve over HTTPS (Vercel does this automatically), open the site, then use
"Add to Home Screen" (iOS) or the install prompt (Android/Chrome).

## Features

- **Welcome / onboarding** — journal-opening feel with a sprout-to-flower illustration
- **Dashboard** — greeting, landscape header, today's activities, upcoming events,
  financial snapshot, opportunities, weekly progress
- **Planner** — day / week / month views, category colours, tap-to-complete tasks
- **Voice assistant** — centred mic in the nav bar, organic leaf waveform with
  listening / thinking / speaking states, renameable assistant (demo conversation engine)
- **Financial insights** — balance, budget progress, weekly spending chart, savings,
  commitments, non-judgemental status tones
- **Opportunities** — scholarships, grants and assistance with relevance notes (demo data)
- **Profile / settings** — rename yourself and your assistant, gentle notification toggles
- **PWA** — installable, service worker, offline precache

## Demo data

All names, RM amounts and opportunities are realistic demo content in `src/data.ts`.
Sign-in, voice replies and opportunity matching are labelled demo features; their
interfaces are ready for backend / AI integration.
