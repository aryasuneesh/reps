import type { Cell, Scene, Tone } from './types'

// Every picture in the book is the same thing: labelled cells on a grid that move between steps.
// A cell keeps its key from step to step, so the browser animates it to its new place.
type V = string | number
const cell = (k: string, t: V, r: number, c: number, tone: Tone = 'plain', w = 1): Cell => ({ k, t: String(t), r, c, tone, w })
const note = (k: string, t: string, r: number, c: number, w = 1) => cell(k, t, r, c, 'note', w)
const row = (p: string, xs: V[], r: number, c = 0, tone: Tone | ((i: number) => Tone) = 'plain') =>
  xs.map((x, i) => cell(p + i, x, r, c + i, typeof tone === 'function' ? tone(i) : tone))
const table = (p: string, head: string[], body: V[][], tone: (i: number) => Tone = () => 'plain') => [
  ...row(p + 'h', head, 0, 0, 'head'),
  ...body.flatMap((x, i) => row(`${p}${i}_`, x, i + 1, 0, tone(i))),
]
const scene = (rows: number, cols: number, steps: [string, Cell[]][]): Scene => ({ rows, cols, steps: steps.map(([say, cells]) => ({ say, cells })) })

const aNames = [note('a', 'a →', 0, 0), note('b', 'b →', 1, 0)]
export const alias = scene(4, 6, [
  ['a = [1, 2, 3] builds one list. The name a points at it.', [aNames[0], ...row('x', [1, 2, 3], 0, 1, 'a')]],
  ['b = a adds a second name. Still one list.', [...aNames, ...row('x', [1, 2, 3], 0, 1, 'a')]],
  ['b.append(4) changes that one list. So a sees the 4 too.', [...aNames, ...row('x', [1, 2, 3], 0, 1, 'a'), cell('x3', 4, 0, 4, 'c')]],
  ['c = a.copy() builds a second list. Now changes stay apart.', [...aNames, ...row('x', [1, 2, 3, 4], 0, 1, 'a'), note('c', 'c →', 3, 0), ...row('y', [1, 2, 3, 4], 3, 1, 'b')]],
])

const words = ['tea', 'bun', 'tea', 'jam', 'tea']
export const counting = scene(3, 6, words.map((w, i) => {
  const n: Record<string, number> = {}
  words.slice(0, i + 1).forEach((x) => (n[x] = (n[x] ?? 0) + 1))
  return [n[w] === 1 ? `Read "${w}". New key: start from 0, add 1.` : `Read "${w}". Key exists: ${n[w] - 1} becomes ${n[w]}.`,
    [...row('w', words, 0, 0, (j) => (j === i ? 'c' : j < i ? 'ghost' : 'plain')),
      ...Object.entries(n).flatMap(([k, v], j) => [cell('k' + k, k, 2, j * 2, 'a'), cell('v' + k, v, 2, j * 2 + 1, k === w ? 'c' : 'plain')])]]
}))

const L = ['r', 'e', 'p', 's', '!']
const pos = row('i', [0, 1, 2, 3, 4], 0, 0, 'note')
export const slicing = scene(3, 5, [
  ['Positions start at 0. Negative ones count from the end.', [...pos, ...row('l', L, 1), ...row('n', [-5, -4, -3, -2, -1], 2, 0, 'note')]],
  ['s[1:4] starts at 1 and stops before 4.', [...pos, ...row('l', L, 1, 0, (i) => (i > 0 && i < 4 ? 'a' : 'ghost'))]],
  ['s[::2] takes every second item.', [...pos, ...row('l', L, 1, 0, (i) => (i % 2 ? 'ghost' : 'a'))]],
  ['s[::-1] steps backwards. That is the reverse.', L.map((x, i) => cell('l' + i, x, 1, 4 - i, 'c'))],
])

export const comprehension = scene(3, 6, [
  ['[n * n for n in nums if n % 2 == 0]. Start with nums.', row('n', [1, 2, 3, 4, 5, 6], 0)],
  ['if: only even numbers get through.', row('n', [1, 2, 3, 4, 5, 6], 0, 0, (i) => (i % 2 ? 'a' : 'ghost'))],
  ['for: survivors line up in the same order.', [1, 3, 5].map((i, j) => cell('n' + i, i + 1, 2, j, 'a'))],
  ['n * n: each one is changed on the way out.', [1, 3, 5].map((i, j) => cell('n' + i, (i + 1) ** 2, 2, j, 'c'))],
])

