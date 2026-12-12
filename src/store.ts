import { useSyncExternalStore } from 'react'

export const EXAM = '2027-01-28'
/** Course chapters should be done by this date, leaving two weeks of pure review. */
export const LEARN_BY = '2027-01-14'

export type Grade = 'clean' | 'helped' | 'fail'
export interface Item { box: number; due: string; n: number; miss: number }
export interface State {
  v: 1; xp: number; days: Record<string, number>; items: Record<string, Item>
  done: Record<string, string>; pos: Record<string, number>; drafts: Record<string, string>
  notes: Record<string, string>; projects: Record<string, number[]>; exams: { d: string; got: number; of: number }[]
  sound: boolean; theme: 'auto' | 'light' | 'dark'
}

const KEY = 'reps'
const empty = (): State => ({ v: 1, xp: 0, days: {}, items: {}, done: {}, pos: {}, drafts: {}, notes: {}, projects: {}, exams: [], sound: true, theme: 'auto' })

const DAY = 864e5
const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => iso(new Date())
// Noon avoids off-by-one days when clocks change.
const noon = (s: string) => new Date(s + 'T12:00:00').getTime()
export const daysUntil = (s: string, from = today()) => Math.round((noon(s) - noon(from)) / DAY)
export const addDays = (s: string, n: number) => iso(new Date(noon(s) + n * DAY))

// Days until the next visit, by box. Before the exam, gaps shrink so everything comes back in time.
const GAPS = [1, 1, 3, 7, 14, 30, 60]
export const MAX_BOX = GAPS.length - 1
export function schedule(old: Item | undefined, grade: Grade, now = today()): Item {
  const it = old ?? { box: 0, due: now, n: 0, miss: 0 }
  const early = old && old.due > now
  // Extra practice before the due date does not count as remembering over time.
  const box = grade === 'fail' ? 1 : grade === 'helped' ? Math.max(1, it.box - 1) : early ? it.box : Math.min(MAX_BOX, it.box + 1)
  if (early && grade === 'clean') return { ...it, n: it.n + 1 }
  const left = daysUntil(EXAM, now)
  const gap = left > 1 ? Math.min(GAPS[box], Math.max(1, Math.floor(left / 3))) : GAPS[box]
  return { box, due: addDays(now, gap), n: it.n + 1, miss: it.miss + (grade === 'fail' ? 1 : 0) }
}

/** One missed day is forgiven. Two in a row ends the streak. */
export function streak(days: Record<string, number>, now = today()): number {
  let n = 0, gap = 0
  for (let d = now, first = true; ; d = addDays(d, -1), first = false) {
    if (days[d]) { n++; gap = 0 } else if (!first && ++gap > 1) return n
    if (d < '2026-01-01') return n
  }
}

let state: State = load()
function load(): State {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return empty() }
}
const subs = new Set<() => void>()
export function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: keep going in memory */ }
  subs.forEach((f) => f())
}
export const get = () => state
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state)

export function record(id: string, grade: Grade, xp: number) {
  const d = today()
  set({
    items: { ...state.items, [id]: schedule(state.items[id], grade, d) },
    xp: state.xp + xp, days: { ...state.days, [d]: (state.days[d] ?? 0) + 1 },
  })
}
export const level = (xp: number) => { const n = Math.floor(Math.sqrt(xp / 40)) + 1; return { n, from: 40 * (n - 1) ** 2, to: 40 * n ** 2 } }

export function importState(text: string) {
  const s = JSON.parse(text)
  if (s?.v !== 1 || typeof s.items !== 'object') throw new Error('not a Reps backup')
  set({ ...empty(), ...s })
}
