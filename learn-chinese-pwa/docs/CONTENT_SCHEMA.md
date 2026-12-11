# Curriculum content schema

Lessons are stored in `src/data/lessons.ts` and typed in `src/types.ts`.

Each lesson includes:
- stable `id`
- `title` and `subtitle`
- `hanzi`, `pinyin`, `meaning`
- `audioText` for speech playback
- `tip` for usage guidance
- an array of exercises

Future content should add tags, HSK mapping, vocabulary references, audio asset paths, grammar points, dialogue context, and review metadata. Keep curriculum content separate from UI code.
