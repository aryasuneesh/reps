// Runs every exercise: the solution must pass its own tests, the starter must not.
// Needs Rscript with the tidyverse on this machine. `npm run verify [py|r|id-prefix]`
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { loadPyodide } from 'pyodide'

globalThis.localStorage ??= { getItem: () => null, setItem: () => {} }
const load = async (file) => {
  const r = await build({ entryPoints: [file], bundle: true, format: 'esm', write: false, external: ['react'], logLevel: 'silent' })
  const out = `node_modules/.cache/verify-${file.replace(/\W/g, '-')}.mjs`
  mkdirSync('node_modules/.cache', { recursive: true }); writeFileSync(out, r.outputFiles[0].text)
  return import('../' + out)
}
const { chapters } = await load('src/content/index.ts')
const { PY_HARNESS, R_HARNESS } = await load('src/engine/harness.ts')
const { schedule, streak, daysUntil } = await load('src/store.ts')
const only = process.argv[2]
const bad = []
const fail = (id, why) => bad.push(`${id}: ${why}`)

// Spacing and streak
const now = '2026-12-12'
let it = schedule(undefined, 'clean', now); assert.equal(it.due, '2026-12-13')
it = schedule(it, 'clean', '2026-12-13'); assert.equal(it.due, '2026-12-16')
assert.equal(schedule(it, 'clean', '2026-12-14').due, it.due, 'early practice must not move the due date')
assert.equal(schedule(it, 'fail', '2026-12-16').due, '2026-12-17')
assert.ok(daysUntil(schedule({ box: 6, due: '2027-01-20', n: 9, miss: 0 }, 'clean', '2027-01-20').due) < daysUntil('2027-01-28'), 'due before the exam')
assert.equal(streak({ '2026-12-12': 1, '2026-12-10': 1 }, now), 2)
assert.equal(streak({ '2026-12-12': 1, '2026-12-09': 1 }, now), 1)
assert.equal(streak({ '2026-12-11': 1 }, now), 1)
assert.equal(streak({}, now), 0)

// Structure
const all = chapters.flatMap((c) => c.lessons).flatMap((l) => [...l.steps.filter((s) => s.id), ...l.cards])
const ids = new Set()
const bare = (s) => s.replace(/#.*$/gm, '')
for (const s of all) {
  if (ids.has(s.id)) fail(s.id, 'duplicate id'); ids.add(s.id)
  if (s.t === 'predict' && !s.opts[s.a]) fail(s.id, 'answer index')
  if (s.t !== 'code') continue
  if (!(s.walk?.length >= 2)) fail(s.id, 'walk missing')
  if (s.ask?.length !== 2) fail(s.id, 'needs two follow-ups')
  for (const a of s.ask ?? []) if (a.length !== 4 || !a[1][a[2]] || a[1].length < 2) fail(s.id, 'follow-up shape')
  if (!s.hints.length || !s.why || !s.tests?.length) fail(s.id, 'hints, why or tests missing')
  for (const m of s.must ?? []) if (!bare(s.sol).includes(m)) fail(s.id, `solution lacks ${m}`)
  for (const m of s.ban ?? []) if (bare(s.sol).includes(m)) fail(s.id, `solution uses banned ${m}`)
}
// Every course module must point to lessons that exist and that really teach its terms.
const { course } = await load('src/content/course.ts')
const byId = new Map(chapters.flatMap((c) => c.lessons).map((l) => [l.id, JSON.stringify({ ...l, steps: l.steps.map(({ scene, ...s }) => s) }).replaceAll('\\"', '"')]))
for (const m of course) {
  for (const id of m.lessons) if (!byId.has(id)) fail(m.title, `no lesson ${id}`)
  const text = m.lessons.map((id) => byId.get(id) ?? '').join(' ')
  const gone = m.terms.filter((t) => !text.includes(t))
  if (gone.length) fail(`${m.kind} ${m.title}`, `not covered: ${gone.join(', ')}`)
}
for (const id of byId.keys()) if (chapters.find((c) => c.lessons.some((l) => l.id === id)).exam && !course.some((m) => m.lessons.includes(id))) fail(id, 'exam lesson not linked to a module')

// Every function call named in an explanation needs a pop-up, and every pop-up must be reachable.
const { scan, entries } = await load('src/content/gloss/index.ts')
const PLAIN = ['f(x, y)'] // placeholders, not functions
const reached = new Set()
for (const l of chapters.flatMap((c) => c.lessons)) for (const s of l.steps) if (s.t === 'idea') for (const t of [s.say, s.why, s.alt, s.hood]) if (t) {
  const hits = scan(t, s.lang, l.id)
  hits.forEach((h) => reached.add(h.id))
  for (const m of t.matchAll(/[\w.:]*\w\([^)]*\)?/g)) if (!PLAIN.includes(m[0]) && !hits.some((h) => h.from < m.index + m[0].length && h.to > m.index)) fail(l.id, `no pop-up for ${m[0]}`)
}
for (const e of entries) for (const t of [e.what, e.how, e.trap]) scan(t, e.lang).forEach((h) => reached.add(h.id))
for (const e of entries) if (!reached.has(e.id)) fail(e.id, 'pop-up that no text links to')

