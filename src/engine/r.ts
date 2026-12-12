import { R_HARNESS } from './harness'
import type { Job, RunResult } from './types'

const CDN = 'https://webr.r-wasm.org/v0.6.1/'
let boot: Promise<any> | null = null
const installed = new Set<string>()

async function start() {
  const { WebR } = await import(/* @vite-ignore */ CDN + 'webr.mjs')
  const webR = new WebR({ baseUrl: CDN })
  await webR.init()
  await webR.evalRVoid(R_HARNESS)
  return webR
}
const get = () => (boot ??= start().catch((e) => { boot = null; throw e }))
export const warmR = () => { get().catch(() => {}) }

async function packages(webR: any, src: string) {
  const want = [...src.matchAll(/library\((\w+)\)|(\w+)::/g)].map((m) => m[1] ?? m[2])
  if (want.includes('ggplot2') || src.includes('.aes_of')) want.push('rlang')
  const base = new Set(['stats', 'utils', 'base', 'datasets', 'graphics', 'methods', 'grid'])
  const todo = [...new Set(want)].filter((p) => !installed.has(p) && !base.has(p))
  if (!todo.length) return
  await webR.installPackages(todo, { quiet: true })
  todo.forEach((p) => installed.add(p))
}

const b64 = async (img: ImageBitmap) => {
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  c.getContext('2d')!.drawImage(img, 0, 0)
  return c.toDataURL('image/png').split(',')[1]
}

export async function runR(job: Job): Promise<RunResult> {
  const webR = await get()
  const setup = job.setup ?? ''
  await packages(webR, [setup, job.code, job.sol ?? ''].join('\n'))
  const work = go(webR, setup, job)
  // ponytail: without cross-origin isolation webR cannot be interrupted, so a runaway loop costs a restart.
  const limit = new Promise<RunResult>((res) => setTimeout(() => res({
    out: '', figs: [], results: [], error: { type: 'Timeout', msg: 'Stopped after 20 seconds. Look for a loop that never ends.' },
  }), 20000))
  const r = await Promise.race([work, limit])
  if (r.error?.type === 'Timeout') { work.catch(() => {}); webR.close(); boot = null; installed.clear() }
  return r
}

async function go(webR: any, setup: string, job: Job): Promise<RunResult> {
  const res: RunResult = { out: '', error: null, results: [], figs: [] }
  const shelter = await new webR.Shelter()
  try {
    if (job.demo) {
      const a = await new shelter.RList({ setup, code: job.code })
      const cap = await shelter.captureR('.demo(a$setup, a$code)', { env: { a }, captureGraphics: { width: 560, height: 380, bg: 'white' }, throwJsException: true })
      const v: string[] = await cap.result.toArray(), figs: string[] = await Promise.all(cap.images.map(b64))
      if (v[0] === 'ERR') { res.error = { type: 'Error', msg: v[1] }; return res }
      res.rows = []
      for (let i = 0; i < v.length; i += 6) res.rows.push({
        from: +v[i], to: +v[i + 1], out: v[i + 2], err: v[i + 3], figs: v[i + 5] === 'TRUE' ? figs.splice(0, 1) : [],
        vars: v[i + 4] ? v[i + 4].split('\u241e').map((x) => { const [n, val, old] = x.split('\u241f'); return { n, v: val, note: '', old: old === 'TRUE' } }) : [],
      })
      return res
    }
    const env = await new shelter.REnvironment({})
    if (setup) await webR.evalRVoid(`suppressWarnings(suppressMessages({${setup}\n}))`, { env })
    try {
      const cap = await shelter.captureR(job.code, {
        env, withAutoprint: true, throwJsException: true,
        captureGraphics: { width: 560, height: 380, bg: 'white' },
      })
      res.out = cap.output.filter((o: any) => o.type === 'stdout' || o.type === 'stderr').map((o: any) => o.data).join('\n').slice(0, 8000)
      res.figs = await Promise.all(cap.images.map(b64))
    } catch (e: any) {
      const line = /<text>:(\d+):/.exec(e.message)
      res.error = { type: 'Error', msg: e.message.replace(/^Error: /, ''), line: line ? +line[1] : null }
      return res
    }
    if (job.sol == null) return res
    const args = await new shelter.RList({ setup, code: job.code, sol: job.sol, tests: job.tests ?? [] })
    const chk = await shelter.evalR('.check(a$setup, a$code, a$sol, a$tests)', { env: { a: args } })
    const v: string[] = await chk.toArray()
    if (v[0] === 'ERR') res.error = { type: 'Error', msg: v[1] }
    else for (let i = 0; i < v.length; i += 4) res.results.push({ t: v[i], ok: v[i + 1] === 'ok', got: v[i + 2], want: v[i + 3] })
    return res
  } finally { shelter.purge() }
}
