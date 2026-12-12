# Ralston Raphael

Local Astro redesign of the [personal site](https://ralstonraphael.github.io/personal-website/). The selected work includes an interactive Ramp prototype walkthrough, Oddblock Studios games, three modeling techniques and three captioned video lessons. The December preview is separate from the published site.

## Local review

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. For a production build use `npm run build` and `npm run preview`. To check the GitHub Pages subdirectory, use `PORTFOLIO_BASE=/personal-website npm run build` and serve the contents of dist at that path. The Pages source must be the built artifact, including .nojekyll. Serving the repository root directly will not build the application.

## What to change

- `profile.json` stores projects, roles and supporting evidence. `lib/profile.mjs` rejects invalid evidence and strips held claims. `scripts/prepare.mjs` creates the public profile, fonts and standalone Ask client before a build. Restart dev after edits to these files.
- `src/pages/index.astro` and `src/styles/site.css` handle layout, responsive artwork, dark mode and print. `src/site.ts` controls the clock, navigation, theme, ocean sound, motion, print and email copy. `legacy/index.html` preserves the old page outside the build.
- `src/components/RampDemo.astro` runs the fictional skill replay locally. The generated Bay Area landscapes in `public/media/` are illustrations. Game artwork, tutorial excerpt and radio examples come from the owner's projects.
- `Bay.astro` draws the ambient sprites. `DepthDemo.astro` generates a rotatable surface from the radio images. `ModelLab.astro` traces the radio outline and separates six Blender layers. Use #outlining and #exploded-diagram to open these studies directly. `Social.astro` provides three captioned tutorials with chapter controls and a mobile video picker. These components live in `src/components/`. The motion settings apply to automatic effects, leaving video and sound under direct control.
- `ask/` uses the server when the ask-api meta tag points to a configured endpoint. Otherwise it uses `scripts/matcher.mjs` in the browser and hides audio controls. The matcher only selects from existing text and can miss or misclassify questions.
- `api/`, `grounding.md`, `voice/` and `tools/` contain the model-backed routes, prompt, spoken-interface lab and bounded tool loop. The provider key belongs only in the server environment. The browser cannot set the API URL via query string on a public host.

## Checks

```sh
npm run validate
npm test
npx playwright install chromium
npm run test:browser
node scripts/local-eval.mjs
```

See [checks](CHECKS.md), [annotations](ANNOTATION.md), [review](REVIEW.md), [spec](spec.md) and [plan](plan.md). Publication, the two-model evaluation and final submission are separate from this local review.

For a double-click preview, run `node scripts/portable.mjs /path/to/new-folder` after the default build. Open that folder’s index.html. Only this preview copy inlines the approved JSON and local matcher to avoid file URL fetch restrictions.
