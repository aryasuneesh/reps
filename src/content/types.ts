import type { Lang } from '../engine/types'

export type Tone = 'plain' | 'a' | 'b' | 'c' | 'd' | 'head' | 'ghost' | 'note'
export interface Cell { k: string; t: string; r: number; c: number; tone?: Tone; w?: number }
export interface Scene { rows: number; cols: number; steps: { say: string; cells: Cell[] }[] }

export interface Idea {
  t: 'idea'; title: string; say: string; lang?: Lang; code?: string
  /** Run before the snippet, so that it works on its own. `still`: not for running (shell, config). */
  data?: string; still?: boolean
  scene?: Scene; lab?: 'ggplot' | 'regex'
  why?: string; alt?: string; hood?: string
}
export interface Predict { t: 'predict'; id: string; lang: Lang; q: string; code?: string; opts: string[]; a: number; why: string; data?: string; still?: boolean }
/** Can this snippet run? Comments alone (shell, Markdown) cannot. */
export const runs = (s: Idea | Predict) => !!s.code && !s.still && s.code.split('\n').some((l) => l.trim() && l.trim()[0] !== '#')
export interface Code {
  t: 'code'; id: string; lang: Lang; q: string
  setup?: string; start?: string; sol: string; tests?: string[]
  must?: string[]; ban?: string[]; hints: string[]; why: string; boss?: boolean
  /** The reveal: the solution one step at a time, then follow-up questions. */
  walk: string[]; ask: Ask[]
}
/** Question, options, index of the right one, why. */
export type Ask = [string, string[], number, string]
export type Step = Idea | Predict | Code
export interface Card { id: string; f: string; b: string; oral?: boolean }
export interface Lesson { id: string; title: string; blurb: string; lang: Lang; steps: Step[]; cards: Card[] }
export interface Chapter { id: string; title: string; tone: 'a' | 'b' | 'c' | 'd'; exam: boolean; lessons: Lesson[] }
export interface Project { id: string; title: string; lang: string; hours: string; pitch: string; data: string; steps: string[]; stretch: string; talk: string }

export const idea = (title: string, say: string, rest: Omit<Idea, 't' | 'title' | 'say'> = {}): Idea => ({ t: 'idea', title, say, ...rest })
export const predict = (id: string, lang: Lang, q: string, code: string, opts: string[], a: number, why: string, more: Pick<Predict, 'data' | 'still'> = {}): Predict => ({ t: 'predict', id, lang, q, code, opts, a, why, ...more })
export const code = (id: string, lang: Lang, q: string, rest: Omit<Code, 't' | 'id' | 'lang' | 'q'>): Code => ({ t: 'code', id, lang, q, ...rest })
export const card = (id: string, f: string, b: string): Card => ({ id, f, b })
/** A question to answer out loud, as in the oral exam. */
export const oral = (id: string, f: string, b: string): Card => ({ id, f, b, oral: true })
