# Start here — Claude Code

Open this repository in Claude Code and select branch:
`development/tehilah-edufun-v2`

Read these files first:
1. `PRODUCT_BLUEPRINT.md`
2. `IMPLEMENTATION_PLAN.md`
3. `CLAUDE_CODE_HANDOFF.md`

## First implementation request

Build Phase 1 only. Do not configure a paid backend or deploy to production yet.

The confirmed decisions are:
- Tehilah EduFun; tagline “Learn • Play • Explore • Grow”.
- Responsive web app first, then installable PWA.
- Children ages 3–10 in three bands: Little Explorers (3–5), Bright Sparks (6–8), Young Achievers (9–10).
- Nigerian and British curriculum tagging.
- One private owner/admin account only.
- Parents will eventually register and add child profiles.
- Original mascot named Tee. Create a distinctive, friendly, joyful mascot design direction; do not copy an existing character.
- Teacher Studio must ultimately be owner-only and secure. For Phase 1, if it is only a visual/demo shell, label it clearly as a demo and do not imply it is protected or cloud-backed.

## Work requested
1. Inspect the existing root prototype and preserve it.
2. Create a new React + TypeScript + Vite application under `app/` (or explain a better structure before changing it).
3. Build a polished responsive front-end with child dashboard, age-band learning worlds, Play Zone, Story Corner, Trace & Write and read-aloud.
4. Add original sample content with curriculum/age metadata.
5. Add reduced-motion support and avoid autoplay, excessive animation or manipulative engagement patterns.
6. Add tests for content filtering and activity logic.
7. Write setup instructions and list what remains for Supabase/authentication.
8. Run tests and production build; fix errors.
9. Summarize exactly what is functional, demo-only and still outstanding.

Do not modify the production GitHub Pages root `index.html` or deploy. Work on this development branch only.
