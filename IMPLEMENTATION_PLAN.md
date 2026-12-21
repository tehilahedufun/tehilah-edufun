# Tehilah EduFun v2 — Implementation Plan

## Confirmed decisions
- Product name: Tehilah EduFun
- Tagline: Learn • Play • Explore • Grow
- Platforms: responsive web app first; installable PWA; native mobile packaging later.
- Audience: children aged 3–10.
- Learning worlds: Little Explorers (3–5), Bright Sparks (6–8), Young Achievers (9–10).
- Curriculum: Nigerian and British, selectable per activity and filterable in the parent/teacher experience.
- Administrator: one private owner/admin account controlled by the founder.
- Family access: parents register, manage their own account and add/manage child profiles.
- Mascot: original Tehilah EduFun character named Tee.

## Roles and permissions
### Owner/admin
- One owner account only at launch.
- Full CRUD permissions for learning content, curriculum tags, age bands, stories, audio and media.
- Publish/unpublish/archive content and preview activities as a child.
- View parent/child activity summaries only where appropriate and disclosed.
- No public admin registration. Admin privileges must never be assigned from a client-side form or editable profile field.

### Parent
- Can register/sign in, manage their own account and create/manage child profiles under their account.
- Can select each child's age band and optional school year/class.
- Can view that family's children's progress and settings only.
- Cannot create or edit global learning content or view other families' records.

### Child profile
- A child profile is managed by a parent and is not an independent public account in the MVP.
- Child-facing mode shows only age-appropriate published activities.
- No public profile, direct messaging, open chat, location tracking, social feed or public leaderboard.
- Avoid collecting child's full legal name, exact birth date, school, address, photos or other unnecessary personal data. Use a nickname and age band where possible.

## Information architecture
1. Public welcome / parent sign-in and registration.
2. Parent dashboard and child profile management.
3. Child learning world and activity dashboard.
4. Play Zone: quiz, unscramble, matching, riddles, jokes and spelling.
5. Trace & Write: letters, numbers and shapes.
6. Story Corner: illustrated read-along stories with narration and transcripts.
7. Music & Lullabies: licensed/original audio with play/pause controls.
8. Parent progress view.
9. Private owner-only Teacher Studio.

## Teacher Studio requirements
- Owner-only sign-in and server-enforced authorization.
- Content library with filters for curriculum, age band, class/year, subject, topic, difficulty, content type and publication status.
- Create/edit/duplicate/archive/delete/publish/unpublish.
- Content types: quiz, unscramble, matching, riddle, joke, story, audio, tracing and learning collection.
- Media upload with file validation, alt text, audio transcript and rights/source notes.
- Preview in child mode before publishing.
- CSV/JSON import and export with validation and error report.
- Versioning or audit log for important content edits.
- Changes to content should not require a code deployment.

## Curriculum model
- Curriculum values: Nigerian, British, Both/Shared, General.
- Store curriculum tags and learning objectives as editable metadata, not assumptions baked into UI.
- Allow a content item to map to one or more curricula, age bands, subjects and class/year labels.
- Keep curriculum-specific labels configurable because class/year naming differs between systems.
- Use teacher-provided schemes of work as source material only after review; do not reproduce proprietary curriculum documents wholesale.

## Core experience / design
- Original mascot Tee with a consistent illustration style and reusable poses/emotions.
- Friendly, bright, polished interface with large tap targets and responsive layouts.
- Motion should support feedback and orientation, not compulsive engagement: subtle transitions, mascot reactions and brief celebrations.
- Respect prefers-reduced-motion and provide a setting to reduce animation.
- No flashing, forced autoplay, infinite scroll, manipulative streaks or reward loops.
- Read-aloud for instructions, questions, answer choices, feedback and stories using browser/device speech synthesis initially; include visible play/pause/replay and text alternatives.
- No paid AI API dependency in the core runtime.

## Technical plan
- Frontend: React + TypeScript + Vite, component-driven and mobile-first.
- PWA: manifest, service worker and install guidance after core app is stable.
- Backend: Supabase for authentication, Postgres data and object storage, subject to configuration and security review.
- Authorization: server/database-enforced row-level security. Parent records scoped to auth.uid(); owner content management restricted to a single configured owner identity/role. Never trust client-only route guards.
- Deployment: preview environment first, then production domain. Keep current GitHub Pages prototype intact until replacement has been reviewed.
- Environment secrets stored in deployment settings, never committed to Git.
- Automated tests for permissions, filters, activity scoring and key flows.

## Build sequence
### Phase 1 — Frontend foundation
- Create app in a separate app/ directory or branch.
- Establish design tokens, responsive shell, mascot placeholder/illustration slot and navigation.
- Build the three learning worlds and sample activities.
- Implement read-aloud, quiz, unscramble, riddles/jokes, story reader and basic pointer-based tracing.
- Use clearly labelled demo/local data only. Do not imply local demo data is cloud-synced.

### Phase 2 — Authentication and secure data
- Configure Supabase project and environment variables.
- Implement parent registration/login and child profiles.
- Configure owner-only admin access; no public admin signup.
- Create database schema and test RLS policies before real user data is stored.

### Phase 3 — Teacher Studio
- Build content CRUD, media library, preview, curriculum tagging, publish workflow and import/export.
- Ensure content updates appear in the learner app without redeploying frontend code.

### Phase 4 — Family progress and release
- Parent progress summaries and age-appropriate recommendations.
- Accessibility, privacy, safeguarding, performance and device testing.
- Backups, recovery, privacy notice, terms, parent consent flow and production deployment.
- PWA installability; evaluate app-store packaging later.

## Definition of done for first public MVP
- Parent can create an account and add a child profile.
- Child profile sees only published content matching its age band.
- Read-aloud works for core text and degrades gracefully if unavailable.
- Teacher Studio is inaccessible to parents and children, including by direct URL/API calls.
- Only the owner can create/edit/publish learning content.
- Parent A cannot access Parent B's children or progress.
- The app works on mobile Safari/Chrome, tablets and desktop.
- Reduced-motion preference is respected.
- No real child data is collected in development/test fixtures.
- Existing live prototype remains untouched until production cutover is explicitly approved.
