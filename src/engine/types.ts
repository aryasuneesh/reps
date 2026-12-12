export type Lang = 'py' | 'r'
export interface Job { setup?: string; code: string; sol?: string; tests?: string[]; demo?: boolean }
export interface TestResult { t: string; ok: boolean; got: string; want: string }
/** One statement of a demo: what it showed and which names it changed. */
export interface Row { from: number; to: number; out: string; err: string; vars: { n: string; v: string; note: string; old: boolean }[]; figs: string[] }
export interface RunResult {
  rows?: Row[]
  out: string
  error: { type: string; msg: string; line?: number | null } | null
  results: TestResult[]
  figs: string[]
}
