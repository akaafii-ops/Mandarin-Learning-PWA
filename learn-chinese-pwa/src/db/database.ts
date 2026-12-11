import Dexie, { type Table } from 'dexie'

export interface UserProgress {
  id: string
  completed: boolean
  bestScore: number
  attempts: number
  updatedAt: number
}
export interface SavedWord {
  hanzi: string
  pinyin: string
  meaning: string
  dueAt: number
  intervalDays: number
  repetitions: number
}

class LearnChineseDB extends Dexie {
  progress!: Table<UserProgress, string>
  words!: Table<SavedWord, string>
  constructor() {
    super('learn-chinese-v1')
    this.version(1).stores({
      progress: 'id, completed, updatedAt',
      words: 'hanzi, dueAt'
    })
  }
}
export const db = new LearnChineseDB()

export async function saveLessonResult(id: string, score: number) {
  const previous = await db.progress.get(id)
  await db.progress.put({
    id,
    completed: true,
    bestScore: Math.max(score, previous?.bestScore ?? 0),
    attempts: (previous?.attempts ?? 0) + 1,
    updatedAt: Date.now()
  })
}
