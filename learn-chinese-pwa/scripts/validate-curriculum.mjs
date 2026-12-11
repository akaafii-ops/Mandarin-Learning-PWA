import fs from 'node:fs'
import path from 'node:path'
const dir = path.resolve('src/curriculum/packs')
const files = fs.readdirSync(dir).filter(name => name.endsWith('.json'))
const errors = []
let lessonCount = 0, vocabCount = 0, activityCount = 0, dialogueCount = 0, grammarCount = 0
for (const file of files) {
  const pack = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
  for (const key of ['packId', 'title', 'level', 'standard', 'units']) if (!(key in pack)) errors.push(`${file}: missing ${key}`)
  const ids = new Set()
  for (const unit of pack.units || []) {
    if (!unit.id || !unit.title || !Array.isArray(unit.lessons)) errors.push(`${file}: invalid unit`)
    for (const lesson of unit.lessons || []) {
      lessonCount++
      if (!lesson.id || !lesson.title) errors.push(`${file}: lesson missing id/title`)
      if (ids.has(lesson.id)) errors.push(`${file}: duplicate lesson id ${lesson.id}`)
      ids.add(lesson.id)
      for (const key of ['objectives', 'vocabulary', 'grammar', 'dialogue', 'activities']) if (!Array.isArray(lesson[key])) errors.push(`${file}/${lesson.id}: ${key} must be an array`)
      vocabCount += lesson.vocabulary?.length || 0
      activityCount += lesson.activities?.length || 0
      dialogueCount += lesson.dialogue?.length || 0
      grammarCount += lesson.grammar?.length || 0
      if (!lesson.vocabulary?.length) errors.push(`${file}/${lesson.id}: no vocabulary`)
      if (!lesson.grammar?.length) errors.push(`${file}/${lesson.id}: no grammar focus`)
      if (!lesson.dialogue?.length) errors.push(`${file}/${lesson.id}: no dialogue`)
      if ((lesson.activities?.length || 0) < 4) errors.push(`${file}/${lesson.id}: fewer than four activities`)
      for (const word of lesson.vocabulary || []) {
        if (!word.hanzi || !word.pinyin || !word.meaning) errors.push(`${file}/${lesson.id}: incomplete vocabulary record`)
        if (word.audio?.type === 'file' || word.audio?.src) errors.push(`${file}/${lesson.id}: bundled audio is not allowed`)
      }
    }
  }
}
const vocabFile = path.resolve('src/curriculum/data/hsk1-3-vocabulary.json')
const vocab = JSON.parse(fs.readFileSync(vocabFile, 'utf8'))
if (!Array.isArray(vocab.words)) errors.push('vocabulary bank: words must be an array')
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`Validated ${files.length} course packs: ${lessonCount} lessons, ${vocabCount} lesson vocabulary records, ${grammarCount} grammar notes, ${dialogueCount} dialogues, ${activityCount} activities.`)
console.log(`Vocabulary bank currently contains ${vocab.words.length} entries. GitHub build refreshes it from the CC BY 4.0 HSK 3.0 dataset.`)
