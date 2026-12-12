import { useEffect, useMemo, useRef, useState } from 'react'
import { runs, type Ask, type Card, type Code, type Idea, type Predict } from '../content/types'
import type { RunResult } from '../engine/types'
import { get, set, type Grade } from '../store'
import { burst, chime, CodeView, Editor, Note, Rich, Stage } from './bits'
import { GgLab, RegexLab } from './labs'
import { GlossRich } from './term'
import { Rows, Try } from './try'
import { run } from './run'

export type Mode = 'lesson' | 'review' | 'exam'
export { run }
export const LANG = { py: 'Python', r: 'R' }

export function IdeaView({ s, lesson, onDone }: { s: Idea; lesson: string; onDone: () => void }) {
  const rich = (text: string) => <GlossRich text={text} lang={s.lang} lesson={lesson} />
  return (
    <section className="step">
      <h2>{s.title}</h2>
      <p className="lead">{rich(s.say)}</p>
      {s.scene && <Stage scene={s.scene} />}
      {s.lab === 'ggplot' && <GgLab />}
      {s.lab === 'regex' && <RegexLab />}
      {s.code && (runs(s) ? <Try lang={s.lang ?? 'py'} code={s.code} data={s.data} /> : <CodeView lang={s.lang ?? 'py'} code={s.code} />)}
      {Object.keys(get().done).length < 3 && <p className="hint-line">Dotted words open a pop-up: hover, or tap.</p>}
      <dl className="whys">
        {s.why && <div><dt>Why this</dt><dd>{rich(s.why)}</dd></div>}
        {s.alt && <div><dt>Other ways</dt><dd>{rich(s.alt)}</dd></div>}
        {s.hood && <div><dt>Under the hood</dt><dd>{rich(s.hood)}</dd></div>}
      </dl>
      <div className="foot"><button className="go" onClick={onDone}>Got it</button></div>
    </section>
  )
}

const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }

function Options({ opts, pick, answer, shown, onPick }: { opts: string[]; pick: number | null; answer: number; shown: boolean; onPick: (i: number) => void }) {
  const order = useMemo(() => shuffle(opts.map((_, i) => i)), [opts])
  return (
    <div className="opts" role="group" aria-label="Answers">
      {order.map((i) => (
        <button key={i} className={`opt${pick === i ? ' picked' : ''}${shown && i === answer ? ' right' : ''}${shown && pick === i && i !== answer ? ' wrong' : ''}`}
          aria-pressed={pick === i} disabled={shown} onClick={() => onPick(i)}>
          <Rich text={opts[i]} />{shown && i === answer && <b> ✓</b>}{shown && pick === i && i !== answer && <b> ✗</b>}
        </button>
      ))}
    </div>
  )
}

/** "Sure" or "guessing" is asked before the answer shows: being sure and wrong is the most useful mistake. */
export function PredictView({ s, cold, onDone }: { s: Predict; cold?: boolean; onDone: (g: Grade) => void }) {
  const [pick, setPick] = useState<number | null>(null)
  const [sure, setSure] = useState<boolean | null>(null)
  const shown = sure !== null, ok = pick === s.a
  const lock = (v: boolean) => { setSure(v); chime(pick === s.a ? 'good' : 'soft') }
  return (
    <section className="step">
      <p className="tag">{cold ? 'Guess first, learn after' : 'Predict'} · {LANG[s.lang]}</p>
      <h2><Rich text={s.q} /></h2>
      {s.code && (shown && runs(s) ? <Try lang={s.lang} code={s.code} data={s.data} /> : <CodeView lang={s.lang} code={s.code} />)}
      <Options opts={s.opts} pick={pick} answer={s.a} shown={shown} onPick={setPick} />
      {shown && <Note tone={ok ? 'good' : 'bad'}>
        <strong>{ok ? (sure ? 'Right.' : 'Right, and now you know why.') : sure ? 'Sure, but wrong. This one is worth remembering.' : 'Not this time.'}</strong> <GlossRich text={s.why} lang={s.lang} lesson={s.id.split('-')[0]} /></Note>}
      <div className="foot">
        {!shown ? <>
          <button className="go" disabled={pick === null} onClick={() => lock(true)}>I'm sure</button>
          <button className="soft" disabled={pick === null} onClick={() => lock(false)}>I'm guessing</button>
        </> : <button className="go" onClick={() => onDone(ok ? (sure ? 'clean' : 'helped') : 'fail')}>Continue</button>}
      </div>
    </section>
  )
}