const fruit = ['plum', 'fig', 'banana', 'kiwis']
export const sortKey = scene(2, 4, [
  ['sorted(words, key=len). Four words.', row('w', fruit, 0)],
  ['key runs once per item and gives a score.', [...row('w', fruit, 0), ...row('s', [4, 3, 6, 5], 1, 0, 'a')]],
  ['Items move by score. The words themselves never change.', [1, 0, 3, 2].flatMap((i, c) => [cell('w' + i, fruit[i], 0, c, 'c'), cell('s' + i, fruit[i].length, 1, c, 'a')])],
])

export const recycling = scene(3, 4, [
  ['x <- c(10, 20, 30). R counts positions from 1.', [...row('i', [1, 2, 3], 0, 0, 'note'), ...row('x', [10, 20, 30], 1)]],
  ['x + 1: the single 1 is repeated to match the length.', [...row('x', [10, 20, 30], 1), ...row('p', ['+1', '+1', '+1'], 2, 0, (i) => (i ? 'ghost' : 'a'))]],
  ['Each pair is added. No loop needed.', row('x', [11, 21, 31], 1, 0, 'c')],
])

export const logical = scene(3, 5, [
  ['x[x > 15]. Start with x.', row('x', [10, 20, 30, 5], 0)],
  ['x > 15 asks every element: TRUE or FALSE per position.', [...row('x', [10, 20, 30, 5], 0), ...row('m', ['F', 'T', 'T', 'F'], 1, 0, (i) => (i === 1 || i === 2 ? 'a' : 'ghost'))]],
  ['Only the TRUE positions stay.', [cell('x1', 20, 2, 0, 'c'), cell('x2', 30, 2, 1, 'c')]],
])

export const pipe = scene(4, 5, [
  ['nums |> sqrt() |> sum() |> round(1). Start with nums.', [note('n', 'nums', 0, 0), ...row('v', [4, 9, 2], 0, 1)]],
  ['sqrt() receives nums as its first argument.', [note('n', 'sqrt()', 1, 0), ...row('v', [2, 3, 1.41], 1, 1, 'a')]],
  ['sum() receives that result.', [note('n', 'sum()', 2, 0), cell('v0', 6.41, 2, 1, 'b')]],
  ['round(1) receives the sum. Read it top to bottom, like a recipe.', [note('n', 'round()', 3, 0), cell('v0', 6.4, 3, 1, 'c')]],
])

const boxes = [...row('a', [3, 5], 0, 0, 'a'), ...row('b', [2, 4, 9], 1, 0, 'b'), cell('c0', 7, 2, 0, 'd')]
export const mapList = scene(3, 5, [
  ['map(scores, mean). A list with three vectors of different length.', boxes],
  ['map() opens one box at a time and runs mean() on it.', [cell('a0', 4, 0, 4, 'a'), ...boxes.slice(2)]],
  ['map() returns a list. map_dbl() returns a plain number vector.', [cell('a0', 4, 1, 1, 'a'), cell('b0', 5, 1, 2, 'b'), cell('c0', 7, 1, 3, 'd')]],
])

const PH = ['name', 'city', 'age']
const PB = [['Ana', 'Lux', 34], ['Ben', 'Metz', 41], ['Cleo', 'Lux', 25], ['Dan', 'Lux', 52]]
const mask = (p: string, c: number, off: number, on: Tone) => [0, 1, 2, 3].map((i) => cell(p + i, i === off ? 'F' : 'T', i + 1, c, i === off ? 'ghost' : on))
export const filterRows = scene(5, 5, [
  ['Goal: people over 30 in Lux.', table('p', PH, PB)],
  ['age > 30 gives one True or False per row.', [...table('p', PH, PB), ...mask('m', 3, 2, 'a')]],
  ['city == "Lux" gives a second column of answers.', [...table('p', PH, PB), ...mask('m', 3, 2, 'a'), ...mask('q', 4, 1, 'b')]],
  ['& keeps rows where both say True.', [...row('ph', PH, 0, 0, 'head'), ...row('p0_', PB[0], 1, 0, 'c'), ...row('p3_', PB[3], 2, 0, 'c')]],
])

