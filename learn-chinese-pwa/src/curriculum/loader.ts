import manifest from './manifest.json'

export type CurriculumLevel = { id: string; title: string; status: string; pack: string }
export type CoursePack = {
  packId: string
  title: string
  level: string
  standard: string
  units: Array<{
    id: string
    title: string
    description?: string
    lessons: Array<Record<string, unknown> & { id: string; title: string }>
  }>
}

export const curriculumLevels = manifest.levels as CurriculumLevel[]

const packLoaders: Record<string, () => Promise<{ default: CoursePack }>> = {
  'foundation.json': () => import('./packs/foundation.json'),
  'hsk1.json': () => import('./packs/hsk1.json'),
  'hsk2.json': () => import('./packs/hsk2.json'),
  'hsk3.json': () => import('./packs/hsk3.json')
}

export async function loadCoursePack(levelId: string): Promise<CoursePack> {
  const level = curriculumLevels.find(item => item.id === levelId)
  if (!level) throw new Error(`Unknown curriculum level: ${levelId}`)
  const loader = packLoaders[level.pack]
  if (!loader) throw new Error(`No course pack registered for ${level.pack}`)
  const module = await loader()
  return module.default as CoursePack
}
