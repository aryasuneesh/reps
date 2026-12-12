import { PY_HARNESS } from './harness'
import type { Job } from './types'

const CDN = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'
let ready: Promise<any> | null = null

async function boot() {
  const { loadPyodide } = await import(/* @vite-ignore */ CDN + 'pyodide.mjs')
  const py = await loadPyodide({ indexURL: CDN })
  py.runPython(PY_HARNESS)
  return py
}

self.onmessage = async (e: MessageEvent<{ id: number; job: Job | null }>) => {
  const { id, job } = e.data
  try {
    ready ??= boot()
    const py = await ready
    if (!job) return postMessage({ id, ready: true })
    await py.loadPackagesFromImports([job.setup, job.code, job.sol].filter(Boolean).join('\n').replace(/^\s+(?=import|from)/gm, ''))
      .catch(() => {})
    postMessage({ id, started: true })
    const proxy = job.demo ? py.globals.get('_demo')(job.setup ?? '', job.code) : py.globals.get('_run')(job.setup ?? '', job.code, job.sol ?? null, py.toPy(job.tests ?? []))
    const res = proxy.toJs({ dict_converter: Object.fromEntries })
    proxy.destroy()
    postMessage({ id, res })
  } catch (err) {
    ready = ready && (await ready.then(() => ready, () => null))
    postMessage({ id, fail: String(err) })
  }
}