const SH = ['team', 'pts']
const SB = [['red', 4], ['blue', 6], ['red', 8], ['blue', 2]]
const split = (extra: Cell[] = []) => [...row('sh', SH, 0, 0, 'head'), ...row('s0_', SB[0], 1, 0, 'c'), ...row('s2_', SB[2], 2, 0, 'c'), ...row('s1_', SB[1], 4, 0, 'b'), ...row('s3_', SB[3], 5, 0, 'b'), ...extra]
export const groupAgg = scene(6, 4, [
  ['Goal: total points per team.', table('s', SH, SB)],
  ['Split: rows with the same team gather together.', split()],
  ['Apply: each group is boiled down to one number.', split([cell('g0', 12, 1, 3, 'c'), cell('g1', 8, 4, 3, 'b')])],
  ['Combine: one row per group comes back.', [...row('sh', ['team', 'total'], 0, 0, 'head'), cell('s0_0', 'red', 1, 0, 'c'), cell('g0', 12, 1, 1, 'c'), cell('s1_0', 'blue', 2, 0, 'b'), cell('g1', 8, 2, 1, 'b')]],
])
export const groupTransform = scene(6, 4, [
  ['Goal: keep every row, add the team average.', table('s', SH, SB)],
  ['Split by team, like before.', split()],
  ['Each group gives its average: 6 and 4.', split([cell('g0', 6, 1, 3, 'c'), cell('g1', 4, 4, 3, 'b')])],
  ['The average is copied back to every row of its group. Still four rows.', [...table('s', SH, SB), cell('sh2', 'avg', 0, 2, 'head'), cell('g0', 6, 1, 2, 'c'), cell('g1', 4, 2, 2, 'b'), cell('g2', 6, 3, 2, 'c'), cell('g3', 4, 4, 2, 'b')]],
])

const wide = [...row('wh', ['shop', '2025', '2026'], 0, 0, 'head'), cell('n0', 'Aldo', 1, 0), cell('n1', 'Bix', 2, 0), cell('v0', 5, 1, 1, 'a'), cell('v1', 7, 2, 1, 'a'), cell('v2', 6, 1, 2, 'b'), cell('v3', 9, 2, 2, 'b')]
const longTable = (yr?: Tone) => [...['shop', 'year', 'sales'].map((h, i) => cell(i ? 'lh' + i : 'wh0', h, 0, i, 'head')),
  ...['Aldo', 'Bix', 'Aldo', 'Bix'].map((n, i) => cell('n' + i, n, i + 1, 0)),
  ...['wh1', 'y1', 'wh2', 'y3'].map((k, i) => cell(k, i < 2 ? '2025' : '2026', i + 1, 1, yr ?? (i < 2 ? 'a' : 'b'))),
  ...[5, 7, 6, 9].map((v, i) => cell('v' + i, v, i + 1, 2, i < 2 ? 'a' : 'b'))]
export const longer = scene(5, 4, [
  ['Wide: the years are hiding in the column names.', wide],
  ['Longer: column names drop down and become values.', longTable()],
  ['Now "year" is a real column. You can filter, group and plot by it.', longTable('c')],
])
export const wider = scene(5, 4, [
  ['Long: one row per shop and year.', longTable()],
  ['Wider: each year becomes its own column.', wide],
  ['Good for reading, or for maths between years.', [...wide, cell('wh3', 'diff', 0, 3, 'head'), cell('d0', 1, 1, 3, 'c'), cell('d1', 2, 2, 3, 'c')]],
])

const jh = [...row('lh', ['id', 'name'], 0, 0, 'head')]
const jo = cell('rh1', 'order', 0, 2, 'head')
export const joins = scene(5, 6, [
  ['Two tables. They share the key column id.', [...jh, ...['Ana', 'Ben', 'Cleo'].flatMap((n, i) => [cell('l' + i, i + 1, i + 1, 0, 'a'), cell('ln' + i, n, i + 1, 1)]),
    cell('rh0', 'id', 0, 4, 'head'), { ...jo, c: 5 }, ...['tea', 'bun', 'jam'].flatMap((n, i) => [cell('r' + i, [2, 2, 4][i], i + 1, 4, 'b'), cell('rn' + i, n, i + 1, 5)])]],
  ['Left join keeps every left row. Id 2 matches twice, so Ben appears twice.', [...jh, jo,
    cell('l0', 1, 1, 0, 'a'), cell('ln0', 'Ana', 1, 1), cell('na0', 'NA', 1, 2, 'ghost'), cell('l1', 2, 2, 0, 'c'), cell('ln1', 'Ben', 2, 1), cell('rn0', 'tea', 2, 2, 'b'),
    cell('r1', 2, 3, 0, 'c'), cell('ln1b', 'Ben', 3, 1), cell('rn1', 'bun', 3, 2, 'b'), cell('l2', 3, 4, 0, 'a'), cell('ln2', 'Cleo', 4, 1), cell('na1', 'NA', 4, 2, 'ghost')]],
  ['Inner join keeps only ids found on both sides.', [...jh, jo, cell('l1', 2, 1, 0, 'c'), cell('ln1', 'Ben', 1, 1), cell('rn0', 'tea', 1, 2, 'b'), cell('r1', 2, 2, 0, 'c'), cell('ln1b', 'Ben', 2, 1), cell('rn1', 'bun', 2, 2, 'b')]],
  ['Anti join keeps left rows with no match. It finds what is missing.', [...jh, cell('l0', 1, 1, 0, 'a'), cell('ln0', 'Ana', 1, 1), cell('l2', 3, 2, 0, 'a'), cell('ln2', 'Cleo', 2, 1)]],
])

