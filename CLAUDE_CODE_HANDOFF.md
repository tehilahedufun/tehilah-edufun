# Claude Code handoff — Tehilah EduFun

You are the senior product engineer for Tehilah EduFun. Read `PRODUCT_BLUEPRINT.md` before coding.

## Context
This repository currently contains a small static HTML prototype in `index.html` and an archived first-version ZIP. The prototype has learner games, a basic Teacher Studio that saves to browser localStorage, a few sample quizzes and star points. It is a proof of concept only: it is not a production app, has no secure accounts, no cloud database, and teacher-created content is device-local.

Do not claim these limitations are solved until they are actually implemented and tested.

## Your first task: inspect and plan
1. Inspect every existing file and preserve the current prototype.
2. Produce a concise technical plan and proposed file structure.
3. Build the new experience in a separate folder or branch first. Do not replace the deployed root `index.html` until a working preview is approved.
4. Use React + TypeScript + Vite unless you identify a concrete reason not to.
5. Keep content data separate from components so Teacher Studio can manage it later without code edits.

## First build target: polished front-end MVP
Create a mobile-first, responsive app shell with:
- Tehilah EduFun branding and tagline “Learn • Play • Explore • Grow”.
- Three distinct learning worlds: Little Explorers (3–5), Bright Sparks (6–8), Young Achievers (9–10).
- A child-friendly dashboard with subject/activity cards and clear navigation.
- Play Zone cards for quiz, word unscramble, riddles and jokes.
- Story Corner with sample story and read-aloud controls.
- Trace & Write starter experience for letters, numbers and shapes using touch/pointer input.
- Text-to-speech controls using browser speech synthesis, with graceful fallback if unavailable.
- Stars and positive feedback, but no manipulative streaks or endless-play patterns.
- A Teacher Studio preview with a clear “demo/local only” label until secure authentication and cloud storage exist.

## Design quality
Aim for a polished, delightful product rather than a generic dashboard. Use expressive original mascot placeholders, illustrated cards, warm colours, gentle transitions, small celebration animations and clear typography. Respect reduced-motion preferences. Avoid visual clutter and ensure ages 3–5 have especially large controls and minimal reading.

## Data model
Create typed content models that can represent:
- curriculum: Nigerian, British, both
- ageBand: 3–5, 6–8, 9–10
- class/year, subject, topic, difficulty, learning objective
- content type: quiz, unscramble, riddle, joke, story, audio, tracing
- prompt, choices, answer/explanation, image/audio metadata, transcript, status (draft/published/archived)

Seed the app with a small amount of accurate, original sample content. Do not scrape copyrighted stories, songs or commercial curriculum materials. Keep content easy to replace.

## Quality and safety
- Validate all form inputs and safely render user-created text (avoid HTML injection).
- Do not store child personal data in the prototype.
- No public profiles, open chat, location tracking, advertising or third-party social widgets.
- Make keyboard focus visible, use semantic controls, sufficient contrast and reduced-motion support.
- Add tests for core activity logic and content filtering.
- Document how to run locally, build, preview and deploy.
- Do not add paid APIs or AI calls to the runtime unless explicitly approved.

## Working method
Before making large changes, explain the plan. Implement in small tested steps. Never overwrite the current live site as a shortcut. At the end, report what works, what is still a mock/demo, tests run, and any services/accounts needed next.
