# Product specification — Learn Chinese PWA V1

## Product intent
A friendly, gamified Mandarin learning environment inspired by the interaction patterns of popular language-learning apps, with original content and a panda companion named Bao.

## Audience and learning assumptions
- Beginner adult learner
- English explanations
- Simplified Chinese characters
- Pinyin with tone marks
- Long-term target: practical conversational Mandarin and HSK 3 readiness

## Primary navigation
1. Home — streak, XP, continue learning, learning path
2. Learn — curriculum and lessons
3. Review — spaced-repetition vocabulary practice
4. Tutor — AI conversation and explanations
5. Progress — completion, attempts and learning statistics

## Lesson loop
Introduce a useful expression → show hanzi/pinyin/meaning → play pronunciation → explain usage → ask recognition questions → give immediate feedback → record progress.

## V1 non-functional requirements
- Responsive mobile-first UI
- Installable on supported Android browsers
- HTTPS in production
- Core shell and bundled curriculum cacheable offline
- Progress stored locally
- No API secrets shipped to the client
- Accessible buttons, readable type and clear feedback

## Acceptance criteria
- `npm install` and `npm run build` complete without errors.
- User can open a lesson, answer exercises and finish a lesson.
- Completed lessons persist after reload.
- Speech playback attempts to use a zh voice when available.
- PWA manifest and service worker are generated in production build.
- AI chat returns a clear configuration message when no backend is configured.