const M = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]
const T4: Tone[] = ['a', 'b', 'c', 'd']
const grid = (tone: (i: number, j: number) => Tone = () => 'plain') => M.flatMap((x, i) => x.map((v, j) => cell(`m${i}${j}`, v, i, j, tone(i, j))))
export const axis = scene(5, 6, [
  ['a.shape is (3, 4): 3 rows, 4 columns.', grid()],
  ['axis=0 squashes the rows. Each column falls into one mean.', [...grid((_, j) => T4[j]), ...row('s', [5, 6, 7, 8], 4, 0, (j) => T4[j])]],
  ['The axis you name is the one that disappears: (3, 4) becomes (4,).', row('s', [5, 6, 7, 8], 4, 0, (j) => T4[j])],
  ['axis=1 squashes the columns. One mean per row: shape (3,).', [...grid((i) => T4[i]), ...[2.5, 6.5, 10.5].map((v, i) => cell('s' + i, v, i, 5, T4[i]))]],
])
const bb = (xs: V[][], tone: Tone = 'plain') => xs.flatMap((x, i) => row('b' + i, x, i, 0, tone))
export const broadcast = scene(3, 5, [
  ['Shape (3, 2) minus shape (2,).', [...bb([[1, 10], [2, 20], [3, 30]]), ...row('k0', [1, 10], 0, 3, 'a')]],
  ['NumPy stretches the small one down the rows.', [...bb([[1, 10], [2, 20], [3, 30]]), ...row('k0', [1, 10], 0, 3, 'a'), ...row('k1', [1, 10], 1, 3, 'ghost'), ...row('k2', [1, 10], 2, 3, 'ghost')]],
  ['Then it subtracts cell by cell. No loop, no real copy.', bb([[0, 0], [1, 10], [2, 20]], 'c')],
])
const eh = row('eh', ['dish', 'parts'], 0, 0, 'head')
export const explode = scene(4, 4, [
  ['One cell holds several values, joined by ";".', table('e', ['dish', 'parts'], [['soup', 'leek;salt'], ['toast', 'bread']])],
  ['str.split(";") turns the text into a list.', [...eh, cell('e0_0', 'soup', 1, 0), cell('e0_1', 'leek', 1, 1, 'a'), cell('e0_2', 'salt', 1, 2, 'a'), cell('e1_0', 'toast', 2, 0), cell('e1_1', 'bread', 2, 1, 'b')]],
  ['explode() gives each item its own row and repeats the rest.', [...eh, cell('e0_0', 'soup', 1, 0), cell('e0_1', 'leek', 1, 1, 'a'), cell('dup', 'soup', 2, 0), cell('e0_2', 'salt', 2, 1, 'a'), cell('e1_0', 'toast', 3, 0), cell('e1_1', 'bread', 3, 1, 'b')]],
])
const nested = (n: number) => [...row('th', ['land', 'data', 'model', 'slope'].slice(0, n), 0, 0, 'head'),
  ...[['t0_0', 'LU'], ['t2_0', 'PT']].flatMap(([k, land], i) => [cell(k, land, i + 1, 0, i ? 'b' : 'a'), cell(k.replace('_0', '_1'), '2 rows', i + 1, 1, i ? 'b' : 'a'),
    ...(n > 2 ? [cell('m' + i, 'lm', i + 1, 2, 'c')] : []), ...(n > 3 ? [cell('s' + i, 0.3, i + 1, 3, 'd')] : [])])]
