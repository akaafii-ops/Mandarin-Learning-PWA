import fs from 'node:fs/promises'
import path from 'node:path'

const url = 'https://hearmandarin.com/datasets/hsk-3-0-words.json'
const out = path.resolve('src/curriculum/data/hsk1-3-vocabulary.json')
console.log(`Fetching the CC BY 4.0 HSK 3.0 vocabulary dataset from ${url}`)
const response = await fetch(url, { headers: { 'User-Agent': 'LearnChinesePWA/1.0 curriculum-builder' } })
if (!response.ok) throw new Error(`Vocabulary source returned HTTP ${response.status}`)
const source = await response.json()
const words = (source.words ?? []).filter(w => ['1', '2', '3', 1, 2, 3].includes(w.hsk3_band))
if (words.length < 950) throw new Error(`Expected about 1,000 HSK 1–3 entries; received ${words.length}. Refusing to publish an incomplete vocabulary bank.`)
const normalized = words.map(w => ({
  id: w.id,
  hanzi: w.simplified,
  traditional: w.traditional || '',
  pinyin: w.pinyin,
  meaning: w.gloss_en,
  partOfSpeech: w.pos_en || '',
  hskLevel: Number(w.hsk3_band),
  syllabusSequence: w.hsk3_seq ?? null,
  audio: { type: 'device-tts', text: w.simplified }
})).filter(w => w.hanzi && w.pinyin)
await fs.mkdir(path.dirname(out), { recursive: true })
await fs.writeFile(out, JSON.stringify({
  title: 'HSK 3.0 vocabulary bank — Levels 1–3',
  sourceEdition: '2025-11 HSK examination syllabus',
  generatedFrom: source.version || source.generated || 'HearMandarin dataset',
  license: 'CC BY 4.0',
  attribution: 'HearMandarin (https://hearmandarin.com)',
  sourceUrl: url,
  cumulativeTargets: { hsk1: 300, hsk2: 500, hsk3: 1000 },
  wordCount: normalized.length,
  words: normalized
}, null, 2) + '\n')
console.log(`Wrote ${normalized.length} vocabulary entries to ${out}`)