export function CardView({ c, onDone }: { c: Card; onDone: (g: Grade) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <section className="step">
      <p className="tag">{c.oral ? 'Say it out loud' : 'Recall'}</p>
      <h2><Rich text={c.f} /></h2>
      {c.oral && !open && <p className="lead">Answer in two or three sentences, as if the examiner sits across from you. Then check.</p>}
      {open && <div className="answer"><Rich text={c.b} /></div>}
      <div className="foot">
        {!open ? <button className="go" onClick={() => setOpen(true)}>Show answer</button> : <>
          <button className="go" onClick={() => { chime('good'); onDone('clean') }}>I had it</button>
          <button className="soft" onClick={() => onDone('helped')}>Partly</button>
          <button className="soft" onClick={() => onDone('fail')}>No</button></>}
      </div>
    </section>
  )
}

const TIPS: [RegExp, string][] = [
  [/has no attribute '(\w+)'/, 'This object does not have that method. Check what type it is: a list is not a string, a Series is not a DataFrame.'],
  [/is not a key here/, 'That key or column does not exist. Check the spelling, or use .get() for a dict.'],
  [/truth value of a Series|ambiguous/, 'Use & and | between conditions, not and / or. Put each condition in brackets.'],
  [/unsupported operand.*&|rand_|Cannot perform 'rand_'/, 'Put brackets around each condition: (a > 1) & (b == 2).'],
  [/could not find function/, 'R does not know this function. Is the package loaded, and is the spelling right?'],
  [/object '(.+)' not found/, 'R does not know this name. Column names only work inside a verb, after the data is piped in.'],
  [/unexpected/, 'Look just before the spot R points to. Often a comma, a bracket or a pipe is missing.'],
  [/indent/i, 'The spaces at the start of a line do not match up.'],
  [/name '(.+)' is not defined/, 'Python has not seen this name yet. Typo, or a missing import?'],
]
const tip = (m: string) => TIPS.find(([re]) => re.test(m))?.[1]
const bare = (s: string) => s.replace(/#.*$/gm, '').replace(/\s+/g, '')
const stripComments = (s: string) => s.replace(/#.*$/gm, '')

export function Output({ res }: { res: RunResult }) {
  if (!res.out && !res.figs.length) return null
  return <div className="out" aria-label="Output">{res.out && <pre>{res.out}</pre>}{res.figs.map((f, i) => <img key={i} src={`data:image/png;base64,${f}`} alt="Plot drawn by your code" />)}</div>
}

function Followups({ asks, onDone }: { asks: Ask[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [q, opts, a, why] = asks[i]
  const next = () => { if (i + 1 < asks.length) { setI(i + 1); setPick(null) } else onDone() }
  return (
    <div className="follow">
      <p className="tag">Follow-up {i + 1} of {asks.length}</p>
      <h3><Rich text={q} /></h3>
      <Options key={i} opts={opts} pick={pick} answer={a} shown={pick !== null} onPick={(n) => { setPick(n); chime(n === a ? 'good' : 'soft') }} />
      {pick !== null && <><Note tone={pick === a ? 'good' : 'bad'}><Rich text={why} /></Note>
        <button className="go" onClick={next}>{i + 1 < asks.length ? 'Next question' : 'Continue'}</button></>}
    </div>
  )
}

/** Stuck? Put the right lines in order first. It is a smaller step than reading the answer. */
function Puzzle({ sol }: { sol: string }) {
  const lines = useMemo(() => sol.split('\n').filter((l) => l.trim()), [sol])
  const start = useMemo(() => { let s = shuffle(lines); for (let i = 0; i < 5 && s.join() === lines.join(); i++) s = shuffle(lines); return s }, [lines])
  const [left, setLeft] = useState(start)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const tap = (l: string, i: number) => {
    if (l !== lines[done.length]) { setBad(l); return chime('soft') }
    setBad(null); setDone([...done, l]); setLeft(left.filter((_, j) => j !== i))
  }
  return (
    <div className="puzzle">
      <p><strong>Put the lines in order.</strong> Tap the line that comes next. Spacing is already right.</p>
      {done.length > 0 && <pre className="mono">{done.join('\n')}</pre>}
      <div className="lines">{left.map((l, i) => <button key={l + i} className={`line mono${bad === l ? ' shake' : ''}`} onClick={() => tap(l, i)}>{l}</button>)}</div>
      {bad && <p className="hint-line">Something else has to come before that one.</p>}
      {!left.length && <Note tone="info">That is the shape of it. Now type it into the editor yourself.</Note>}
    </div>
  )
}

export function CodeStep({ s, mode, onDone }: { s: Code; mode: Mode; onDone: (g: Grade) => void }) {
  const need = s.boss ? 3 : 2
  const [src, setSrc] = useState(() => (mode === 'lesson' && get().drafts[s.id]) || s.start || '')
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState<RunResult | null>(null)
  const [msg, setMsg] = useState('')
  const [hints, setHints] = useState(0)
  const [puzzle, setPuzzle] = useState(false)
  const [phase, setPhase] = useState<'work' | 'passed' | 'reveal' | 'memory'>('work')
  const [asked, setAsked] = useState(false)
  const [ours, setOurs] = useState(false)
  const tries = useRef(new Set([bare(s.start ?? ''), '']))
  const [count, setCount] = useState(0)
  const feedback = useRef<HTMLDivElement>(null)
  const lines = s.sol.split('\n').filter((l) => l.trim()).length

  const edit = (v: string) => { setSrc(v); if (mode === 'lesson' && phase === 'work') set({ drafts: { ...get().drafts, [s.id]: v } }) }
  // What a function gives back only shows when it is called.
  const demo = [s.sol, ...(s.tests ?? []).filter((t) => /^\w+\([^()]*\)$/.test(t)).slice(0, 3)].join('\n')
  const [seen, setSeen] = useState<{ res: RunResult; src: string } | null>(null)

  /** Only runs: shows what each line does. No check, not a try. */
  async function look() {
    if (busy) return
    setBusy(true); setMsg(''); setRes(null); setSeen(null)
    try { setSeen({ res: await run(s.lang, { setup: s.setup, code: src, demo: true }), src }) } catch (e) { setMsg(String((e as Error).message ?? e)) }
    setBusy(false)
  }

  async function check() {
    if (busy) return
    setBusy(true); setMsg(''); setRes(null); setSeen(null)
    const plain = stripComments(src)
    const miss = s.must?.find((m) => !plain.includes(m)), bad = s.ban?.find((b) => plain.includes(b))
    try {
      const r = await run(s.lang, { setup: s.setup, code: src, sol: s.sol, tests: s.tests })
      setRes(r)
      const pass = !r.error && r.results.length > 0 && r.results.every((t) => t.ok) && !miss && !bad
      if (!r.error && r.results.every((t) => t.ok)) {
        if (miss) setMsg(`The result is right. Now get there with \`${miss}\`.`)
        if (bad) setMsg(`The result is right. Now do it without \`${bad}\`.`)
      }
      if (pass) {
        if (phase === 'memory') { chime('big'); burst(); setPhase('passed') } else { chime(s.boss ? 'big' : 'good'); if (s.boss) burst(); setPhase('passed') }
      } else {
        // A try only counts when the code really changed.
        const key = bare(src)
        if (!tries.current.has(key)) { tries.current.add(key); setCount(tries.current.size - new Set([bare(s.start ?? ''), '']).size) }
        chime('soft')
      }
    } catch (e) { setMsg(String((e as Error).message ?? e)) }
    setBusy(false)
  }
  useEffect(() => { if (res || msg || seen) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [res, msg, seen])

  const [recalled, setRecalled] = useState(false)
  const open = () => { setPhase('reveal'); setRes(null); setSeen(null); setMsg(''); setRecalled(true) }
  const grade: Grade = recalled ? 'fail' : hints || puzzle ? 'helped' : 'clean'
  const failed = res?.results.find((t) => !t.ok)

  if (phase === 'reveal') return (
    <section className="step">
      <p className="tag">The answer, step by step</p>
      <h2 className="task"><Rich text={s.q} /></h2>
      <Try lang={s.lang} code={demo} data={s.setup} />
      <ol className="walk">{s.walk.map((w) => <li key={w}><GlossRich text={w} lang={s.lang} lesson={s.id.split('-')[0]} /></li>)}</ol>
      <Note tone="info"><strong>The idea to keep:</strong> <GlossRich text={s.why} lang={s.lang} lesson={s.id.split('-')[0]} /></Note>
      {!asked ? <Followups asks={s.ask} onDone={() => setAsked(true)} /> : <>
        <label className="field">In your own words: why does this work? Say it out loud, or jot it down.
          <textarea rows={2} value={get().notes[s.id] ?? ''} onChange={(e) => set({ notes: { ...get().notes, [s.id]: e.target.value } })} /></label>
        <div className="foot"><button className="go" onClick={() => { setPhase('memory'); setSrc(s.start ?? '') }}>Hide it. I'll write it from memory</button></div></>}
    </section>
  )

  return (
    <section className="step">
      <p className="tag">{s.boss ? 'Boss round' : phase === 'memory' ? 'From memory' : 'Write it'} · {LANG[s.lang]}</p>
      <h2 className="task"><Rich text={s.q} /></h2>
      {s.setup && <details open className="given"><summary>Already loaded for you</summary><CodeView lang={s.lang} code={s.setup} /></details>}
      <Editor lang={s.lang} value={src} onChange={edit} onRun={check} label={`Your ${LANG[s.lang]} code`} />
      <div ref={feedback}>
        {busy && <p className="hint-line" role="status">Running. The first run loads {LANG[s.lang]}, which can take up to a minute.</p>}
        {msg && <Note tone="info"><Rich text={msg} /></Note>}
        {res && <Output res={res} />}
        {seen && <Rows res={seen.res} src={seen.src} empty="It ran, but nothing to see yet. Add a line that calls your function." />}
        {res?.error && <Note tone="bad"><strong>{res.error.line ? `Line ${res.error.line}: ` : ''}{res.error.type}.</strong> <span className="mono">{res.error.msg}</span>{tip(res.error.msg) && <p>{tip(res.error.msg)}</p>}</Note>}
        {failed && <Note tone="bad"><strong>Not there yet.</strong> We checked <code>{failed.t}</code>
          <div className="diff"><div><b>You got</b><pre>{failed.got}</pre></div><div><b>Expected</b><pre>{failed.want}</pre></div></div></Note>}
      </div>
      {phase === 'passed' ? <>
        <Note tone="good"><strong>{recalled ? 'Written from memory. It comes back tomorrow to make it stick.' : 'That works.'}</strong> <GlossRich text={s.why} lang={s.lang} lesson={s.id.split('-')[0]} /></Note>
        <button className="link" onClick={() => setOurs(!ours)} aria-expanded={ours}>{ours ? 'Hide our version' : 'Compare with our version'}</button>
        {ours && <Try lang={s.lang} code={demo} data={s.setup} />}
        <div className="foot"><button className="go" onClick={() => onDone(grade)}>Continue</button></div>
      </> : <>
        {mode !== 'exam' && phase === 'work' && <>
          {s.hints.slice(0, hints).map((h, i) => <Note key={h} tone="info"><strong>Hint {i + 1}.</strong> <Rich text={h} /></Note>)}
          {puzzle && <Puzzle sol={s.sol} />}
        </>}
        <div className="foot">
          <button className="go" onClick={check} disabled={busy}>{busy ? 'Running…' : 'Run and check'}</button>
          <button className="soft" onClick={look} disabled={busy}>Just run it</button>
          {phase === 'memory' && <button className="soft" onClick={open}>Show it again</button>}
          {mode === 'exam' && <button className="soft" onClick={() => onDone('fail')}>Skip</button>}
          {mode !== 'exam' && phase === 'work' && <>
            {hints < s.hints.length && <button className="soft" onClick={() => setHints(hints + 1)}>Hint</button>}
            {count >= 1 && lines > 2 && !puzzle && <button className="soft" onClick={() => setPuzzle(true)}>Shuffled lines</button>}
            {count >= need ? <button className="soft" onClick={open}>Reveal answer</button>
              : <span className="hint-line">Answer unlocks after {need - count} more real {need - count === 1 ? 'try' : 'tries'}</span>}
          </>}
        </div>
      </>}
    </section>
  )
}