export const nest = scene(5, 4, [
  ['One long table, several countries.', table('t', ['land', 'year', 'life'], [['LU', 1990, 75], ['LU', 2000, 78], ['PT', 1990, 74], ['PT', 2000, 77]], (i) => (i < 2 ? 'a' : 'b'))],
  ['nest(.by = land): one row per country. Its rows move into a small table.', nested(2)],
  ['map(data, ...): one model per row, stored beside its data.', nested(3)],
  ['map_dbl() pulls one number out of each model.', nested(4)],
])
export const separate = scene(3, 4, [
  ['One column hides two facts.', table('p', ['id', 'code'], [[1, 'LU_24'], [2, 'FR_31']])],
  ['separate_wider_delim() cuts at "_" into two columns.', [...row('ph', ['id', 'land', 'age'], 0, 0, 'head'), cell('p0_0', 1, 1, 0), cell('p0_1', 'LU', 1, 1, 'a'), cell('x0', '24', 1, 2, 'b'), cell('p1_0', 2, 2, 0), cell('p1_1', 'FR', 2, 1, 'a'), cell('x1', '31', 2, 2, 'b')]],
])
const cw = (a: Tone, b: Tone, c: Tone) => [cell('a', '< 50', 0, 2, a), cell('b', '< 70', 1, 2, b), cell('c', 'default', 2, 2, c)]
export const caseWhen = scene(3, 4, [
  ['Score 65. Conditions are checked from the top.', [cell('v', 65, 0, 0, 'a'), ...cw('plain', 'plain', 'plain')]],
  ['Is 65 < 50? No. Move on.', [cell('v', 65, 0, 0, 'a'), ...cw('ghost', 'plain', 'plain')]],
  ['Is 65 < 70? Yes. Take "ok" and stop looking.', [cell('v', 65, 1, 0, 'a'), ...cw('ghost', 'c', 'ghost'), cell('o', 'ok', 1, 3, 'c')]],
])
const lay = [cell('d', 'data + aes', 3, 0, 'a', 2), cell('g', 'geom_point', 2, 1, 'b', 2), cell('s', 'geom_smooth', 1, 2, 'c', 2), cell('t', 'labs + theme', 0, 3, 'd', 2)]
export const layers = scene(4, 5, [
  ['ggplot(df, aes(x, y)): an empty stage. Data is linked, nothing is drawn.', lay.slice(0, 1)],
  ['+ geom_point(): a layer of dots.', lay.slice(0, 2)],
  ['+ geom_smooth(): another layer, drawn on top.', lay.slice(0, 3)],
  ['+ labs() + theme(): words and looks. The data stays the same.', lay],
])

