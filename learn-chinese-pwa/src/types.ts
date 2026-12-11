export type Exercise = {
  id: string
  prompt: string
  options: string[]
  answer: string
  explanation: string
}
export type LessonWord = { hanzi: string; pinyin: string; meaning: string }
export type DialogueTurn = { speaker: string; hanzi: string; pinyin?: string; translation?: string }
export type Lesson = {
  id: string
  title: string
  subtitle: string
  hanzi: string
  pinyin: string
  meaning: string
  audioText: string
  tip: string
  exercises: Exercise[]
  vocabulary?: LessonWord[]
  dialogue?: Array<{ title: string; turns: DialogueTurn[] }>
  grammarNotes?: Array<{ title: string; explanation: string; examples?: string[] }>
}
