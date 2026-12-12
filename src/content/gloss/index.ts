import type { Lang } from '../../engine/types'
import algo from './algo'
import pyCore from './py-core'
import pyData from './py-data'
import rCore from './r-core'
import rData from './r-data'
import rLang from './r-lang'
import rPlot from './r-plot'

export interface Entry { id: string; lang: Lang; title: string; keys: { k: string; at: number; len: number; only?: string[] }[]; what: string; code: string; run: boolean; how: string; trap: string }

const slug = (s: string) => [...s].map((c) => (/[a-z0-9]/i.test(c) ? c : c === ' ' ? '-' : c.codePointAt(0)!.toString(36))).join('').slice(0, 40)

function parse(lang: Lang, src: string): Entry[] {
  return src.trim().split(/\n(?=# )/).map((block) => {
    const [head, ...lines] = block.split('\n')
    const pick = (mark: string) => lines.filter((l) => l.startsWith(mark)).map((l) => l.slice(2))
    // "Title => key ; some {{linked part}} of a phrase ; key ~lesson"
    const cut = head.indexOf(' => ')
    const keys = head.slice(cut < 0 ? 2 : cut + 4).split(' ; ').map((raw) => {
      const m = raw.match(/^(.*\S) ~([\w,]+)$/)
      const t = m ? m[1] : raw.trim(), k = t.replace('{{', '').replace('}}', ''), at = t.indexOf('{{')
      return { k, at: Math.max(at, 0), len: at < 0 ? k.length : t.indexOf('}}') - at - 2, only: m?.[2].split(',') }
    })
    const title = cut < 0 ? keys[0].k.slice(keys[0].at, keys[0].at + keys[0].len) : head.slice(2, cut)
    const run = pick('> '), shown = lines.filter((l) => l[0] === '$').map((l) => l.slice(2))
    return {
      id: `${lang}-${slug(title)}`, lang, title, keys, what: lines.filter((l) => l && !/^[>$=!]( |$)/.test(l)).join(' '),
      code: [...run, ...shown].join('\n'), run: run.length > 0, how: pick('= ').join(' '), trap: pick('! ').join(' '),
    }
  })
}

export const entries: Entry[] = [...parse('py', pyCore), ...parse('py', pyData), ...parse('py', algo), ...parse('r', rCore), ...parse('r', rLang), ...parse('r', rData), ...parse('r', rPlot)]
/** The imports a pop-up example needs. `libs` comes from out.json. */
export const needs = (e: Entry, libs = '') => (e.lang === 'r' ? libs.split(' ').filter(Boolean).map((p) => `library(${p})`)
  : Object.entries({ np: 'numpy', pd: 'pandas' }).filter(([k]) => new RegExp(`\\b${k}\\.`).test(e.code)).map(([k, p]) => `import ${p} as ${k}`)).join('\n')
export const byId = new Map(entries.map((e) => [e.id, e]))

/** Explanations switch language halfway ("R: ..."). The last name before a spot decides. */
export function langAt(text: string, at: number, start?: Lang): Lang | undefined {
  let now = start
  for (const m of text.slice(0, at).matchAll(/\b(Base R|R|dplyr|tidyr|tidyverse|ggplot2|magrittr|stringr)\b(?!²)|\b(Python|CPython|pandas|NumPy)\b/g)) now = m[1] ? 'r' : 'py'
  return now
}

/** End of the call that opens at `i`, or -1. */
function closing(text: string, i: number) {
  for (let depth = 0, j = i; j < text.length; j++) {
    if (text[j] === '(') depth++
    else if (text[j] === ')' && !--depth) return j + 1
  }
  return -1
}

export interface Hit { from: number; to: number; id: string }
const word = /\w/

export function scan(text: string, lang?: Lang, lesson?: string): Hit[] {
  const found: (Hit & { size: number; home: boolean })[] = []
  for (const e of entries) for (const { k, at: skip, len, only } of e.keys) {
    if (only && !(lesson && only.includes(lesson))) continue
    const call = k.length > 2 && k.endsWith('()')
    const core = call ? k.slice(0, -2) : k
    const symbol = !/[\w"]/.test(core)
    for (let at = text.indexOf(core); at >= 0; at = text.indexOf(core, at + 1)) {
      const end = at + core.length, before = text[at - 1] ?? ' ', after = text[end] ?? ' '
      if (word.test(core[0]) && word.test(before)) continue
      if (word.test(core.at(-1)!) && word.test(after)) continue
      if (symbol && (/[%*/+\-<>=|&^@!?:#\\]/.test(before) || /[%*/+\-<>=|&^@!?:#\\]/.test(after))) continue
      if (call && after !== '(') continue
      found.push({ from: at + skip, to: call ? end : at + skip + len, id: e.id, size: core.length, home: langAt(text, at, lang) === e.lang })
    }
  }
  found.sort((a, b) => Number(b.home) - Number(a.home) || b.size - a.size || a.from - b.from)
  const kept: Hit[] = []
  const free = (from: number, to: number, me?: Hit) => kept.every((x) => x === me || x.to <= from || x.from >= to)
  for (const { from, to, id } of found) if (free(from, to)) kept.push({ from, to, id })
  // Make the link cover the whole call, unless something inside it has its own pop-up.
  for (const h of kept) {
    if (word.test(text[h.to - 1]) && text[h.to] === '(') { const end = closing(text, h.to); if (end > 0 && free(h.to, end, h)) h.to = end }
    const owner = text.slice(0, h.from).match(/(?:\w+::|(?:"[^"]*"|\w+)?\.)$/)?.[0].length ?? 0
    if (owner && free(h.from - owner, h.from, h)) h.from -= owner
  }
  return kept.sort((a, b) => a.from - b.from)
}
