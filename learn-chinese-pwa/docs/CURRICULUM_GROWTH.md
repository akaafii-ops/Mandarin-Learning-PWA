# Curriculum architecture and authoring guide

## Current scope

The active path contains Foundation, HSK 1, HSK 2 and HSK 3. It currently ships with 34 guided lessons (4 foundation + 10 at each HSK level) and three 20-question checkpoints. The guided lessons include objectives, five target words, grammar focus, example sentences, dialogue turns and five short activities. The checkpoint activities mix device-TTS listening, vocabulary recognition, grammar selection and short reading comprehension.

The separate vocabulary bank is designed to hold the cumulative HSK 3.0 Level 1–3 syllabus vocabulary. The checked-in JSON is a 167-word fallback. GitHub Actions fetches the full dataset before deployment and fails if it cannot retrieve at least 950 entries.

## Source separation

- Original lesson explanations, examples, dialogues and exercises live in the level packs.
- Syllabus-derived vocabulary lives in `data/hsk1-3-vocabulary.json` and retains its source, pinyin, level and attribution metadata.
- Do not merge HSK 2.0 and HSK 3.0 levels without explicitly labelling the standard.
- Do not import audio files. Store Chinese text and call the device/browser `zh-CN` speech voice at runtime.

## Adding lessons

Edit `scripts/build-course-packs.mjs`, then run:

```bash
npm run build:curriculum
npm run validate:curriculum
```

Every lesson should include:

1. Measurable learning objectives.
2. New and recycled vocabulary with simplified characters, tone-marked pinyin and concise glosses.
3. A grammar pattern with an explanation and natural examples.
4. A realistic short dialogue.
5. At least four activities, including a listening task using device TTS.
6. Clear answer explanations and a reasonable estimated duration.

Have a proficient Mandarin speaker review tone-sensitive examples, grammar, dialogue naturalness and translations before calling a pack publication-ready. Mark review status honestly.

## Updating the syllabus vocabulary

Run `npm run fetch:vocabulary`. The script fetches the HearMandarin HSK 3.0 dataset, filters Levels 1–3, normalises fields and writes a local JSON snapshot. It requires internet access. Attribution is mandatory under CC BY 4.0: HearMandarin (https://hearmandarin.com).

The cumulative targets used by the app are HSK 1: 300; HSK 2: 500; HSK 3: 1,000. These are vocabulary targets, not a substitute for the syllabus's task, topic, grammar and character requirements.
