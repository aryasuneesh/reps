import type { Job, RunResult } from './types'

let worker: Worker | null = null
let seq = 0
export let pyReady = false

function get() {
  worker ??= new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
  return worker
}

function send(job: Job | null, limitMs = 10000): Promise<RunResult> {
  const w = get()
  const id = ++seq
  return new Promise((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const done = () => { clearTimeout(timer); w.removeEventListener('message', on); w.removeEventListener('error', bad) }
    const bad = () => { done(); worker = null; reject(new Error('Python could not start. Check your connection.')) }
    const on = (e: MessageEvent) => {
      if (e.data.id !== id) return
      if (e.data.ready) { pyReady = true; done(); return resolve(null as any) }
      if (e.data.started) {
        // The clock starts after packages load, so it only catches endless loops.
        timer = setTimeout(() => {
          done(); w.terminate(); worker = null; pyReady = false
          resolve({ out: '', figs: [], results: [], error: { type: 'Timeout', msg: 'Stopped after 10 seconds. Look for a loop that never ends.' } })
        }, limitMs)
        return
      }
      done()
      e.data.fail ? reject(new Error(e.data.fail)) : (pyReady = true, resolve(e.data.res))
    }
    w.addEventListener('message', on)
    w.addEventListener('error', bad)
    w.postMessage({ id, job })
  })
}

export const runPython = (job: Job) => send(job)
export const warmPython = () => { send(null).catch(() => {}) }
