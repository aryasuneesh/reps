import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { EditorView, minimalSetup } from 'codemirror'
import { EditorState } from '@codemirror/state'
import { keymap, lineNumbers } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { bracketMatching, HighlightStyle, indentUnit, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { python } from '@codemirror/lang-python'
import { r } from '@codemirror/legacy-modes/mode/r'
import { tags as t } from '@lezer/highlight'
import type { Lang } from '../engine/types'
import type { Scene } from '../content/types'
import { get } from '../store'

const colours = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.operatorKeyword], color: 'var(--syn-key)' },
  { tag: [t.string], color: 'var(--syn-str)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--syn-num)' },
  { tag: [t.comment], color: 'var(--mute)', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'var(--syn-fn)' },
])
const common = (lang: Lang) => [
  lang === 'py' ? python().language : StreamLanguage.define(r),
  syntaxHighlighting(colours), EditorView.lineWrapping,
]

/** No autocomplete on purpose: you are here to remember the names yourself. */
export function Editor({ lang, value, onChange, onRun, label }: { lang: Lang; value: string; onChange: (s: string) => void; onRun: () => void; label: string }) {
  const el = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const cb = useRef({ onChange, onRun }); cb.current = { onChange, onRun }
  useEffect(() => {
    const v = new EditorView({
      parent: el.current!, doc: value,
      extensions: [
        keymap.of([{ key: 'Mod-Enter', run: () => (cb.current.onRun(), true) }]),
        minimalSetup, lineNumbers(), bracketMatching(), keymap.of([indentWithTab]), indentUnit.of(lang === 'py' ? '    ' : '  '),
        EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
        EditorView.updateListener.of((u) => u.docChanged && cb.current.onChange(u.state.doc.toString())), ...common(lang),
      ],
    })
    view.current = v
    return () => v.destroy()
  }, [lang, label])
  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
  }, [value])
  return <div className="editor" ref={el} />
}

export function CodeView({ lang, code }: { lang: Lang; code: string }) {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const v = new EditorView({
      parent: el.current!, doc: code,
      extensions: [EditorState.readOnly.of(true), EditorView.editable.of(false), EditorView.contentAttributes.of({ 'aria-label': 'Code example', tabindex: '-1' }), ...common(lang)],
    })
    return () => v.destroy()
  }, [lang, code])
  return <div className="codeview" ref={el} />
}

/** Text with `code` and **strong** marks. */
export function Rich({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((p, i) =>
    p.startsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p)}</>
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Plays a scene. Cells keep their identity between steps, so CSS moves them. */
export function Stage({ scene }: { scene: Scene }) {
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  const last = scene.steps.length - 1
  useEffect(() => {
    if (!play) return
    if (i >= last) return setPlay(false)
    const id = setTimeout(() => setI(i + 1), 1900)
    return () => clearTimeout(id)
  }, [play, i, last])
  // All keys stay mounted, so cells can fade out instead of vanishing.
  const keys = [...new Set(scene.steps.flatMap((s) => s.cells.map((c) => c.k)))]
  const now = new Map(scene.steps[i].cells.map((c) => [c.k, c]))
  const seen = useRef(new Map<string, { r: number; c: number; t: string; tone?: string; w?: number }>())
  for (const c of scene.steps[i].cells) seen.current.set(c.k, c)
  const go = (n: number) => { setPlay(false); setI(Math.max(0, Math.min(last, n))) }
  return (
    <figure className="stage">
      <div className="stage-grid" style={{ '--cols': scene.cols, '--rows': scene.rows } as CSSProperties} aria-hidden="true">
        {keys.map((k) => {
          const c = now.get(k) ?? seen.current.get(k)
          if (!c) return null
          return <span key={k} className={`cell t-${c.tone ?? 'plain'}${now.has(k) ? '' : ' off'}`} style={{ '--r': c.r, '--c': c.c, '--w': c.w ?? 1 } as CSSProperties}>{c.t}</span>
        })}
      </div>
      <figcaption aria-live="polite">{scene.steps[i].say}</figcaption>
      <div className="stage-bar">
        <button className="mini" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step">←</button>
        <button className="mini wide" onClick={() => { if (i === last) setI(0); setPlay(!play || i === last) }}>{play ? 'Pause' : i === last ? 'Replay' : 'Play'}</button>
        <button className="mini" onClick={() => go(i + 1)} disabled={i === last} aria-label="Next step">→</button>
        <input type="range" min={0} max={last} value={i} onChange={(e) => go(+e.target.value)} aria-label="Step" />
      </div>
    </figure>
  )
}

let ctx: AudioContext | null = null
export function chime(kind: 'good' | 'big' | 'soft') {
  if (!get().sound) return
  try {
    ctx ??= new AudioContext()
    const notes = { good: [523, 784], big: [523, 659, 784, 1047], soft: [262] }[kind]
    notes.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain(), at = ctx!.currentTime + i * 0.09
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(0.07, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.25)
      o.connect(g).connect(ctx!.destination); o.start(at); o.stop(at + 0.26)
    })
  } catch { /* sound is optional */ }
}

export function burst() {
  if (still()) return
  const box = document.createElement('div')
  box.className = 'burst'; box.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('i')
    s.style.cssText = `--x:${Math.random() * 100 - 50}vw;--y:${-20 - Math.random() * 50}vh;--turn:${Math.random() * 720 - 360}deg;background:var(--${'abcd'[i % 4]})`
    box.append(s)
  }
  document.body.append(box)
  setTimeout(() => box.remove(), 1300)
}

export const Note = ({ tone, children }: { tone: 'good' | 'bad' | 'info'; children: ReactNode }) => <div className={`note n-${tone}`} role="status">{children}</div>
