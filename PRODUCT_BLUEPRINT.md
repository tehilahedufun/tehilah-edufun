# Tehilah EduFun — Product Blueprint

**Tagline:** Learn • Play • Explore • Grow  
**Audience:** Children aged 3–10, parents, teachers and tutors  
**Curriculum coverage:** Nigerian and British curriculum, with curriculum labels and flexible topic mapping.

## Product vision
Turn the existing Tehilah EduFun prototype into a joyful, safe, mobile-first learning world. It should feel playful and animated without being overstimulating. Children should be able to use core activities with minimal reading through optional read-aloud instructions, questions and answer choices.

## Learning worlds
- **Little Explorers (ages 3–5):** early literacy, phonics, letters, sounds, counting, number recognition, shapes, colours, matching, tracing, nursery rhymes, stories and simple general knowledge.
- **Bright Sparks (ages 6–8):** foundational English, reading, spelling, vocabulary, mathematics, science, general knowledge, word games, riddles, jokes, comprehension and stories.
- **Young Achievers (ages 9–10):** upper-primary foundations in English, mathematics, science, social studies, general knowledge, comprehension, spelling challenges, brain teasers and creative writing.

A child profile should have one age band and optionally a school year/class. Do not force a child into overlapping age bands.

## Main child-facing areas
1. **My Learning World:** age-appropriate subject/topic journeys and daily learning suggestions.
2. **Play Zone:** quizzes, multiple choice, word unscramble, matching, memory games, riddles, jokes, spelling and timed/non-timed challenges.
3. **Trace & Write:** guided tracing for uppercase/lowercase letters, numbers and shapes; support mouse, touch and stylus; allow replay and clear/reset.
4. **Story Corner:** illustrated read-along stories with sentence/word highlighting where practical, play/pause/replay and narration.
5. **Music & Lullabies:** nursery rhymes, original songs and lullabies, with bedtime-friendly low-motion presentation and no forced autoplay.
6. **Ask & Answer:** curated general-knowledge questions with spoken prompts and accessible answer controls.
7. **Rewards:** stars, badges and progress celebrations. Rewards should encourage mastery, not pressure or endless play.

## Teacher Studio (essential differentiator)
A secure, adult-only content management area, not visible as a child navigation item.
- Create, view, edit, archive and delete learning content.
- Manage age band, subject, topic, difficulty, curriculum (Nigerian, British or both), class/year, learning objective and tags.
- Content types: quiz/question, word scramble, matching activity, riddle, joke, story, audio/lullaby, tracing set and topic/lesson collection.
- Add image/audio assets with previews and alt text/transcripts.
- Draft, preview as child, publish/unpublish, duplicate and reorder content.
- Bulk import/export questions with CSV/JSON templates.
- Keep content editable in the studio; adding content must never require changing source code.
- Include validation: correct answer, distractors, age band, curriculum, media rights/source and accessibility text.

## Parent / teacher progress
For the first public MVP, keep parent accounts and progress simple. Later support multiple child profiles, activity history, strengths, areas to practise, time spent and printable progress summaries. Do not expose public child profiles, chat, location, leaderboards with real names or social messaging.

## Voice and accessibility
- Speaker control for instructions, questions, choices, stories and feedback.
- Use browser/device text-to-speech for the first version; voice availability and pronunciation vary by device/browser.
- Let an adult choose preferred language/voice where available.
- Support captions/transcripts for audio.
- Large touch targets, clear contrast, keyboard support, reduced-motion setting and no essential information conveyed by sound or colour alone.

## Visual direction
- Warm, bright, polished 2D/3D-inspired illustration style; rounded cards, expressive mascots, friendly environments and clear visual hierarchy.
- Subtle page transitions, mascot reactions, small celebration bursts, animated progress paths and gentle idle motion.
- Age-appropriate visual complexity: simpler screens for ages 3–5, more challenge-oriented layouts for older children.
- Respect reduced-motion preferences. Avoid flashing, excessive confetti, manipulative streaks, infinite scroll, autoplay audio and reward loops designed to keep children glued to a screen.
- Use original/licensed characters, illustrations, music and story content.

## Recommended technical direction
- Mobile-first responsive web app and installable PWA first; native Android packaging can follow after the web app is stable.
- Modern component-based frontend (React + TypeScript + Vite is a practical starting point) with reusable activity components.
- Supabase (or an equivalent managed backend) for authentication, database and media storage when cloud accounts/progress are introduced.
- Role-based access and strict database policies: child users cannot access Teacher Studio or edit content.
- Content stored as structured records, separate from UI code.
- Keep an export/backup path for all teacher-created content.
- Deploy preview builds before replacing the currently published GitHub Pages prototype.

## Delivery phases
### Phase 0 — Product and design foundation
Confirm content taxonomy, user journeys, mascot direction, colour system and core screen wireframes. Preserve the current prototype until a replacement is tested.

### Phase 1 — Interactive web MVP
Landing/age selection, child dashboard, three learning worlds, responsive navigation, curated sample content, read-aloud controls, quiz, unscramble, riddles, stories and tracing. Include local demo progress; clearly label it as demo-only.

### Phase 2 — Real Teacher Studio
Secure admin sign-in, cloud content database, media uploads, full create/edit/archive/publish workflows, content preview and CSV/JSON import/export.

### Phase 3 — Family accounts and progress
Parent sign-in, child profiles, saved progress, curriculum/class mapping and progress reports.

### Phase 4 — Launch readiness
Usability testing with families/teachers, safeguarding and privacy review, accessibility checks, performance testing, backup/restore, domain and app-store decisions.

## Non-negotiable acceptance criteria
- Content is managed through Teacher Studio, not hard-coded.
- Age band, curriculum, subject and difficulty filters work together.
- Read-aloud works for key child-facing text and can be switched off.
- Touch interactions work on phones/tablets and mouse/keyboard on computers.
- No child-to-stranger chat, public profiles or advertising in the child experience.
- Parent/admin controls are separated from the child experience.
- The existing live prototype remains available until the new app passes testing.
