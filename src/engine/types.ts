export type Lang = 'py' | 'r'
export interface Job { setup?: string; code: string; sol?: string; tests?: string[] }
export interface TestResult { t: string; ok: boolean; got: string; want: string }
export interface RunResult {
  out: string
  error: { type: string; msg: string; line?: number | null } | null
  results: TestResult[]
  figs: string[]
}
