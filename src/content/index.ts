import type { Card, Chapter, Code, Lesson, Predict } from './types'
import { ch1 } from './ch1-python'
import { ch2 } from './ch2-r'
import { ch3 } from './ch3-text'
import { ch4 } from './ch4-tidyverse'
import { ch5 } from './ch5-pandas'
import { ch6 } from './ch6-tools'
import { ch7 } from './ch7-algorithms'
import * as core from './more-core'
import * as data from './more-data'

/** Put a lesson right after another one. */
const after = (c: Chapter, extra: Record<string, Lesson[]>): Chapter =>
  ({ ...c, lessons: c.lessons.flatMap((l) => [l, ...(extra[l.id] ?? [])]) })

export const chapters: Chapter[] = [
  after(ch1, { names: [core.operators, core.collections], functions: [core.scope] }),
  after(ch2, { missing: [core.rtypes], pipes: [core.robust] }),
  after(ch3, { stringr: [core.stringr2, core.chem] }),
  after(ch4, { tidy: [data.files], grouping: [data.verbs2], polish: [data.statplots], models: [data.gapminder] }),
  after(ch5, { axis: [data.linalg], reshape: [data.index] }),
  after(ch6, { git: [core.markdown, core.workspace], habits: [core.packages] }),
  ch7,
]
export const lessons: Lesson[] = chapters.flatMap((c) => c.lessons)

export type Rep = { id: string; lesson: Lesson; chapter: Chapter } & ({ kind: 'ex'; ex: Code | Predict } | { kind: 'card'; card: Card })
export const reps = new Map<string, Rep>()
for (const chapter of chapters) for (const lesson of chapter.lessons) {
  for (const s of lesson.steps) if (s.t !== 'idea') reps.set(s.id, { id: s.id, lesson, chapter, kind: 'ex', ex: s })
  for (const c of lesson.cards) reps.set(c.id, { id: c.id, lesson, chapter, kind: 'card', card: c })
}
export const exercises = (l: Lesson) => l.steps.filter((s): s is Code | Predict => s.t !== 'idea')

/** Open with the first prediction, before any teaching. Struggling briefly first makes the lesson stick better. */
export function flow(l: Lesson) {
  const i = l.steps.findIndex((s) => s.t === 'predict')
  // Beginners in R need the explanation first; guessing at unknown syntax teaches little.
  if (i < 1 || l.lang === 'r') return l.steps
  return [l.steps[i], ...l.steps.filter((_, j) => j !== i)]
}
