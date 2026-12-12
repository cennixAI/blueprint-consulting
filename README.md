# Blueprint Consulting

Private website preview built with Vite, React, Three.js, GSAP and Lenis. The homepage connects an interactive sculpture, a short reel and a scroll-driven city flight to the five decisions in an illustrative AlphaBoost clinic expansion.

## Run locally

Use Node.js 22.12 or newer and npm. No API keys are required.

```sh
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:5329/). For a production build, run `npm run build`, then `npm run preview` and visit [the optimized preview](http://127.0.0.1:5330/). A static host must serve `index.html` for client-side routes.

## Test

With Google Chrome installed and the dev server running, run `npm run test:ui` in a second terminal. To test the optimized preview instead, use `SITE_URL=http://127.0.0.1:5330 npm run test:ui`.

Additional Chrome checks cover rotating headlines (`node qa/headline.mjs`), wheel and touch scrolling (`node qa/gestures.mjs`) and the WebGL fallback (`node qa/fallback.mjs`).

## Project guide

- `src/Sequence.jsx` controls the homepage scenes and rotating headlines.
- `src/iris.js`, `src/city.js` and `src/plates.js` render the 3D scenes.
- `src/data.js` contains the expertise and project copy.
- `public/` contains the site artwork, posters and videos.

The contact page lets visitors review and copy a draft. Nothing is submitted or saved externally. The illustrative visuals and project materials are for private review pending approval.
