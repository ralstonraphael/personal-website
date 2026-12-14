# Local review · December 12, 2026

The local preview uses deterministic topic matching. The model endpoint and voice provider were disconnected for this review. The paid live voice browser test was skipped. Existing lab results remain in voice/ and tools/.

| Check | Result |
| --- | --- |
| Profile validation | Eight roles, nine projects, thirteen skills |
| Node tests | 127 passed |
| Chromium via Playwright | 33 passed, one paid test skipped |
| Voice checker | Eight passed without network calls |
| [Local baseline](eval/local-baseline.md) | 19 of 19 automated rules passed on the final run |
| Browser layouts | 320, 390, 768 and 1440 pixel widths checked for overflow |
| axe-core | No reported WCAG 2.0/2.1 A or AA or best-practice violations on the initial home and Ask screens at 390 and 1440 pixels in both themes. This scan cannot certify accessibility. |
| Preview | Local root, a local /personal-website/ build and a file-based preview loaded. The Ramp question returned the prototype scope and evidence. |
| Print | Chromium produced one letter-sized page with the eight roles and three selected projects. |

## Failures and limitations

- Before the changes, the profile test expected a prototype but found shipped. The October record also described Roblox as unreleased. The profile and the player-reviews case now reflect the December review.
- One iteration of the local lookup passed 18 of 19 automated rules. For q01 it said “A retrieval-augmented app that turns corporate documents (PDF, DOCX, CSV) into cited executive reports, exported as styled DOCX.” The evidence ID was right, but the project name was missing. The shortened reply also dropped learning and prototype labels in two unit fixtures. Restoring the name and status fixed all three checks.
- The first accessibility scan found the monogram and sound toggle had accessible names that omitted the visible text. The controls now include the visible text.
- A keyword match can still give a related answer to a different question. It has seen the evaluation set. A passing score does not measure model quality.
- A rerun of the hosted comparison, human review of individual answers, testing on physical devices and live deployment checks are outstanding. Do not use this file as evidence of a hosted model run.

## December 14 release candidate

The owner selected GitHub Pages with the browser chatbot. The hosted API, spoken interface and provider billing are disabled. The browser can only return reviewed passages. It can still select an unrelated topic or reject a paraphrase.

- Profile validation passed, 127 Node tests passed and Chromium passed 40 checks. The billed voice integration check was skipped.
- The [browser baseline](eval/local-baseline.md) passed 19 of 19 automated rules. The [local models](eval/comparison.md) passed 5 of 19 for Llama and 11 of 19 for Qwen. For example, Qwen missed a required refusal on unsupported player feedback. The browser matcher declines that question. No external inference charges were incurred.
- The test build uses the root path. A separate Pages build sets PORTFOLIO_BASE to /personal-website and includes .nojekyll. The generated stylesheet, scripts, fonts and social preview reference that prefix.

The final motion check brought the Chromium count to 41 passing, plus the skipped paid voice test. It checks pointer response, cursor states, pause and reduced motion. GitHub's npm 11.19.1 found missing optional emnapi entries on the first CI run. Regenerating the lockfile with that npm version restored a clean installation dry run.

The artwork test first measured a width-to-height ratio of 0.643 at 320 pixels where the file requires 0.800. The landscape now uses the intrinsic aspect ratio across seven tested sizes. The drawing canvas shares that geometry.
