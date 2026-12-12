import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { byId, langAt, needs, scan, type Entry } from '../content/gloss'
import results from '../content/gloss/out.json'
import type { Lang } from '../engine/types'
import { CodeView } from './bits'
import { Try } from './try'

type Out = { text?: string; plot?: boolean; libs?: string }
interface Open { trigger: HTMLElement; box: () => HTMLElement | null; close: () => void }

/** The open pop-ups, from the first one to the one inside it, and so on. */
const chain: Open[] = []
const closeFrom = (depth: number) => { while (chain.length > depth) chain.pop()!.close() }
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => {
    const t = e.target as Node
    closeFrom(chain.findLastIndex((o) => o.box()?.contains(t) || o.trigger.contains(t)) + 1)
  }, true)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !chain.length) return
    e.stopPropagation(); e.preventDefault(); closeFrom(chain.length - 1)
  }, true)
  addEventListener('hashchange', () => closeFrom(0))
}

const Path = createContext<string[]>([])
const codeLike = (s: string) => s === 'a is b' || /[^A-Za-z ,-]/.test(s)

function Term({ entry, children }: { entry: Entry; children: string }) {
  const path = useContext(Path)
  const trigger = useRef<HTMLSpanElement>(null), box = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const [open, setOpen] = useState<false | 'hover' | 'pin'>(false)
  const me = useRef<Open | null>(null)
  const look = codeLike(children) ? 'term mono' : 'term'

  const show = (how: 'hover' | 'pin', focus = false) => {
    clearTimeout(timer.current)
    if (!me.current) {
      closeFrom(path.length)
      me.current = { trigger: trigger.current!, box: () => box.current, close: () => {
        if (box.current?.contains(document.activeElement)) trigger.current?.focus()
        me.current = null; setOpen(false)
      } }
      chain.push(me.current)
    }
    setOpen((now) => (now === 'pin' ? now : how))
    if (focus) setTimeout(() => box.current?.focus(), 30)
  }
  const hide = () => { const i = me.current ? chain.indexOf(me.current) : -1; if (i >= 0) closeFrom(i) }
  useEffect(() => () => { clearTimeout(timer.current); hide() }, [])

  // Already open further up: no link, or you would walk in circles.
  if (path.includes(entry.id)) return <span className={`${look} seen`} title="You are already reading about this">{children}</span>
  return (
    // The pop-up is a child in React, so moving the mouse into it does not count as leaving.
    <span onPointerEnter={(e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); if (!open) timer.current = window.setTimeout(() => show('hover'), 300) }}
      onPointerLeave={(e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer.current); if (open === 'hover') timer.current = window.setTimeout(hide, 350) }}>
      <span ref={trigger} className={look} role="button" tabIndex={0} aria-haspopup="dialog" aria-expanded={!!open}
        onClick={(e) => { e.stopPropagation(); if (open === 'pin') hide(); else show('pin') }}
        onKeyDown={(e) => { if (e.target === trigger.current && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show('pin', true) } }}>{children}</span>
      {open && createPortal(<Popup entry={entry} path={path} trigger={trigger} box={box} pinned={open === 'pin'} onClose={hide} onPin={() => setOpen('pin')} />, document.body)}
    </span>
  )
}

function Popup({ entry: e, path, trigger, box, pinned, onClose, onPin }: { entry: Entry; path: string[]; trigger: React.RefObject<HTMLSpanElement | null>; box: React.RefObject<HTMLDivElement | null>; pinned: boolean; onClose: () => void; onPin: () => void }) {
  const [at, setAt] = useState<CSSProperties>({ visibility: 'hidden' })
  const out = (results as Record<string, Out>)[e.id]
  useLayoutEffect(() => {
    const place = () => {
      const r = trigger.current?.getClientRects()[0], b = box.current
      if (!r || !b) return
      if (innerWidth <= 640) return setAt({}) // a sheet at the bottom, see styles.css
      const below = innerHeight - r.bottom - 20, above = r.top - 20, need = b.scrollHeight + 4
      const down = need <= below || below >= above
      setAt({ left: Math.max(12, Math.min(r.left - 16, document.documentElement.clientWidth - b.offsetWidth - 12)), maxHeight: Math.max(160, down ? below : above), ...(down ? { top: r.bottom + 8 } : { bottom: innerHeight - r.top + 8 }) })
    }
    place()
    // The code view fills itself after the first paint.
    const seen = new ResizeObserver(place); for (const c of box.current?.children ?? []) seen.observe(c)
    addEventListener('scroll', place, true); addEventListener('resize', place)
    return () => { seen.disconnect(); removeEventListener('scroll', place, true); removeEventListener('resize', place) }
  }, [])
  const text = (t: string) => <Gloss text={t} lang={e.lang} />
  return (
    <Path.Provider value={[...path, e.id]}>
      <div ref={box} className={`pop${pinned ? ' pinned' : ''}`} style={{ ...at, zIndex: 100 + path.length }} role="dialog" aria-label={e.title} tabIndex={-1} onClick={(x) => x.stopPropagation()} onPointerDown={onPin}>
        <div className="pop-head">
          <div>{path.length > 0 && <small>{path.map((id) => byId.get(id)!.title).join(' › ')} ›</small>}<b className={codeLike(e.title) ? 'mono' : ''}>{e.title}</b></div>
          <button className="pop-x" onClick={onClose} aria-label={path.length ? 'Back' : 'Close'}>{path.length ? '←' : '✕'}</button>
        </div>
        <p>{text(e.what)}</p>
        {e.code && (e.run ? <Try lang={e.lang} code={e.code} bare data={needs(e, out?.libs)} before={<>
          {out?.text && <pre className="pop-out" aria-label="Result">{out.text}</pre>}
          {out?.plot && <img className="pop-plot" src={`./gloss/${e.id}.png`} width={600} height={375} alt={`Plot made by the code: ${e.what}`} />}
        </>} /> : <CodeView lang={e.lang} code={e.code} />)}
        {e.how && <p><strong>How it works.</strong> {text(e.how)}</p>}
        {e.trap && <p className="pop-trap"><strong>Watch out.</strong> {text(e.trap)}</p>}
      </div>
    </Path.Provider>
  )
}

/** Plain text in which every known function or expression opens a pop-up. */
export function Gloss({ text, lang, lesson }: { text: string; lang?: Lang; lesson?: string }) {
  const hits = useMemo(() => scan(text, lang, lesson), [text, lang, lesson])
  const parts: ReactNode[] = []
  let p = 0
  for (const h of hits) { parts.push(text.slice(p, h.from), <Term key={h.from} entry={byId.get(h.id)!}>{text.slice(h.from, h.to)}</Term>); p = h.to }
  return <>{parts}{text.slice(p)}</>
}

/** Like Rich (`code` and **strong** marks), with pop-ups. */
export function GlossRich({ text, lang, lesson }: { text: string; lang?: Lang; lesson?: string }) {
  let before = ''
  return <>{text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) => {
    const now = langAt(before, before.length, lang); before += p
    const inner = (t: string) => <Gloss text={t} lang={now} lesson={lesson} />
    return p.startsWith('`') ? <code key={i}>{inner(p.slice(1, -1))}</code> : p.startsWith('**') ? <strong key={i}>{inner(p.slice(2, -2))}</strong> : <span key={i}>{inner(p)}</span>
  })}</>
}
