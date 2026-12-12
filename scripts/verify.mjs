// Runs every exercise: the solution must pass its own tests, the starter must not.
// Needs Rscript with the tidyverse on this machine. `npm run verify [py|r|id-prefix]`
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
const { runs } = await load('src/content/types.ts')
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
const { scan, entries, needs } = await load('src/content/gloss/index.ts')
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
// Every snippet runs on its own, shows something, and only fails where its comment says so.
const snips = chapters.flatMap((c) => c.lessons).flatMap((l) => l.steps.filter((s) => (s.t === 'idea' || s.t === 'predict') && runs(s))
  .map((s) => ({ id: s.id ?? `${l.id}: ${s.title}`, lang: s.lang ?? l.lang, data: s.data ?? '', code: s.code, lesson: l.id, guess: s.t === 'predict' && /error|cannot|stop/i.test(s.opts[s.a]) })))
  .filter((s) => !only || only === 'snips' || s.lang === only || s.lesson.startsWith(only.split('-')[0]))
// Pop-up examples too, with only the packages we load for them.
const stored = JSON.parse(readFileSync('src/content/gloss/out.json', 'utf8'))
for (const e of entries) if (e.run && (!only || only === 'snips' || only === e.lang)) snips.push({ id: `pop-up ${e.id}`, lang: e.lang, lesson: '', data: needs(e, stored[e.id].libs), code: e.code, guess: /error/i.test(stored[e.id].text ?? '') })
const look = (s, rows, err) => {
  if (err) return s.guess || fail(s.id, `snippet does not start: ${err}`)
  const lines = s.code.split('\n')
  for (const r of rows) if (r.err && (!s.guess || /not defined|not find/.test(r.err)) && !/error/i.test(lines.slice(r.from - 1, r.to).join('\n'))) fail(s.id, `line ${r.from}: ${r.err.split('\n')[0]}`)
  if (!rows.some((r) => r.out || r.err || r.vars.length || r.plot)) fail(s.id, 'snippet shows nothing')
  if (process.env.SHOW) for (const r of rows) console.log(`${s.id} | ${lines.slice(r.from - 1, r.to).join(' ⏎ ').slice(0, 110)}\n      ${(r.out + (r.err && ' !! ' + r.err)).replaceAll('\n', '\n      ')}${r.vars.map((v) => ` [${v.n}${v.note && ': ' + v.note}]`).join('')}${r.plot ? ' (plot)' : ''}`)
}
if (snips.some((s) => s.lang === 'py')) {
  const p = await loadPyodide({ packageCacheDir: 'node_modules/.cache/pyodide' })
  await p.loadPackage(['numpy', 'pandas', 'matplotlib'], { messageCallback: () => {} })
  p.runPython(PY_HARNESS)
  for (const s of snips) if (s.lang === 'py') {
    const r = p.globals.get('_demo')(s.data, s.code).toJs({ dict_converter: Object.fromEntries })
    look(s, r.rows.map((x) => ({ ...x, plot: x.figs.length })), r.error && `${r.error.type} ${r.error.msg}`)
  }
}
const rsnips = snips.filter((s) => s.lang === 'r')
if (rsnips.length) {
  const q = (x) => JSON.stringify(x).replaceAll('\\u', '\\\\u')
  writeFileSync('node_modules/.cache/snips.R', R_HARNESS + `
options(width = 80); Sys.setenv(LANGUAGE = "en"); pdf(NULL); setwd(tempdir()); res <- list()
fresh <- function() for (p in setdiff(.packages(), c("stats", "graphics", "grDevices", "utils", "datasets", "methods", "base"))) try(detach(paste0("package:", p), character.only = TRUE, force = TRUE), silent = TRUE)
${rsnips.map((s, i) => `fresh(); res[[${i + 1}]] <- .demo(${q(s.data)}, ${q(s.code)})`).join('\n')}
writeLines(jsonlite::toJSON(res), "${process.cwd().replaceAll('\\', '/')}/node_modules/.cache/snips.json", useBytes = TRUE)
`)
  const r = spawnSync('Rscript', ['--vanilla', '--encoding=UTF-8', 'node_modules/.cache/snips.R'], { encoding: 'utf8', maxBuffer: 1 << 26 })
  if (r.status !== 0) fail('R snippets', r.stderr.slice(-800))
  else JSON.parse(readFileSync('node_modules/.cache/snips.json', 'utf8')).forEach((v, i) => {
    const rows = []
    if (v[0] !== 'ERR') for (let j = 0; j < v.length; j += 6) rows.push({ from: +v[j], to: +v[j + 1], out: v[j + 2], err: v[j + 3], vars: v[j + 4] ? v[j + 4].split('\u241e').map((x) => ({ n: x.split('\u241f')[0], note: '' })) : [], plot: v[j + 5] === 'TRUE' })
    look(rsnips[i], rows, v[0] === 'ERR' && v[1])
  })
}
console.log(`${snips.length} runnable snippets`)
console.log(`${course.length} course modules, ${entries.length} pop-ups`)
console.log(`${codes.length} coding exercises (${py.length} Python, ${rs.length} R), ${all.filter((s) => s.t === 'predict').length} predictions, ${all.filter((s) => !s.t).length} cards`)
if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
console.log('All good.')
process.exit(0)
