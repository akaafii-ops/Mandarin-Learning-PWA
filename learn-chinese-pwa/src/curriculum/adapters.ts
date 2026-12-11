import type { Lesson } from '../types'
import type { CoursePack } from './loader'

export function coursePackToLessons(pack: CoursePack): Lesson[] {
  return pack.units.flatMap(unit => unit.lessons.map(raw => {
    const lesson = raw as {
      id: string; title: string; objectives?: string[]
      vocabulary?: Array<{ hanzi: string; pinyin: string; meaning: string; audio?: { text?: string } }>
      grammar?: Array<{ title: string; explanation: string; examples?: string[] }>
      dialogue?: Array<{ title: string; turns: Array<{ speaker: string; hanzi: string; pinyin?: string; translation?: string }> }>
      activities?: Array<{ type?: string; prompt?: string; options?: string[]; answer?: string; explanation?: string; audioText?: string }>
    }
    const words = lesson.vocabulary ?? []
    const word = words[0]
    const activities = (lesson.activities ?? []).filter(item => item.type === 'multiple-choice' || item.type === 'listen-and-select')
    return {
      id: lesson.id,
      title: lesson.title,
      subtitle: lesson.objectives?.[0] ?? unit.title,
      hanzi: word?.hanzi ?? '你好',
      pinyin: word?.pinyin ?? 'Nǐ hǎo',
      meaning: word?.meaning ?? 'Hello',
      audioText: word?.audio?.text ?? word?.hanzi ?? '你好',
      tip: `Learning objective: ${(lesson.objectives ?? []).join('; ') || unit.title}`,
      exercises: activities.map((activity, index) => ({
        id: `${lesson.id}-activity-${index + 1}`,
        prompt: activity.prompt ?? 'Choose the correct answer.',
        options: activity.options ?? [],
        answer: activity.answer ?? '',
        explanation: activity.explanation ?? 'Review the lesson and try again.'
      })),
      vocabulary: words.map(({ hanzi, pinyin, meaning }) => ({ hanzi, pinyin, meaning })),
      dialogue: lesson.dialogue ?? [],
      grammarNotes: lesson.grammar ?? []
    } satisfies Lesson
  })).filter(lesson => lesson.exercises.length > 0)
}
