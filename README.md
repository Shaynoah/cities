# Atlas — Capital Quest

A responsive capital-cities quiz covering 195 countries (the 193 UN member states and two observer states). Choose a 10-question, 20-question, 25-question, or full-world run. The default is 25 questions.

## Play

- Select a quiz length and start exploring.
- Answer each multiple-choice question before its 15-second timer expires.
- Earn 100 points for a correct answer, with a streak bonus of up to 100 extra points.
- Review your final score, correct answers, best streak, and elapsed time at the end.

## Run locally

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To validate a production build, run `npm run build`; to run lint checks, use `npm run lint`.

## Data and styling

Country/capital data is maintained locally in `src/countries.ts`. The interface is built with React, TypeScript, and CSS; no external API is required. Google Fonts are used when available, with local system-font fallbacks.
