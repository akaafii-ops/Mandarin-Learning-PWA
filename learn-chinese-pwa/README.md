# Learn Chinese — HSK 3.0 preparation PWA

A HelloChinese-inspired, panda-guided Mandarin learning Progressive Web App. Independent project; not affiliated with HelloChinese or Chinese Testing International.

## What this repository now contains

- **34 progressive lessons**: 4 foundation lessons and 10 guided lessons at each of HSK 1, HSK 2 and HSK 3.
- **Three mixed checkpoints**: one each for HSK 1, 2 and 3, with 20 questions apiece.
- **Structured learning content**: lesson objectives, vocabulary, pinyin, English glosses, grammar notes, practical dialogues, listening prompts and answer explanations.
- **HSK 3.0 vocabulary bank**: build-time import of the cumulative Levels 1–3 syllabus vocabulary (targets: 300 / 500 / 1,000 cumulative entries).
- **No bundled audio**: all pronunciation playback uses the phone/browser's Mandarin `zh-CN` speech synthesis voice. Microphone speaking practice uses browser speech recognition where available.
- **Offline-first PWA**: app shell, local progress and curriculum are cached for use after installation. Device TTS and browser speech recognition may require a supported browser/installed voice and may not work offline on every device.
- **AI tutor adapter**: configurable secure backend; no API key is embedded in the app.

The 30 topic lessons are original teaching content. The HSK word bank is a separate syllabus-derived reference dataset with its own attribution and licence metadata.

## HSK version and scope

This project targets the **November 2025 HSK examination syllabus (HSK 3.0)** for Levels 1–3. The current official Chinese Tests Service Website carries the HSK 3.0 syllabus and a notice about its worldwide launch; confirm the version and registration details that apply to your actual test sitting at [Chinese Tests Service Website](https://www.chinesetest.cn/HSK?lang=en).

The imported word bank is derived from the HSK 3.0 syllabus and uses the cumulative targets of 300 words at Level 1, 500 through Level 2 and 1,000 through Level 3. It is not the older HSK 2.0 list (150 / 300 / 600). The vocabulary dataset provides pinyin and short English glosses under CC BY 4.0; see [HearMandarin's dataset and attribution terms](https://hearmandarin.com/datasets/).

**Important:** this is a serious preparation foundation, not a guarantee of passing. Exam readiness also requires repeated timed practice, listening at realistic speed, reading comprehension, writing/character work and speaking practice. The checkpoints in this release are learning checks, not official or full-length mock papers. Compare your performance with official sample questions and your test centre's current exam format.

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run fetch:vocabulary
npm run dev
```

Open the Vite local URL on your computer or phone. For a local production build:

```bash
npm run validate:curriculum
npm run typecheck
npm run build
npm run preview
```

The checked-in vocabulary file contains a small fallback set so the app can be explored without fetching. Run `npm run fetch:vocabulary` to replace it with the full HSK 1–3 vocabulary bank. The fetch script deliberately stops if the source returns fewer than 950 Level 1–3 entries; it will not silently publish a partial syllabus bank.

## GitHub Pages deployment

In this repository, the app is in `learn-chinese-pwa/` and the deploy workflow is at `.github/workflows/deploy.yml` in the repository root. In **Settings → Pages**, choose **GitHub Actions** as the deployment source. Push changes to `main` or run **Deploy Learn Chinese PWA** from the **Actions** tab. The workflow installs dependencies, fetches the full HSK 1–3 vocabulary dataset with attribution, validates the packs, builds the PWA and deploys `learn-chinese-pwa/dist/`.

If you copy this app into another repository, copy the workflow to that repository's root `.github/workflows/` directory and update its app-folder paths if needed. GitHub only discovers Actions workflows stored under the repository root's `.github/workflows/`.

GitHub Actions needs outbound access to `hearmandarin.com` during the build to refresh the full word bank. If that source is unavailable, the workflow fails instead of deploying an incomplete vocabulary bank. You can alternatively commit a legally obtained, correctly attributed dataset snapshot and adapt the workflow to skip fetching.

## Mobile speech — no audio files

- Playback uses `window.speechSynthesis` with language `zh-CN` and prefers an installed Chinese voice.
- Speaking practice uses the browser's Web Speech recognition implementation where supported (commonly Chrome on Android; support varies by browser and device).
- There are no MP3, WAV, OGG or other imported pronunciation assets in the curriculum.
- TTS voice quality, availability, offline behaviour and recognition accuracy depend on the phone, operating system, browser and installed language packs. If no Chinese voice is installed, add/download a Chinese voice in the device's speech or text-to-speech settings.

## Curriculum layout

```text
src/curriculum/
  manifest.json
  packs/
    foundation.json
    hsk1.json
    hsk2.json
    hsk3.json
  data/
    hsk1-3-vocabulary.json
    exam-blueprints.json
  schemas/course-pack.schema.json
  source-registry.json
scripts/
  build-course-packs.mjs
  fetch-hsk-vocabulary.mjs
  validate-curriculum.mjs
```

To rebuild the original lesson packs after editing the authoring script:

```bash
npm run build:curriculum
npm run validate:curriculum
```

The pack validator checks lesson IDs, required content, vocabulary records, activities and the absence of bundled audio. The app loads Foundation and all three HSK levels into the learning path. The vocabulary browser supports searching Hanzi, pinyin and English glosses and filtering cumulatively by HSK level.

## AI tutor security

The frontend calls `VITE_AI_API_URL`, which must point to a backend you control. Keep provider keys in server-side environment variables only. Never place private keys in frontend code or `VITE_*` variables. The included worker is a starter and must be configured, tested and deployed before the AI tutor can work live.

## Known limitations in this release

- The guided lessons and checkpoints are a substantial starter course, not 1,000 individually authored lessons.
- The complete 1,000-entry vocabulary bank is populated by the build-time fetch step; the small fallback snapshot is not sufficient by itself for HSK 3 exam readiness.
- Dialogues are currently text-first and use device TTS; some entries need native-speaker review and expanded pinyin/translation annotations.
- The app's checkpoint sets are not official timed papers. More comprehensive listening, reading, character-writing and speaking assessment remains a next development phase.
- Full end-to-end build verification has not been completed in this environment because npm dependencies and external network access are unavailable here. Run the commands above in GitHub Actions or a Node 20 environment before relying on deployment.

## Sources

- [Official Chinese Tests Service Website — HSK 3.0](https://www.chinesetest.cn/HSK?lang=en)
- [HearMandarin HSK 3.0 vocabulary dataset — CC BY 4.0](https://hearmandarin.com/datasets/)
- [CC BY 4.0 licence](https://creativecommons.org/licenses/by/4.0/)

Attribution for the expanded vocabulary data: **HearMandarin (https://hearmandarin.com)**.
