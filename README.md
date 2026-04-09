# Interactive Wall Calendar (Next.js)

A frontend-only calendar component inspired by a physical wall calendar layout.

## What is implemented

- Wall calendar aesthetic
- Spiral binding effect, large hero image panel, and curved accent shapes
- Day range selection
- Click a start date, then click an end date
- Visual states for start date, end date, and in-between dates
- Integrated notes section
- Monthly notes
- Notes attached to the selected date range
- Fully responsive layout
- Desktop: split notes + calendar panels below hero image
- Mobile: stacked sections with touch-friendly controls
- Bonus polish
- Month flip animation
- Theme switching (Glacier / Sunset / Forest)
- Local persistence using `localStorage`

## Tech choices

- Next.js App Router + React + TypeScript
- Tailwind CSS utilities (no component-level CSS files)
- No backend; persistence is client-side only

## Run locally

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Project structure

- `src/app/page.tsx` renders the calendar component
- `src/components/WallCalendar.tsx` contains interaction/state logic and Tailwind classes
- `src/lib/calendar.ts` contains date/grid helper utilities
- `tailwind.config.ts` contains Tailwind theme extensions (flip animation)

## Submission links

- Source Code Repo: _add your public GitHub/GitLab link here_
- Video Demonstration: _add your Loom/YouTube link here_
- Live Demo (optional): _add your deployed URL here_

## Notes

- Range notes are only enabled once both start and end dates are selected.
- Notes and selected theme persist across reloads in browser storage.
