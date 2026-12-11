import type { Lesson } from '../types'

export const lessons: Lesson[] = [
  {
    id: 'hello',
    title: 'Say hello',
    subtitle: 'Your first Mandarin greeting',
    hanzi: '你好',
    pinyin: 'Nǐ hǎo',
    meaning: 'Hello',
    audioText: '你好',
    tip: '你好 is the standard way to say hello. 你 means “you” and 好 means “good”.',
    exercises: [
      { id: 'hello-1', prompt: 'What does 你好 mean?', options: ['Hello', 'Goodbye', 'Thank you'], answer: 'Hello', explanation: '你好 (Nǐ hǎo) is the everyday greeting “hello”.' },
      { id: 'hello-2', prompt: 'Choose the correct pinyin for 你好.', options: ['Nǐ hǎo', 'Nǐ hē', 'Nǐ hào'], answer: 'Nǐ hǎo', explanation: 'Both syllables use the third tone in their written dictionary form.' }
    ]
  },
  {
    id: 'thanks',
    title: 'Say thank you',
    subtitle: 'A useful expression of gratitude',
    hanzi: '谢谢',
    pinyin: 'Xièxie',
    meaning: 'Thank you',
    audioText: '谢谢',
    tip: '谢谢 is commonly used to thank someone. The second syllable is often pronounced lightly.',
    exercises: [
      { id: 'thanks-1', prompt: 'How do you say “thank you”?', options: ['再见', '谢谢', '你好'], answer: '谢谢', explanation: '谢谢 (Xièxie) means “thank you”.' },
      { id: 'thanks-2', prompt: 'Which meaning matches 谢谢?', options: ['Please', 'Thank you', 'Sorry'], answer: 'Thank you', explanation: '谢谢 is the standard expression of thanks.' }
    ]
  },
  {
    id: 'name',
    title: 'Ask someone’s name',
    subtitle: 'Start a simple conversation',
    hanzi: '你叫什么名字？',
    pinyin: 'Nǐ jiào shénme míngzi?',
    meaning: 'What is your name?',
    audioText: '你叫什么名字',
    tip: '叫 means “to be called”. 什么 means “what”, and 名字 means “name”.',
    exercises: [
      { id: 'name-1', prompt: 'What does 你叫什么名字？ mean?', options: ['Where are you?', 'What is your name?', 'How are you?'], answer: 'What is your name?', explanation: '你叫什么名字？ is a common way to ask someone’s name.' }
    ]
  }
]
