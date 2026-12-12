// Runs every pop-up example and stores what it prints. `npm run gloss`, or `npm run gloss -- --check` to only compare.
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { loadPyodide } from 'pyodide'

const FILE = 'src/content/gloss/out.json', PLOTS = 'public/gloss'
const check = process.argv.includes('--check')
mkdirSync('node_modules/.cache', { recursive: true }); mkdirSync(PLOTS, { recursive: true })
const bundle = await build({ entryPoints: ['src/content/gloss/index.ts'], bundle: true, format: 'esm', write: false })
writeFileSync('node_modules/.cache/gloss.mjs', bundle.outputFiles[0].text)
const { entries } = await import('../node_modules/.cache/gloss.mjs')
const out = {}

const p = await loadPyodide({ packageCacheDir: 'node_modules/.cache/pyodide' })
await p.loadPackage(['numpy', 'pandas'], { messageCallback: () => {} })
p.runPython(`
import ast, io, contextlib, numpy as np, pandas as pd
def _show(src):
    env = {"np": np, "pd": pd, "__name__": "demo"}
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        for node in ast.parse(src).body:
            try:
                if isinstance(node, ast.Expr):
                    v = eval(compile(ast.Expression(node.value), "demo", "eval"), env)
                    if v is not None: print(v if isinstance(v, (pd.DataFrame, pd.Series)) else repr(v))
                else: exec(compile(ast.Module([node], []), "demo", "exec"), env)
            except Exception as e: print(f"{type(e).__name__}: {e}")
    return buf.getvalue().rstrip()
`)
const show = p.globals.get('_show')
for (const e of entries) if (e.run && e.lang === 'py') out[e.id] = { text: show(e.code) }

const q = (s) => JSON.stringify(s)
writeFileSync('node_modules/.cache/gloss.R', `
suppressPackageStartupMessages(library(tidyverse))
options(width = 64, cli.num_colors = 1, pillar.advice = FALSE, readr.show_progress = FALSE, cli.unicode = FALSE)
Sys.setenv(LANGUAGE = "en"); invisible(Sys.setlocale("LC_TIME", "C"))
# Which packages does the browser have to load for this example?
tidy <- c("dplyr", "tidyr", "stringr", "purrr", "tibble", "readr", "forcats", "lubridate", "ggplot2")
has <- lapply(setNames(tidy, tidy), function(p) c(getNamespaceExports(p), data(package = p)$results[, "Item"]))
libs <- function(src) {
  used <- all.names(parse(text = src, keep.source = FALSE)); left <- setdiff(used, ls(baseenv())); found <- character()
  for (p in tidy) if (any(left %in% has[[p]])) { found <- c(found, p); left <- setdiff(left, has[[p]]) }
  found
}
show <- function(id, src) {
  env <- new.env(parent = globalenv()); plot <- FALSE
  txt <- capture.output(for (ex in parse(text = src, keep.source = FALSE)) tryCatch({
    v <- withVisible(suppressMessages(withCallingHandlers(eval(ex, env), warning = function(w) { cat("Warning:", conditionMessage(w), "\\n"); invokeRestart("muffleWarning") })))
    if (v$visible) { if (inherits(v$value, "ggplot")) { plot <- TRUE; ${check ? '' : `ggsave(file.path("${PLOTS}", paste0(id, ".png")), v$value, width = 4, height = 2.5, dpi = 150)`} } else print(v$value) }
  }, error = function(e) cat("Error:", cli::ansi_strip(conditionMessage(e)), "\\n")))
  list(text = paste(sub(" +$", "", txt), collapse = "\\n"), plot = plot, libs = paste(libs(src), collapse = " "))
}
res <- list()
${entries.filter((e) => e.run && e.lang === 'r').map((e) => `res[[${q(e.id)}]] <- show(${q(e.id)}, ${q(e.code)})`).join('\n')}
writeLines(jsonlite::toJSON(res, auto_unbox = TRUE), "node_modules/.cache/gloss-r.json", useBytes = TRUE)
`)
const r = spawnSync('Rscript', ['--vanilla', '--encoding=UTF-8', 'node_modules/.cache/gloss.R'], { encoding: 'utf8' })
if (r.status !== 0) { console.error(r.stderr.slice(-1500)); process.exit(1) }
for (const [id, v] of Object.entries(JSON.parse(readFileSync('node_modules/.cache/gloss-r.json', 'utf8')))) out[id] = { ...(v.plot ? { plot: true } : { text: v.text.trimEnd() }), ...(v.libs && { libs: v.libs }) }

const ids = new Set(entries.map((e) => e.id))
if (ids.size !== entries.length) { console.error('duplicate ids:', entries.map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i)); process.exit(1) }
const text = JSON.stringify(out, null, 1) + '\n'
if (check) {
  const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}
  const stale = [...new Set([...Object.keys(out), ...Object.keys(old)])].filter((id) => JSON.stringify(out[id]) !== JSON.stringify(old[id]))
  if (stale.length) { console.error('Run `npm run gloss`. Changed:', stale.join(', ')); process.exit(1) }
} else writeFileSync(FILE, text)
console.log(`${entries.length} pop-ups, ${Object.keys(out).length} with a real result`)
process.exit(0)
