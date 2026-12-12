import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { chapters, exercises, flow, lessons, reps, type Rep } from './content'
import { course, COURSE } from './content/course'
import { projects } from './content/projects'
import type { Lesson } from './content/types'
import type { Lang, RunResult } from './engine/types'
import { warmPython } from './engine/python'
import { warmR } from './engine/r'
import { daysUntil, EXAM, importState, get, LEARN_BY, level, MAX_BOX, record, set, streak, today, useStore, type Grade } from './store'
import { burst, chime, Editor, Note, Rich } from './ui/bits'
import { CardView, CodeStep, IdeaView, LANG, Output, PredictView, run, type Mode } from './ui/steps'

const useRoute = () => {
  const read = () => location.hash.replace(/^#\/?/, '').split('/')
  const [r, setR] = useState(read)
  useEffect(() => { const f = () => { setR(read()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}
const go = (p: string) => { location.hash = '#/' + p }
const due = () => Object.entries(get().items).filter(([id, i]) => i.due <= today() && reps.has(id)).map(([id]) => id)
const mix = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])
const pay = (r: Rep, g: Grade) => Math.round((r.kind === 'card' ? 2 : r.ex.t === 'predict' ? 4 : r.ex.boss ? 25 : 10) * (g === 'clean' ? 1 : 0.5))
const warm = (l: Lang) => (l === 'py' ? warmPython() : warmR())

function RepView({ r, mode, onDone }: { r: Rep; mode: Mode; onDone: (g: Grade) => void }) {
  return r.kind === 'card' ? <CardView key={r.id} c={r.card} onDone={onDone} />
    : r.ex.t === 'predict' ? <PredictView key={r.id} s={r.ex} onDone={onDone} /> : <CodeStep key={r.id} s={r.ex} mode={mode} onDone={onDone} />
}

/** `walk` lets you move between the steps you have already reached. */
function Bar({ at, of, left, label, walk }: { at: number; of: number; left?: string; label: string; walk?: { top: number; to: (i: number) => void } }) {
  return <header className="bar">
    <a className="quit" href="#/" aria-label="Back to home">✕</a>
    {walk && <button className="mini" disabled={at === 0} onClick={() => walk.to(at - 1)}>← Back</button>}
    <div className="track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={of} aria-valuenow={at}>
      {Array.from({ length: of }, (_, i) => <i key={i} className={i === at ? 'now' : i < (walk?.top ?? at) ? 'on' : ''} />)}
    </div>
    {walk && at < walk.top && <button className="mini" onClick={() => walk.to(at + 1)}>Next →</button>}
    <span className="bar-note">{left}</span>
  </header>
}

function Finish({ title, lines, next }: { title: string; lines: string[]; next?: { href: string; label: string } }) {
  useEffect(() => { chime('big'); burst() }, [])
  return <section className="step finish">
    <h2>{title}</h2>
    {lines.map((l) => <p key={l} className="lead">{l}</p>)}
    <div className="foot">{next && <a className="go" href={next.href}>{next.label}</a>}<a className="soft" href="#/">Home</a></div>
  </section>
}

const nextLesson = () => lessons.find((l) => !get().done[l.id])

function LessonPage({ l }: { l: Lesson }) {
  const steps = useMemo(() => flow(l), [l])
  const [i, setI] = useState(() => { const p = get().pos[l.id] ?? 0; return p < steps.length ? p : 0 })
  const [top, setTop] = useState(i) // furthest step reached
  const [open, setOpen] = useState([i]) // opened steps stay mounted, so going back loses nothing
  useEffect(() => { // a fresh start of the lesson starts with empty editors
    if (i === 0) set({ drafts: Object.fromEntries(Object.entries(get().drafts).filter(([id]) => !id.startsWith(l.id + '-'))) })
  }, [])
  const [xp0] = useState(get().xp)
  useEffect(() => { for (const g of new Set(l.steps.flatMap((s) => (s.t === 'code' ? [s.lang] : [])))) warm(g) }, [l])
  const to = (n: number) => { setI(n); setTop((t) => Math.max(t, n)); setOpen((o) => (o.includes(n) ? o : [...o, n])); scrollTo(0, 0) }
  const next = () => {
    const n = i + 1
    if (i < top) return to(n) // seen before: no second XP, no second grade
    set({ pos: { ...get().pos, [l.id]: n } })
    if (n === steps.length) {
      const items = { ...get().items }
      for (const c of l.cards) items[c.id] ??= { box: 0, due: today(), n: 0, miss: 0 }
      set({ done: { ...get().done, [l.id]: today() }, items, pos: { ...get().pos, [l.id]: 0 } })
    }
    to(n)
  }
  const ex = (g: Grade) => { const s = steps[i]; if (s.t !== 'idea' && i === top) record(s.id, g, pay(reps.get(s.id)!, g)); next() }
  const finish = () => {
    const n = nextLesson()
    return <Finish title={`${l.title}: done`} lines={[`+${get().xp - xp0} XP. ${l.cards.length} recall cards join your reviews today.`]} next={due().length ? { href: '#/review', label: 'Lock it in: quick review' } : n && { href: `#/learn/${n.id}`, label: `Next: ${n.title}` }} />
  }
  return <>
    <Bar at={i} of={steps.length} label="Lesson progress" left={l.title} walk={{ top, to }} />
    {steps.map((s, n) => open.includes(n) && <div key={n} hidden={n !== i}>
      {s.t === 'idea' ? <IdeaView s={s} lesson={l.id} onDone={next} /> : s.t === 'predict' ? <PredictView s={s} cold={n === 0 && l.lang !== 'r'} onDone={ex} /> : <CodeStep s={s} mode="lesson" onDone={ex} />}
    </div>)}
    {i === steps.length && finish()}
  </>
}

/** Runs a queue of mixed exercises. Missed cards and predictions come back at the end of the same session. */
function Session({ ids, title, mode = 'review', after }: { ids: string[]; title: string; mode?: Mode; after: () => React.JSX.Element }) {
  const [q, setQ] = useState(ids)
  const [i, setI] = useState(0)
  useEffect(() => { for (const id of ids) { const r = reps.get(id)!; if (r.kind === 'ex' && r.ex.t === 'code') warm(r.ex.lang) } }, [])
  if (i >= q.length) return after()
  const r = reps.get(q[i])!
  const done = (g: Grade) => {
    const again = q.indexOf(q[i]) < i
    if (!again) record(r.id, g, pay(r, g))
    if (g === 'fail' && !again && (r.kind === 'card' || r.ex.t === 'predict')) setQ([...q, r.id])
    setI(i + 1); scrollTo(0, 0)
  }
  return <><Bar at={i} of={q.length} label="Session progress" left={`${title} · ${r.lesson.title}`} /><div key={i}><RepView r={r} mode={mode} onDone={done} /></div></>
}

function ReviewPage() {
  const [ids] = useState(() => {
    const it = get().items
    return mix(due().sort((a, b) => it[b].miss - it[a].miss || it[a].due.localeCompare(it[b].due)).slice(0, 12))
  })
  const [xp0] = useState(get().xp)
  if (!ids.length) { const n = nextLesson(); return <section className="step"><h2>Nothing due right now</h2><p className="lead">Your reviews come back on the day you are about to forget them.</p><div className="foot">{n && <a className="go" href={`#/learn/${n.id}`}>Learn: {n.title}</a>}<a className="soft" href="#/drill">Mixed drill instead</a></div></section> }
  return <Session ids={ids} title="Review" after={() => {
    const more = due().length, n = nextLesson()
    return <Finish title="Reps done" lines={[`+${get().xp - xp0} XP. Streak: day ${streak(get().days)}.`]} next={more ? { href: '#/review/' + Date.now(), label: `${more} more due` } : n && { href: `#/learn/${n.id}`, label: `Next: ${n.title}` }} />
  }} />
}

function ExamPage() {
  const st = useStore()
  const [ids, setIds] = useState<string[] | null>(null)
  const [end, setEnd] = useState(0)
  const [left, setLeft] = useState(0)
  const [i, setI] = useState(0)
  const [got, setGot] = useState(0)
  const saved = useRef(false)
  useEffect(() => { if (!end) return; const t = setInterval(() => setLeft(Math.max(0, end - Date.now())), 500); return () => clearInterval(t) }, [end])
  const over = !!ids && (i >= ids.length || (end > 0 && left === 0))
  useEffect(() => {
    if (over && !saved.current) { saved.current = true; set({ exams: [...get().exams, { d: today(), got, of: ids!.length }] }); setEnd(0) }
  }, [over])
  const begin = () => {
    const pool = [...reps.values()].filter((r) => r.chapter.exam && st.done[r.lesson.id])
    const codes = (lang: Lang, n: number) => mix(pool.filter((r) => r.kind === 'ex' && r.ex.t === 'code' && r.ex.lang === lang)).slice(0, n)
    const talk = mix(pool.filter((r) => r.kind === 'card' && r.card.oral)).slice(0, 2)
    const list = [...codes('py', 2), ...talk.slice(0, 1), ...codes('r', 2), ...talk.slice(1)]
    list.forEach((r) => r.kind === 'ex' && warm(r.ex.lang))
    saved.current = false; setI(0); setGot(0); setIds(list.map((r) => r.id)); setLeft(25 * 6e4); setEnd(Date.now() + 25 * 6e4)
  }
  const ready = chapters.filter((c) => c.exam).flatMap((c) => c.lessons).filter((l) => st.done[l.id]).length
  if (!ids) return <section className="step">
    <p className="tag">Exam room</p><h2>25 minutes, no hints, no AI</h2>
    <p className="lead">Up to four coding tasks and two questions to answer out loud, taken from lessons you have finished. Talk while you type: say what you are doing and why. That is half of a live coding exam.</p>
    {ready < 4 && <Note tone="info">Finish at least 4 course lessons first. You have {ready}.</Note>}
    <div className="foot"><button className="go" disabled={ready < 4} onClick={begin}>Start the clock</button><a className="soft" href="#/">Home</a></div>
    {st.exams.length > 0 && <><h3>Past runs</h3><ul className="runs">{st.exams.slice(-6).reverse().map((e, k) => <li key={k}><span>{e.d}</span><b>{e.got} / {e.of}</b></li>)}</ul></>}
  </section>
  if (over) return <Finish title={`${got} of ${ids.length}`} lines={[got === ids.length ? 'Clean sheet. Do it again in three days.' : 'Misses are back in your reviews from tomorrow.']} next={{ href: '#/review', label: 'Go to reviews' }} />
  const r = reps.get(ids[i])!
  const done = (g: Grade) => { record(r.id, g, pay(r, g)); if (g === 'clean') setGot(got + 1); setI(i + 1); scrollTo(0, 0) }
  const s = Math.ceil(left / 1000)
  return <><Bar at={i} of={ids.length} label="Exam progress" left={`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`} /><RepView key={r.id} r={r} mode="exam" onDone={done} /></>
}

function DrillPage() {
  const [ids] = useState(() => {
    const pool = [...reps.values()].filter((r) => r.kind === 'ex' && get().items[r.id]).map((r) => r.id)
    return mix(pool).slice(0, 8)
  })
  if (!ids.length) return <section className="step"><h2>No material yet</h2><p className="lead">Finish a lesson first. Then this mixes everything you have seen.</p><div className="foot"><a className="go" href={`#/learn/${lessons[0].id}`}>Start lesson one</a></div></section>
  return <Session ids={ids} title="Mixed drill" after={() => <Finish title="Drill done" lines={['Mixing topics feels harder. That is why it works.']} />} />
}

function OnePage({ id }: { id: string }) {
  const r = reps.get(id)
  if (!r) return <Lost />
  return <><Bar at={0} of={1} label="Single exercise" left={r.lesson.title} /><RepView r={r} mode="review" onDone={(g) => { record(r.id, g, pay(r, g)); go('') }} /></>
}

const strength = (id: string) => { const i = get().items[id]; return !i || !i.n ? 0 : i.box }
const isDue = (id: string) => { const i = get().items[id]; return !!i && i.due <= today() }

function Home() {
  const st = useStore()
  const left = daysUntil(EXAM), days = streak(st.days), lv = level(st.xp), n = nextLesson(), d = due().length
  const course = chapters.filter((c) => c.exam).flatMap((c) => c.lessons), open = course.filter((l) => !st.done[l.id]).length
  const pace = Math.max(1, daysUntil(LEARN_BY)), perWeek = Math.ceil((open / pace) * 7)
  const solid = [...reps.keys()].filter((id) => strength(id) >= 3).length
  const did = st.days[today()] ?? 0
  return <main className="home">
    <section className="hero">
      <div>
        <p className="hero-kicker">{left > 0 ? <><b>{left}</b> days to the exam</> : left === 0 ? 'Exam today. You have done the reps.' : 'Exam done. Keep the wall bright.'}</p>
        <h1>{d ? 'Some cells are fading. Bring them back.' : did ? 'Nice work today. One more?' : 'Fill the wall, one cell at a time.'}</h1>
        <div className="foot">
          {d > 0 && <a className="go big" href="#/review">Review {Math.min(d, 12)} reps</a>}
          {n && <a className={d ? 'soft big' : 'go big'} href={`#/learn/${n.id}`}>{st.pos[n.id] ? 'Continue' : 'Learn'}: {n.title}</a>}
        </div>
      </div>
      <dl className="stats">
        <div><dt>Streak</dt><dd>{days}<small>{days === 1 ? 'day' : 'days'}</small></dd></div>
        <div><dt>Level</dt><dd>{lv.n}<small>{st.xp} XP</small></dd><meter min={lv.from} max={lv.to} value={st.xp} aria-label="Progress to next level" /></div>
        <div><dt>Locked in</dt><dd>{solid}<small>of {reps.size}</small></dd></div>
      </dl>
    </section>
    {open > 0 && left > 0 && <p className="pace">{open} course lessons left. At {perWeek} a week you finish by 14 January, with two weeks to only review.</p>}
    <section className="wall" aria-label="All lessons">
      {chapters.map((c, ci) => <div key={c.id} className={`chap t-${c.tone}`}>
        <header><h2>{ci + 1}. {c.title}</h2>{!c.exam && <span className="pill">beyond the course</span>}</header>
        <ul>{c.lessons.map((l) => {
          const all = [...exercises(l).map((e) => e.id), ...l.cards.map((k) => k.id)]
          return <li key={l.id}>
            <a href={`#/learn/${l.id}`} className={st.done[l.id] ? 'les done' : n?.id === l.id ? 'les next' : 'les'}>
              <span className="les-t">{l.title}</span><span className="les-b">{l.blurb}</span>
              <span className="cells" role="img" aria-label={`${all.filter((x) => strength(x) >= 3).length} of ${all.length} locked in`}>
                {all.map((x) => <i key={x} className={isDue(x) && st.items[x].n ? 'due' : ''} style={{ '--s': strength(x) / (MAX_BOX - 2) } as CSSProperties} />)}
              </span>
            </a></li>
        })}</ul>
      </div>)}
      <p className="legend"><i className="cells"><i style={{ '--s': 0 } as CSSProperties} /></i> new <i className="cells"><i style={{ '--s': 0.3 } as CSSProperties} /></i> seen <i className="cells"><i style={{ '--s': 1 } as CSSProperties} /></i> locked in <i className="cells"><i className="due" style={{ '--s': 0.6 } as CSSProperties} /></i> fading, due for review</p>
    </section>
  </main>
}

function Library() {
  const [lang, setLang] = useState(''), [q, setQ] = useState('')
  const list = [...reps.values()].filter((r) => r.kind === 'ex' && (!lang || r.ex.lang === lang) && (!q || (r.ex.q + (r.ex.t === 'code' ? r.ex.sol : r.ex.code) + r.lesson.title).toLowerCase().includes(q.toLowerCase())))
  return <main className="page"><h1>Every exercise</h1>
    <div className="lab-ctl"><label>Search <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="groupby" /></label>
      <label>Language <select value={lang} onChange={(e) => setLang(e.target.value)}><option value="">both</option><option value="py">Python</option><option value="r">R</option></select></label><span className="hint-line">{list.length} found</span></div>
    <ul className="list">{list.map((r) => r.kind === 'ex' && <li key={r.id}><a href={`#/do/${r.id}`}><span><Rich text={r.ex.q} /></span><small>{LANG[r.ex.lang]} · {r.lesson.title}{r.ex.t === 'code' && r.ex.boss ? ' · boss' : ''}</small></a></li>)}</ul></main>
}

function Projects() {
  const st = useStore()
  return <main className="page"><h1>Build it without AI</h1>
    <p className="lead">Do these on your own machine, in Positron or VS Code, with assistants switched off. Tick steps as they work. Look up docs freely: that is a skill, not cheating.</p>
    {projects.map((p) => { const got = st.projects[p.id] ?? []; return <article key={p.id} className="project">
      <h2>{p.title}</h2><p className="tag">{p.lang} · {p.hours}</p><p><Rich text={p.pitch} /></p><p><b>Data:</b> <Rich text={p.data} /></p>
      <ul className="checks">{p.steps.map((s, i) => <li key={s}><label><input type="checkbox" checked={got.includes(i)} onChange={(e) => { if (e.target.checked) chime('good'); set({ projects: { ...st.projects, [p.id]: e.target.checked ? [...got, i] : got.filter((x) => x !== i) } }) }} /> <span><Rich text={s} /></span></label></li>)}</ul>
      <p><b>Stretch:</b> <Rich text={p.stretch} /></p><p><b>Explain out loud:</b> <Rich text={p.talk} /></p></article> })}</main>
}

function Course() {
  const st = useStore()
  const ready = course.filter((m) => m.lessons.every((id) => st.done[id])).length
  return <main className="page"><h1>Course map</h1>
    <p className="lead">Every lecture, exercise and project of MADS4, and where you train it here. {ready} of {course.length} fully done.</p>
    <p>For the graded projects and exercises, the skills are trained on other data. The tasks themselves stay yours.</p>
    <ul className="list map">{course.map((m) => { const n = m.lessons.filter((id) => st.done[id]).length; return <li key={m.kind + m.title}>
      <div><b>{m.title}</b><small>{new Date(m.date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · {m.kind} · {n} of {m.lessons.length} done · <a href={COURSE + m.url} target="_blank" rel="noreferrer">course page</a></small></div>
      <div className="chips">{m.lessons.map((id) => <a key={id} className={`chip${st.done[id] ? ' ok' : ''}`} href={`#/learn/${id}`}>{st.done[id] ? '✓ ' : ''}{lessons.find((l) => l.id === id)?.title}</a>)}</div>
      {m.note && <p className="hint-line">{m.note}</p>}</li> })}</ul></main>
}

function Scratch() {
  const [lang, setLang] = useState<Lang>('py')
  const [src, setSrc] = useState({ py: 'import pandas as pd\n\ndf = pd.DataFrame({"a": [1, 2, 3]})\ndf', r: 'library(dplyr)\n\ntibble(a = 1:3) |> mutate(b = a * 2)' })
  const [res, setRes] = useState<RunResult | null>(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const exec = async () => { setBusy(true); setMsg(''); try { setRes(await run(lang, { code: src[lang] })) } catch (e) { setMsg((e as Error).message) } setBusy(false) }
  return <main className="page"><h1>Scratchpad</h1>
    <div className="chips">{(['py', 'r'] as Lang[]).map((l) => <button key={l} className="chip" aria-pressed={lang === l} onClick={() => { setLang(l); setRes(null) }}>{LANG[l]}</button>)}</div>
    <Editor lang={lang} value={src[lang]} onChange={(v) => setSrc({ ...src, [lang]: v })} onRun={exec} label="Scratch code" />
    <div className="foot"><button className="go" onClick={exec} disabled={busy}>{busy ? 'Running…' : 'Run'}</button><span className="hint-line">Ctrl + Enter also runs</span></div>
    {msg && <Note tone="bad">{msg}</Note>}{res && <Output res={res} />}{res?.error && <Note tone="bad"><span className="mono">{res.error.msg}</span></Note>}</main>
}

const PAPERS: [string, string, string][] = [
  ['Try before you are told', 'Python lessons open with a guess. Across 53 studies, trying a problem before the explanation beat explanation first, most of all when the explanation answers your attempt. R starts with the explanation, because you are new to it.', 'https://www.research-collection.ethz.ch/entities/publication/087241d3-ca0e-469e-a7f3-df9c122e2585'],
  ['Answers cost two or three real tries', 'In a 2026 experiment, people who let AI write their code did well until it was taken away: 77% then failed a maintenance task. Those who had to explain the code first failed 39% of the time. So a reveal here comes with questions, then you write it from memory. This is an early paper, not yet peer reviewed as far as we know.', 'https://arxiv.org/abs/2602.20206'],
  ['Shuffled lines before the answer', 'Ordering given lines is a smaller step than writing from nothing, and takes less time.', 'https://arxiv.org/abs/2311.18115'],
  ['It comes back when you are about to forget', 'Recalling something across days beats recalling it many times in one day. Gaps here run 1, 3, 7, 14 days and shrink before the exam.', 'https://doi.org/10.1007/s10648-020-09572-8'],
  ['Topics are mixed', 'Mixing topics makes you choose the tool, not only use it. It feels harder while you do it.', 'https://pubmed.ncbi.nlm.nih.gov/31556629/'],
  ['Progress, not competition', 'Game elements help motivation a little when they show your own progress. So there is no leaderboard, and one missed day never breaks a streak.', 'https://doi.org/10.1007/s10648-025-10108-1'],
]
function Method() {
  const st = useStore(), file = useRef<HTMLInputElement>(null), [msg, setMsg] = useState('')
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })); a.download = `reps-${today()}.json`; a.click() }
  return <main className="page"><h1>How this works</h1>
    {PAPERS.map(([t, b, u]) => <section key={t}><h2>{t}</h2><p>{b} <a href={u} target="_blank" rel="noreferrer">Read the source</a></p></section>)}
    <h2>Go deeper</h2><p>Explanations here are original. The full references are the <a href="https://r-training.uni.lu/mads4/">MADS4 course site</a>, <a href="https://r4ds.hadley.nz/">R for Data Science</a> and <a href="https://wesmckinney.com/book/">Python for Data Analysis</a>.</p>
    <h2>Your progress</h2><p>It lives only in this browser. Save a copy now and then, or to move to another device.</p>
    <div className="foot"><button className="go" onClick={save}>Save a copy</button><button className="soft" onClick={() => file.current?.click()}>Load a copy</button>
      <button className="soft" onClick={() => { if (confirm('Erase all progress in this browser? This cannot be undone.')) { localStorage.removeItem('reps'); location.reload() } }}>Erase progress</button>
      <input ref={file} type="file" accept=".json" hidden onChange={async (e) => { try { importState(await e.target.files![0].text()); setMsg('Progress loaded.') } catch { setMsg('That file is not a Reps copy.') } }} /></div>
    {msg && <Note tone="info">{msg}</Note>}</main>
}
const Lost = () => <section className="step"><h2>This page does not exist</h2><div className="foot"><a className="go" href="#/">Home</a></div></section>

export function App() {
  const st = useStore()
  const [page = '', id = ''] = useRoute()
  useEffect(() => { document.documentElement.dataset.theme = st.theme }, [st.theme])
  const focus = ['learn', 'review', 'drill', 'do'].includes(page)
  const lesson = lessons.find((l) => l.id === id)
  const body = page === '' ? <Home /> : page === 'learn' ? (lesson ? <LessonPage key={id} l={lesson} /> : <Lost />) : page === 'review' ? <ReviewPage key={id} /> : page === 'drill' ? <DrillPage /> : page === 'do' ? <OnePage key={id} id={id} />
    : page === 'exam' ? <ExamPage /> : page === 'library' ? <Library /> : page === 'course' ? <Course /> : page === 'projects' ? <Projects /> : page === 'scratch' ? <Scratch /> : page === 'method' ? <Method /> : <Lost />
  return <>
    {!focus && <nav className="top" aria-label="Main">
      <a className="logo" href="#/"><span aria-hidden="true"><i /><i /><i /><i /></span>Reps</a>
      <div className="links">{[['course', 'Course map'], ['drill', 'Mixed drill'], ['exam', 'Exam room'], ['projects', 'Projects'], ['library', 'Library'], ['scratch', 'Scratchpad'], ['method', 'How it works']].map(([p, t]) => <a key={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined}>{t}</a>)}</div>
      <div className="tools"><button className="mini wide" onClick={() => set({ sound: !st.sound })} aria-pressed={st.sound}>Sound {st.sound ? 'on' : 'off'}</button>
        <button className="mini wide" onClick={() => set({ theme: st.theme === 'auto' ? 'dark' : st.theme === 'dark' ? 'light' : 'auto' })}>Theme: {st.theme}</button></div>
    </nav>}
    {body}
  </>
}
