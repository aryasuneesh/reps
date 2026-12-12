import { useState } from 'react'
import { CodeView } from './bits'

// Made-up birds: three kinds, two islands.
const BIRDS = Array.from({ length: 36 }, (_, i) => {
  const k = i % 3, j = Math.floor(i / 3)
  const wob = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1)
  return { kind: ['Ada', 'Bo', 'Cy'][k], isle: j % 2 ? 'North' : 'South', x: 36 + k * 6 + j * 0.5 + wob(1), y: [4.4, 3.1, 5][k] - 0.4 + j * 0.07 + wob(2) * 0.25 }
})
const COL: Record<string, string> = { Ada: 'var(--c)', Bo: 'var(--b)', Cy: 'var(--d)' }
const fit = (d: typeof BIRDS) => {
  const mx = d.reduce((s, p) => s + p.x, 0) / d.length, my = d.reduce((s, p) => s + p.y, 0) / d.length
  const b = d.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / d.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  return { a: my - b * mx, b, lo: Math.min(...d.map((p) => p.x)), hi: Math.max(...d.map((p) => p.x)) }
}

export function GgLab() {
  const [colour, setColour] = useState<'none' | 'point' | 'all'>('none')
  const [smooth, setSmooth] = useState(true)
  const [facet, setFacet] = useState(false)
  const panels = facet ? ['North', 'South'] : ['']
  const W = facet ? 150 : 310
  const px = (x: number) => 10 + ((x - 34) / 20) * (W - 20), py = (y: number) => 170 - ((y - 2) / 5) * 160
  const src = `ggplot(birds, aes(x = bill, y = mass${colour === 'all' ? ', colour = kind' : ''})) +\n  geom_point(${colour === 'point' ? 'aes(colour = kind)' : ''})`
    + (smooth ? ' +\n  geom_smooth(method = "lm", se = FALSE)' : '') + (facet ? ' +\n  facet_wrap(vars(isle))' : '')
  return (
    <div className="lab">
      <div className="lab-ctl">
        <label>Colour by kind
          <select value={colour} onChange={(e) => setColour(e.target.value as 'none')}>
            <option value="none">no</option><option value="point">in geom_point()</option><option value="all">in ggplot()</option>
          </select></label>
        <label><input type="checkbox" checked={smooth} onChange={(e) => setSmooth(e.target.checked)} /> trend line</label>
        <label><input type="checkbox" checked={facet} onChange={(e) => setFacet(e.target.checked)} /> facet by isle</label>
      </div>
      <div className="lab-plots">
        {panels.map((p) => {
          const d = BIRDS.filter((b) => !p || b.isle === p)
          const groups = colour === 'all' ? ['Ada', 'Bo', 'Cy'].map((k) => [k, d.filter((b) => b.kind === k)] as const) : [['', d] as const]
          return (
            <svg key={p} viewBox={`0 0 ${W} 190`} role="img" aria-label={`Scatter plot of bill length and mass ${p}`}>
              <rect x="0" y="0" width={W} height="178" rx="6" className="lab-bg" />
              {d.map((b, i) => <circle key={i} cx={px(b.x)} cy={py(b.y)} r="4" style={{ fill: colour === 'none' ? 'var(--ink)' : COL[b.kind] }} opacity=".8" />)}
              {smooth && groups.map(([k, g]) => { const f = fit(g); return <line key={k} x1={px(f.lo)} x2={px(f.hi)} y1={py(f.a + f.b * f.lo)} y2={py(f.a + f.b * f.hi)} strokeWidth="3" style={{ stroke: k ? COL[k] : 'var(--b)' }} /> })}
              {p && <text x={W / 2} y="16" textAnchor="middle">{p}</text>}
            </svg>
          )
        })}
      </div>
      <CodeView lang="r" code={src} />
      <p className="hint-line">{smooth && colour === 'all' ? 'Three lines, all going up. The colour in ggplot() splits every layer into groups.'
        : smooth ? 'One line for everybody. Switch colour to "in ggplot()" and watch the trend split up.' : 'Add the trend line to see what grouping does.'}</p>
    </div>
  )
}

const TRY = [['\\d+', 'digits, one or more'], ['\\b[A-Z]\\w+', 'words with a capital'], ['A.*T', 'greedy: as much as possible'], ['A.*?T', 'lazy: as little as possible'], ['F(?![a-z])', 'F, but not Fe']]
export function RegexLab() {
  const [pat, setPat] = useState('\\d+')
  const [txt, setTxt] = useState('Tram 12 left Gare at 8:45.\nGATTACAT and FeF2')
  let parts: [string, boolean][] = [], err = '', n = 0
  try {
    const re = new RegExp(pat, 'g'); let at = 0
    for (const m of txt.matchAll(re)) { if (!m[0]) continue; parts.push([txt.slice(at, m.index), false], [m[0], true]); at = m.index + m[0].length; n++ }
    parts.push([txt.slice(at), false])
  } catch { err = 'Not a valid pattern yet.'; parts = [[txt, false]] }
  return (
    <div className="lab">
      <label className="field">Pattern <input className="mono" value={pat} onChange={(e) => setPat(e.target.value)} spellCheck={false} /></label>
      <label className="field">Text <textarea className="mono" rows={2} value={txt} onChange={(e) => setTxt(e.target.value)} spellCheck={false} /></label>
      <p className="matches mono" aria-live="polite">{parts.map(([s, hit], i) => hit ? <mark key={i}>{s}</mark> : s)}</p>
      <p className="hint-line">{err || `${n} match${n === 1 ? '' : 'es'}`}</p>
      <div className="chips">{TRY.map(([p, d]) => <button key={p} className="chip" onClick={() => setPat(p)}><code>{p}</code> {d}</button>)}</div>
    </div>
  )
}
