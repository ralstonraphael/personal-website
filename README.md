# Ralston Raphael

Astro source for the [personal site](https://ralstonraphael.github.io/personal-website/). The selected work includes a walkthrough of Glass telemetry in production at Ramp and the related skills prototype, Oddblock Studios games, three modeling techniques and six captioned video lessons. The [browser chatbot](https://ralstonraphael.github.io/personal-website/ask/) selects reviewed answers by topic and declines unsupported requests. It does not send questions to an external service.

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
- `src/components/RampDemo.astro` compares two simulated Glass sessions and then demonstrates the Dojo owner workflow. The company-wide telemetry and session success metrics went into production. The failure counts, affected laptops and meeting notes are fictional. The public Glass link describes the platform. The separate skill loop remained a prototype. The generated Bay Area landscapes in `public/media/` are illustrations. Game artwork, tutorial excerpt and radio examples come from the owner's projects.
- `Bay.astro` draws the ambient sprites. `DepthDemo.astro` generates a rotatable surface from the radio images. `ModelLab.astro` traces the radio outline and separates six Blender layers. Use #outlining and #exploded-diagram to open these studies directly. `Social.astro` shows the three most-viewed tutorials followed by three additional lessons, with chapter controls and mobile video pickers. These components live in `src/components/`. The motion settings apply to automatic effects, leaving video and sound under direct control.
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

See [checks](CHECKS.md), [annotations](ANNOTATION.md), [review](REVIEW.md), [spec](spec.md) and [plan](plan.md). See the [two local model runs](eval/comparison.md) and [browser matcher results](eval/local-baseline.md). With both local models installed and Ollama running, reproduce the comparison with `node eval/ollama.mjs`. GitHub Pages serves the root of the gh-pages branch, built with `PORTFOLIO_BASE=/personal-website npm run build`. The source and evaluation artifacts are on main.

For a double-click preview, run `node scripts/portable.mjs /path/to/new-folder` after the default build. Open that folder’s index.html. Only this preview copy inlines the approved JSON and local matcher to avoid file URL fetch restrictions.

## TikTok snapshot

The leading posts are ranked by the views shown on the [Oddblock Studios profile](https://www.tiktok.com/@oddblockstudios) on December 12, 2026. The game release story was excluded because it was not a tutorial. Likes, favorites (saves) and shares are transcribed from each public video. TikTok Studio was used to check the match. The displayed precision is preserved, including the K suffix. Counts are a dated snapshot and can change.

To refresh, review the Popular grid and each linked post. Keep each post ID, metric set, matching local video, cover and transcript together in the order of views in `src/data/tiktok.json`. Update the checked date and browser expectations. The three extra clips have no analytics attributed to them.
