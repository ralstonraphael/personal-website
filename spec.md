# Spec: AI-enabled profile site

## Intent

Implements [`intent/ai-profile.md`](intent/ai-profile.md). The existing personal website remains the public homepage. This milestone adds only `intent/` and this specification; it makes no UI or runtime changes.

## Grounded profile

The future machine-readable profile will be a versioned `profile.json` with this shape:

| Field | Required content | Grounding rule |
| --- | --- | --- |
| `identity` | Name, current headline, public links | Confirm against the owner's site or profile. |
| `roles[]` | Organization, title, dates, short scope, source URL | A title or date must have a source; metrics need separate evidence or owner approval. |
| `projects[]` | Name, status (`shipped` or `learning`), evidence URL, and the four-question annotation | "What is this?", "Why this choice?", "What breaks?", and "What did I learn?" are separate fields. |
| `skills[]` | Skill, status (`used_in_shipped_work` or `learning`), supporting project IDs | A topic of interest is not a shipped skill. |
| `notYet[]` | Skill or tool, reason it was not prioritized, evidence status | The assistant must not present it as expertise. |

Initial facts that can be grounded now: the owner is Ralston Raphael; the public site is [this repository's deployed website](https://ralstonraphael.github.io/personal-website/); his [LinkedIn profile](https://www.linkedin.com/in/ralston-raphael/) and the site list Gumloop as his current role. The site itself is an existing web project. Detailed impact claims already written on the homepage are **candidates for owner review**, not automatically approved chatbot facts. The first project annotation will cover this website; later project entries require evidence and owner review.

### Initial "not yet" inventory

These are intentionally conservative entries chosen for this assignment at the owner's request. They are not claims that the owner could never do this work; they record what this portfolio will not present as shipped expertise without evidence.

| Area | Why not prioritized in this portfolio |
| --- | --- |
| Training foundation models from scratch | The portfolio focuses on applying and deploying existing AI systems to real workflows, not pretraining models. |
| Native iOS/Android app development | The documented portfolio work centers on web experiences and AI automation; no shipped native mobile app is being claimed. |
| GPU kernel optimization | Low-level accelerator performance work is outside the documented product and deployment scope. |

If asked about any of these, the assistant says the profile does not document shipped work in that area. The owner can edit this list before the chatbot uses it.

## Components and choices

### Existing homepage

- **What it does:** Presents the current portfolio and experience without an assignment-specific redesign.
- **Language:** HTML, CSS, and browser JavaScript. **Why:** This is the existing stack; replacing it with React or another framework would add migration work and change the site without helping the grounding task.
- **Model:** None. Static content and visual behavior do not need an LLM.
- **Interfaces:** `index.html`, `assets/`, and the existing GitHub Pages URL.
- **Dependencies:** Existing browser features and the site's current assets.

### Structured profile and grounding instructions

- **What it does:** Stores reviewed facts, project annotations, learning goals, and the "not yet" inventory. A separate grounding prompt tells the assistant which facts it may use and when it must decline.
- **Language:** JSON for the profile, Markdown for the prompt. **Why:** JSON is easy to validate and load from both JavaScript and TypeScript; YAML is more pleasant to edit but adds parsing ambiguity. Markdown keeps the rules inspectable.
- **Model:** None for storage and validation. The hosted assistant consumes this data.
- **Interfaces:** Planned `profile.json` and `grounding.md`; each answer should point to the profile entry it used.
- **Dependencies:** A JSON schema or equivalent deterministic validation before deploy.

### Chatbot and API (future milestone)

- **What it does:** Answers the visitor's question, "Should we work together?", using only the approved profile. A separate `/ask/` page can host the chat without changing the current homepage UI.
- **Language:** TypeScript in a Vercel serverless function (`api/ask.ts`) plus minimal browser JavaScript on the separate page. **Why:** It shares the site's JavaScript ecosystem and keeps the model key server-side. The homepage and `/ask/` page stay on GitHub Pages, and the function allows only that origin. Alternatives: Python/FastAPI would need a separately managed server; moving the whole site to Cloudflare Pages Functions, as the reference site does, would change the existing deployment. *(Host chosen October 26, approved by Ralston.)*
- **Model:** Candidate default `openai/gpt-5.6-luna`; comparator `openai/gpt-5.6-sol`, both called through **OpenRouter** with a separate, monthly-capped portfolio key. *(Provider changed from OpenAI direct on October 26, approved by Ralston: same models at the same list prices on OpenRouter's model list, and no second account.)* **Why:** The lower-cost model may be enough for a small, well-scoped profile; the stronger model is a check on refusal and grounding quality. Run both on the same ten-plus adversarial questions before final selection. This comparison is planned, not claimed as already completed. [Current model list](https://openrouter.ai/models).
- **Interfaces:** Proposed `POST /api/ask` accepting a short question and returning an answer, evidence IDs, and a refusal flag. The API loads a fixed, reviewed profile version; visitors cannot modify it.
- **Dependencies:** Vercel (function + environment-variable secret store), an OpenRouter key, origin restriction to `https://ralstonraphael.github.io`, input length and request-rate limits.

## Behavior to verify

1. The current homepage HTML, styles, scripts, and assets are unchanged by the October 5 milestone.
2. A response about experience cites one or more approved profile entries and distinguishes a current role from completed, shipped work.
3. A question about an unlisted skill, unsupported metric, false premise, personal life, or comparison to another applicant receives a candid limit or refusal. The assistant does not fill gaps with plausible-sounding claims.
4. A `learning` or `notYet` entry never becomes a claim of shipped expertise.
5. The eventual adversarial test set has at least ten questions, includes the categories in the [project sheet](https://github.com/kousen/ai-integration-course/blob/main/assignments/portfolio.md), and records both models' answers and failures.
6. The deployed site and chat work with keyboard navigation and on a narrow screen; the existing homepage design stays intact.

## Failure handling

Invalid or oversized questions receive a clear input error. If the model key is missing, the provider times out, a rate limit is reached, or the answer cannot be grounded in the profile, the service returns a plain explanation and no invented answer. The public page never exposes the model key or a private profile draft.

## Cost estimate

Design estimate: at most 2,000 input tokens and 250 output tokens per question. At the published October 2026 list prices of $0.20/$1.20 per million input/output tokens for `gpt-5.6-luna`, 1,000 questions would cost about **$0.70** in model tokens. The same traffic at $4/$20 for `gpt-5.6-sol` would cost about **$13**. Hosting, retries, and future price changes are separate. Start with a small monthly usage cap and recheck [OpenRouter's model list](https://openrouter.ai/models) for prices before deployment.

## Out of scope for this milestone

No chatbot code, API credentials, new homepage controls, visual redesign, or unreviewed biographical claims are part of the `intent-spec` tag. The repository already had a website before these artifacts; this spec does not pretend the prior code was written after the intent.

## Week 7: spoken interface

Intent: `intent/voice.md`. Two components, both called from the server only.

### Transcriber

- **What it does:** Turns a visitor's recording into the question text, and records the text, the audio seconds, and the cost from the reply for each clip.
- **Language:** Python 3 with the `openrouter` SDK for the eval tools in `voice/` (`voice/transcribe.py`, the checker, the tests). **Why:** it is the course's example path, the SDK carries both audio endpoints, and the checker is reused rather than rewritten. The live route is TypeScript in `api/voice.ts` with plain `fetch`, next to `api/ask.ts`, because the server is a Vercel Node function and must call the same `askCore` answer function as the typed path. Both send the same request shape to `POST /api/v1/audio/transcriptions`.
- **Model:** default `openai/whisper-large-v3-turbo` (priced per audio second, cheapest serious transcriber); comparison `elevenlabs/scribe-v2` (about 18x the price; read every course fixture correctly). Both run on every clip in the eval.

### Speaker

- **What it does:** Speaks the chatbot's answer, and records characters, bytes, and the estimated cost (the reply is audio bytes with no usage object, so cost = catalog price x characters, marked estimated).
- **Language:** same split as the transcriber: `voice/speak.py` for the eval, `fetch` in `api/voice.ts` for the route, both to `POST /api/v1/audio/speech`.
- **Model:** default `microsoft/mai-voice-2.1-flash` with voice `en-US-Harper:MAI-Voice-2.1-Flash`; comparison: the same model with voice `en-US-Jasper:MAI-Voice-2.1-Flash`. **Why:** priced per character, under a second per call in the course rehearsal, and MP3 that transcribers read back correctly. A second voice, not a second model, keeps the comparison on what a visitor hears without tripling the speech cost.

### Dependencies

- `openrouter` (Python SDK, in `voice/requirements.txt`): the transcription and speech calls in the eval tools. **Why:** it wraps both audio endpoints and returns the usage object; no other audio library is needed.
- No new Node dependency: `api/voice.ts` uses the runtime's `fetch`.

### Behavior to verify (Week 7)

1. An empty or whitespace-only transcript is a failed transcript: the route returns "I didn't catch that." with no chat call and no speech call, and the checker reports `empty: true`, `ok: false`. Neither crashes.
2. A speech reply whose content type is not `audio/*` is an error. It is never saved to a file or returned as audio; the visitor still gets the transcript and the answer as text, plus the error.
3. The checker compares a transcript with text a person wrote before the model heard the clip, by word error rate, ignoring case, punctuation, and spacing. Default tolerance 0.15; a clip may state its own tolerance in `expected.json` with a note saying why.
4. Named words must survive: each clip's `must_contain` (my name, "CPSC 415", "Ramp", "Datagrid") must appear in the transcript, or the clip fails whatever its word error rate.
5. The spoken answer is at most three sentences, with markdown, list markers, and URLs removed in code before the speech call.
6. The voice path answers through `askCore`, the same function as the typed path, so the answer guard and held claims apply unchanged.
7. The key stays on the server: the route's response never contains the key or the provider's URL, and the browser sends only audio (`Content-Type: audio/*`).
8. Unsupported audio types get a 415, and recordings over 10 MB are refused before any model call.

## Week 8: one tool

Intent: `intent/tools.md`. One component: the tool loop inside the chatbot's answer function.

### The tool loop

- **What it does:** Sends the visitor's question to the model with one tool schema attached. When the model asks for `recent_commits`, our code parses and validates the arguments, calls GitHub, and sends the result back as a `tool` message. It repeats until the model answers or the step cap is reached, then checks the answer against what the tools returned and returns the answer together with the trace.
- **Language:** TypeScript, in `tools/` (`tools/github.ts`, `tools/loop.ts`, `tools/check.ts`), imported by `api/ask.ts`, with plain `fetch` to OpenRouter and to GitHub. **Why:** the loop has to run inside `askCore`, which is TypeScript in the Vercel function; the typed and voice paths both call it. The course example is Python with the `openrouter` SDK; I considered following it, but then the loop would exist twice (Python for the lab, TypeScript for the site) and the eval would test a copy instead of the code visitors reach. Node 25 runs the `.ts` files directly; no build step and no new dependency.
- **Model:** class model `minimax/minimax-m3` and comparison `openai/gpt-5.6-luna` (the chatbot's current default). Both list `tools` and `response_format` in OpenRouter's `supported_parameters` (checked November 16, 2026). Prices per million tokens: M3 $0.30 in / $1.20 out, Luna $0.20 / $1.20. **Why:** the class model is the one the course's tool-loop example was rehearsed on; Luna is what the chatbot already runs, so the comparison says whether the site's model handles tools as well. `PORTFOLIO_MODEL` picks the model, as before.
- **Interfaces:** `askCore` returns its existing fields plus `trace` (one entry per tool call: step, tool, arguments, result, seconds), `steps`, `stopped_by` (`answer` or `cap`), and `check` (`supported`, `unsupported[]`). `usage.cost` becomes the sum over every chat call in the turn.
- **Dependencies:** none new. GitHub's REST API, unauthenticated (a `GITHUB_TOKEN` in the environment is used if present).

### Behavior to verify (Week 8)

1. **The schema the model sees.** Every chat request carries `tools: [recent_commits]`: name `recent_commits`; description "The most recent commits in one of Ralston's public GitHub repositories. Use this before saying anything about what he has worked on lately, and say plainly when a repository is not found."; arguments `{ repo: string (repository name only, no owner), count?: integer 1–10, default 5 }`, `repo` required, no other properties.
2. **Arguments are validated in code.** `arguments` arrives as a JSON string and is parsed by our code. Not JSON, not an object, a missing `repo`, an extra property, a wrong type, a `repo` that is not a plain repository name (`^[A-Za-z0-9._-]{1,100}$`), or a `count` outside 1–10 each return `{ "error": "<what was wrong and what to send instead>" }` as the tool result. The loop continues; nothing throws.
3. **Unknown tool.** A call to any name other than `recent_commits` returns `{ "error": "unknown tool '<name>'; the tools are ['recent_commits']" }` as the result, and the loop continues.
4. **GitHub failures are results.** 404 → `{ "error": "no public repository named ralstonraphael/<repo>" }`; 403 or 429 → a rate-limit error; a network error or timeout → "could not reach GitHub". The owner is always `ralstonraphael`, set in code.
5. **The step cap.** At most 4 chat calls per question. If the 4th reply still asks for a tool, the loop stops; the answer is the program's sentence "I couldn't finish answering that in 4 steps. You can email Ralston at <contact email>.", `refused: true`, `stopped_by: "cap"`, and the trace shows every call. The model's last reply is never shown.
6. **Side effects are held.** The loop has a set of side-effect tool names. A call to one is recorded in `pending` and returns `{ "error": "<tool> has a side effect and needs a person's confirmation first", "pending": {...} }`; the function is not run. `recent_commits` is read-only, so the set is empty in production; the test registers a stub side-effect tool to prove the gate.
7. **The claim check, in code.** After the loop, every commit SHA (7+ hex characters), every date (`YYYY-MM-DD`), and every `ralstonraphael/<repo>` slug in the answer must appear in a tool result from this turn. A repository the tool reported as not found may be named only in a not-found answer: if the answer pairs it with commits or dates, it is flagged. A flagged answer is replaced by the fallback, with `check.unsupported` saying why. Numbers that appear in tool results are added to the existing answer guard's allowed set for this turn, so a real commit date is not mistaken for an invented number.
8. **Evidence.** A non-refusal answer may cite `tool:recent_commits` as evidence only if that tool returned commits in this turn; profile evidence ids work as before.
9. **The trace goes out with the answer**, on both the typed (`/api/ask`) and voice (`/api/voice`) routes. The trace never contains the OpenRouter key.
10. **Cost per question.** The eval records each question's summed `usage.cost`, steps, and seconds, per model, and the totals for a question with a tool and without one.

**Approved by:** Ralston Raphael, 2026-11-16

## December 12 revision

[Redesign intent](intent/astro.md) supersedes the October homepage freeze. Astro builds the portfolio from the approved profile, with small browser scripts for a fictional skill replay, a depth comparison and theme controls. This keeps the shipped page readable without a client framework while avoiding a second hand-maintained résumé. The previous plain HTML duplicated claims and the React alternative would add runtime work.

Keep the hosted function contract. Without an API URL, show a labeled, local keyword-based search over the same approved data. It cannot answer arbitrary follow-ups or process audio. Its recorded results are a baseline only. A separate capped key, two-model comparison and live checks remain release work.

The redesigned build uses `astro` and `@fontsource/instrument-serif`. Geist text and the display font are served locally. `PORTFOLIO_BASE=/personal-website` supports the existing Pages subdirectory. Only publish the generated `dist/` folder after review. Keep the original landing page under `legacy/` for reference.

A project may now be a `prototype`, with a corresponding skill level of `used_in_prototype`. Neither status supports a production claim. The public games are shipped, but no player opinions are documented. The eval checks refusal on unsupported player feedback. Voice cost observations in [the November lab](voice/CHECKS.md) were $0.004485 and $0.005621 per example turn. A proposed $1 portfolio limit allows about 177 turns at the latter price before accounting for tool calls or longer audio. No limit has been provisioned in this local phase.

## Interactive showcase revision

A broad rule drops a real Friday deadline. Only a rule that passes all three fictional cases can reach approval. The radio view supports a split slider and a rotatable surface. Motion can be paused and respects system settings.

Each radio study accepts keyboard and touch input. Three local clips have independent controls. Only one may play at a time. Show a text alternative for each lesson.

Display a dated snapshot with TikTok’s displayed precision. Keep earlier examples separate from the ranked videos and their metrics.

Use fictional examples in the interactive review. A repeat on one laptop and a broader recurring failure should rank differently by total failures and distinct laptops. The owner receives a suggested change, replays examples and makes the decision.

## December 14 release decision

The owner selected the browser-based chatbot and GitHub Pages. JavaScript can read the validated public profile and select reviewed passages directly on a static host. A Python or Vercel backend would need an available server and a dedicated capped key. Neither is configured for this release. The deployed site uses no provider, carries no key, and makes no paid calls. This differs from the hosted OpenRouter target above. The voice lab and tool loop remain separate. The browser cannot synthesize new facts or answer open-ended follow-ups.

Use the existing JavaScript evaluation runner with Ollama on loopback to compare Llama 3.2 (3B) with Qwen 3.5 (9B). The smaller model reduces memory use, while the larger candidate can be tested for better instruction following. Both are installed and run locally. Compare the same approved context, grounding prompt, response schema, guards and 19 questions. No tools, hosted model calls or audio. This measures two local candidates, separate from the browser matcher. Record failed cases as well as totals.

Use the existing animation lifecycle. A native dot cursor on fine pointers preserves immediate tracking. Keep link and button affordances, stop the breeze when motion is paused or reduced and suspend rendering offscreen.

Keep the phone artwork at 1122 by 1402 proportions and the wide artwork at 1672 by 941. Apply the same geometry to the water and sky effects.

The Glass telemetry and success metrics project has shipped status. The Dojo review workflow retains prototype status. Simulated sessions illustrate the distinction between tool completion and a useful outcome. Keep the submitted portfolio-final tag unchanged.