const codes = all.filter((s) => s.t === 'code' && (!only || s.lang === only || s.id.startsWith(only)))
const judge = (s, label, err, results) => {
  const pass = !err && results.length === s.tests.length && results.every((r) => r.ok)
  const barred = label === 'starter' && ((s.must ?? []).some((m) => !bare(s.start ?? '').includes(m)) || (s.ban ?? []).some((b) => bare(s.start ?? '').includes(b)))
  if (label === 'solution' && !pass) fail(s.id, `solution fails: ${err ?? JSON.stringify(results.filter((r) => !r.ok))}`)
  if (label === 'starter' && pass && !barred) fail(s.id, 'starter already passes')
}

const py = codes.filter((s) => s.lang === 'py')
if (py.length) {
  const p = await loadPyodide({ packageCacheDir: 'node_modules/.cache/pyodide' })
  await p.loadPackage(['numpy', 'pandas'], { messageCallback: () => {} })
  p.runPython(PY_HARNESS)
  const run = p.globals.get('_run')
  for (const s of py) for (const [label, src] of [['solution', s.sol], ['starter', s.start ?? '']]) {
    const r = run(s.setup ?? '', src, s.sol, p.toPy(s.tests)).toJs({ dict_converter: Object.fromEntries })
    judge(s, label, r.error && `${r.error.type} ${r.error.msg}`, r.results)
  }
}

const rs = codes.filter((s) => s.lang === 'r')
if (rs.length) {
  const q = (x) => JSON.stringify(x).replaceAll('\\u', '\\\\u')
  const src = R_HARNESS + `
options(width = 80); Sys.setenv(LANGUAGE = "en")
say <- function(id, label, v) { for (x in v) cat(id, label, gsub("\\n", " / ", x, fixed = TRUE), sep = "\\t", fill = FALSE, "\\n") }
` + rs.flatMap((s) => [['solution', s.sol], ['starter', s.start ?? '']].map(([label, code]) =>
    `say(${q(s.id)}, ${q(label)}, tryCatch(.check(${q(s.setup ?? '')}, ${q(code)}, ${q(s.sol)}, c(${s.tests.map(q).join(', ')})), error = function(e) c("ERR", paste("harness:", conditionMessage(e)))))`)).join('\n')
  writeFileSync('node_modules/.cache/verify.R', src)
  const r = spawnSync('Rscript', ['--vanilla', '--encoding=UTF-8', 'node_modules/.cache/verify.R'], { encoding: 'utf8', maxBuffer: 1 << 26 })
  if (r.status !== 0) fail('R', r.stderr.slice(-800))
  const rows = r.stdout.split(/\r?\n/).filter(Boolean).map((l) => l.split('\t'))
  for (const s of rs) for (const label of ['solution', 'starter']) {
    const v = rows.filter((x) => x[0] === s.id && x[1] === label).map((x) => x[2])
    if (v[0] === 'ERR') { judge(s, label, v[1], []); continue }
    const results = []
    for (let i = 0; i < v.length; i += 4) results.push({ t: v[i], ok: v[i + 1] === 'ok', got: v[i + 2], want: v[i + 3] })
    judge(s, label, null, results)
    if (label === 'solution') for (const x of results) if (/^Error/.test(x.want) || x.want === 'NULL') fail(s.id, `odd expected value for ${x.t}: ${x.want}`)
  }
}
console.log(`${course.length} course modules, ${entries.length} pop-ups`)
console.log(`${codes.length} coding exercises (${py.length} Python, ${rs.length} R), ${all.filter((s) => s.t === 'predict').length} predictions, ${all.filter((s) => !s.t).length} cards`)
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log('All good.')
process.exit(0)