const TS = [3, 8, 5, 2]
const ts = (at: number, n: number, hit = -1) => [...row('n', TS, 0, 1, (i) => (i === at ? 'c' : 'plain')), note('s', 'seen', 2, 0), ...TS.slice(0, n).map((v, i) => cell('m' + i, v, 2, 1 + i, i === hit ? 'c' : 'a'))]
export const twoSum = scene(3, 5, [
  ['Find two numbers that add to 7. Keep notes of what you have seen.', ts(-1, 0)],
  ['3 needs 4. Not in the notes. Write down 3.', ts(0, 1)],
  ['8 needs -1. No. Write down 8.', ts(1, 2)],
  ['5 needs 2. Not yet. Write down 5.', ts(2, 3)],
  ['2 needs 5. It is in the notes. Done in one pass.', ts(3, 3, 2)],
])
const tp = (l: number, r: number) => [...row('n', [1, 3, 4, 6, 9], 0, 0, (i) => (i === l || i === r ? 'c' : i < l || i > r ? 'ghost' : 'plain')), note('l', 'left', 1, l), note('r', 'right', 1, r)]
export const twoPointers = scene(2, 5, [
  ['Sorted list, target 9. One finger on each end.', tp(0, 4)],
  ['1 + 9 = 10. Too big, so move the right finger in.', tp(0, 3)],
  ['1 + 6 = 7. Too small, so move the left finger in.', tp(1, 3)],
  ['3 + 6 = 9. Found. Fingers only move inwards, so it is one pass.', tp(1, 3)],
])
const sw = (s: number, n: number) => [...row('n', [2, 1, 5, 1, 3], 0, 0, (i) => (i === s + 2 ? 'c' : i >= s && i < s + 2 ? 'a' : 'ghost')), note('s', 'sum ' + n, 1, s + 1)]
export const slide = scene(2, 5, [
  ['Best sum of 3 neighbours. First window: 2 + 1 + 5 = 8.', sw(0, 8)],
  ['Slide: add the new 1, drop the old 2. 8 + 1 - 2 = 7.', sw(1, 7)],
  ['Slide: add 3, drop 1. 7 + 3 - 1 = 9. New best.', sw(2, 9)],
])
const br = (at: number, n: number) => [...row('b', ['(', '[', ']', ')'], 0, 0, (i) => (i === at ? 'c' : i < at ? 'ghost' : 'plain')), ...['(', '['].slice(0, n).map((x, i) => cell('s' + i, x, 3 - i, 4, 'a'))]
export const stack = scene(4, 5, [
  ['Check "([])". An opener goes on the pile.', br(0, 1)],
  ['Another opener. It lands on top.', br(1, 2)],
  ['A closer must match the top. "[" matches, so take it off.', br(2, 1)],
  ['Matches again. The pile is empty at the end, so it is valid.', br(3, 0)],
])
const bs = (lo: number, hi: number, m: number) => [...row('n', [2, 5, 8, 12, 16, 23, 38], 0, 0, (i) => (i === m ? 'c' : i < lo || i > hi ? 'ghost' : 'plain')), note('m', 'mid', 1, m)]
export const binary = scene(2, 7, [
  ['Find 23 in a sorted list. Look at the middle: 12.', bs(0, 6, 3)],
  ['12 is too small, so everything up to it is out.', bs(4, 6, 3)],
  ['Middle of what is left: 23. Found in 2 looks instead of 6.', bs(4, 6, 5)],
])
const f3 = cell('f3', 'f(3) = 3 × ?', 2, 0, 'a', 3), f2 = cell('f2', 'f(2) = 2 × ?', 1, 0, 'b', 3)
export const recursion = scene(3, 4, [
  ['f(3) cannot answer yet. It needs f(2).', [f3]],
  ['f(2) waits for f(1). Calls pile up.', [f3, f2]],
  ['f(1) is the base case. It just answers 1.', [f3, f2, cell('f1', 'f(1) = 1', 0, 0, 'c', 3)]],
  ['Answers travel back down: f(2) = 2.', [f3, { ...f2, t: 'f(2) = 2', tone: 'c' }]],
  ['f(3) = 6. The pile is empty.', [{ ...f3, t: 'f(3) = 6', tone: 'c' }]],
])
const dist = [[0, 1, 2, 3], [1, 2, 9, 4], [2, 3, 9, 5]]
const wave = (d: number) => dist.flatMap((x, i) => x.map((v, j) => cell(`g${i}${j}`, v === 9 ? 'wall' : v <= d ? v : '·', i, j, v === 9 ? 'head' : v === d ? 'c' : v < d ? 'a' : 'plain')))
export const bfs = scene(3, 4, [
  ['Start at the corner. Distance 0.', wave(0)],
  ['Visit every neighbour: distance 1.', wave(1)],
  ['Then their neighbours. The wave spreads evenly.', wave(2)],
  ['The first time the wave reaches a cell is the shortest way there.', wave(3)],
  ['A queue keeps the order: first in, first out.', wave(5)],
])
const dpAt = (n: number) => [...row('i', [0, 1, 2, 3, 4, 5], 0, 0, 'note'), ...row('d', [1, 1, 2, 3, 5, 8].map((v, i) => (i <= n ? v : '·')), 1, 0, (i) => (i === n ? 'c' : i === n - 1 || i === n - 2 ? 'a' : 'plain'))]
export const dp = scene(2, 6, [
  ['Ways to climb n stairs, 1 or 2 at a time. Easy cases: 1 and 1.', dpAt(1)],
  ['Stair 2 is reached from stair 1 or stair 0: 1 + 1 = 2.', dpAt(2)],
  ['Stair 3: 2 + 1 = 3. Reuse the saved answers.', dpAt(3)],
  ['Keep going. Each answer is computed once.', dpAt(5)],
])
const gh = [note('h1', 'folder', 0, 0, 2), note('h2', 'staged', 0, 2, 2), note('h3', 'history', 0, 4, 2)]
export const gitFlow = scene(4, 6, [
  ['You edit a file. Git notices but saves nothing yet.', [...gh, cell('f', 'plot.qmd', 1, 0, 'c', 2)]],
  ['git add puts it in the box to be saved.', [...gh, cell('f', 'plot.qmd', 1, 2, 'a', 2)]],
  ['git commit seals the box with a message.', [...gh, cell('f', '"fix axis"', 1, 4, 'd', 2)]],
  ['git push copies the history to GitLab.', [...gh, cell('f', '"fix axis"', 1, 4, 'd', 2), cell('r', 'GitLab', 3, 4, 'b', 2)]],
])
