import { useState, type ReactNode } from 'react'
import type { Lang, RunResult } from '../engine/types'
import { CodeView, Editor, Note } from './bits'
import { run } from './run'

const named = (src: string, n: string) => new RegExp(`(^|[^\\w.])${n.replace(/\./g, '\\.')}([^\\w.]|\\.(?!\\w*=)|$)`).test(src)

/** What each statement showed, and which names it changed. A name that changed without being mentioned gets a flag. */
export function Rows({ res, src, empty }: { res: RunResult; src: string; empty?: string }) {
  const lines = src.split('\n')
  if (res.error) return <Note tone="bad"><strong>{res.error.line ? `Line ${res.error.line}: ` : ''}{res.error.type}.</strong> <span className="mono">{res.error.msg}</span></Note>
  const rows = (res.rows ?? []).filter((r) => r.out || r.err || r.vars.length || r.figs.length)
  if (!rows.length) return <Note tone="info">{empty ?? 'It ran, but there is nothing to show.'}</Note>
  return <ol className="rows" aria-label="What each line did">
    {rows.map((r, i) => {
      const code = lines.slice(r.from - 1, r.to).join('\n')
      const bare = code.replace(/#.*$/gm, '')
      return <li key={i}>
        <pre className="row-code">{r.to - r.from > 5 ? lines[r.from - 1] + '\n  …' : code}</pre>
        {r.out && <pre className="row-out">{r.out}</pre>}
        {r.err && <pre className="row-err">{r.err}</pre>}
        {r.figs.map((f, j) => <img key={j} src={`data:image/png;base64,${f}`} alt="Plot drawn by this line" />)}
        {r.vars.map((v) => <div key={v.n} className={v.old && !named(bare, v.n) ? 'row-var also' : 'row-var'}>
          <span className="row-tag">{!v.old ? 'new' : named(bare, v.n) ? 'now' : 'changed too!'}</span>
          <div><pre><b>{v.n}</b> {v.v.includes('\n') ? '\n' : '= '}{v.v}</pre>{v.note && <small>{v.note}</small>}</div>
        </div>)}
      </li>
    })}
  </ol>
}

/** A snippet you can change and run. `before` shows until the first run. `bare`: small, for pop-ups. */
export function Try({ lang, code, data, before, bare }: { lang: Lang; code: string; data?: string; before?: ReactNode; bare?: boolean }) {
  const [src, setSrc] = useState(code)
  const [busy, setBusy] = useState(false)
  const [got, setGot] = useState<{ res: RunResult; src: string } | null>(null)
  const [fail, setFail] = useState('')
  const go = async () => {
    if (busy) return
    setBusy(true); setFail('')
    try { setGot({ res: await run(lang, { setup: data, code: src, demo: true }), src }) } catch (e) { setFail(String((e as Error).message ?? e)) }
    setBusy(false)
  }
  return <div className="try">
    {data && !bare && <details className="given"><summary>Data used here</summary><CodeView lang={lang} code={data} /></details>}
    <Editor lang={lang} value={src} onChange={setSrc} onRun={go} label="Code to try" />
    <div className="try-bar">
      <button className="mini" onClick={go} disabled={busy}>{busy ? 'Running…' : got ? '▶ Run again' : '▶ Run'}</button>
      {(src !== code || got) && <button className="mini" onClick={() => { setSrc(code); setGot(null); setFail('') }}>Reset</button>}
      <span className="hint-line" role="status">{busy ? 'The first run loads the language. That can take a minute.' : got || bare ? '' : 'Change anything you like, then run.'}</span>
    </div>
    {fail && <Note tone="info">{fail}</Note>}
    {got ? <Rows res={got.res} src={got.src} /> : before}
  </div>
}
