// The same two graders run in the browser and in scripts/verify.mjs.
// An exercise passes when each test expression gives the same value after the
// learner's code as it does after the reference solution.

export const PY_HARNESS = String.raw`
import io, sys, math, contextlib, traceback, ast, base64, copy

def _short(v, n=420):
    s = repr(v)
    if type(v).__module__.startswith("pandas"): s = str(v)
    return s if len(s) <= n else s[:n] + " ..."

def _eq(a, b):
    tn = lambda v: type(v).__module__.split(".")[0]
    if tn(b) == "pandas" and type(b).__name__ in ("DataFrame", "Series"):
        import pandas as pd
        if type(a) is not type(b): return False
        f = pd.testing.assert_frame_equal if type(b).__name__ == "DataFrame" else pd.testing.assert_series_equal
        kw = dict(check_dtype=False, check_names=False)
        if type(b).__name__ == "DataFrame": kw["check_column_type"] = False
        kw["check_index_type"] = False
        try:
            f(a, b, **kw); return True
        except Exception:
            pass
        try:
            if a.index.dtype.kind in "iu" and b.index.dtype.kind in "iu":
                f(a.reset_index(drop=True), b.reset_index(drop=True), **kw); return True
        except Exception:
            pass
        return False
    if tn(b) == "pandas": 
        try: return bool(a.equals(b)) if hasattr(b, "equals") else bool(a == b)
        except Exception: return False
    if tn(b) == "numpy" and type(b).__name__ == "ndarray":
        import numpy as np
        if type(a).__name__ != "ndarray" or a.shape != b.shape: return False
        if b.dtype.kind in "fiub" and a.dtype.kind in "fiub":
            return bool(np.allclose(a.astype(float), b.astype(float), equal_nan=True))
        return bool((a == b).all())
    if hasattr(a, "item") and tn(a) == "numpy" and type(a).__name__ != "ndarray": a = a.item()
    if hasattr(b, "item") and tn(b) == "numpy": b = b.item()
    if isinstance(b, bool) or isinstance(a, bool): return type(a) is type(b) and a == b
    if isinstance(b, (int, float)) and isinstance(a, (int, float)):
        return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-9) or (a != a and b != b)
    if isinstance(b, (list, tuple)):
        return type(a) is type(b) and len(a) == len(b) and all(_eq(x, y) for x, y in zip(a, b))
    if isinstance(b, dict):
        return isinstance(a, dict) and a.keys() == b.keys() and all(_eq(a[k], b[k]) for k in b)
    try: return bool(a == b)
    except Exception: return False

def _exec(code, ns, show=False):
    """Run code; with show=True echo the last expression, like a notebook."""
    tree = ast.parse(code, "<your code>")
    last = None
    if show and tree.body and isinstance(tree.body[-1], ast.Expr):
        last = ast.Expression(tree.body.pop().value)
    exec(compile(tree, "<your code>", "exec"), ns)
    if last is not None:
        v = eval(compile(last, "<your code>", "eval"), ns)
        if v is not None and not type(v).__module__.startswith("matplotlib"):
            print(v if type(v).__module__.startswith(("pandas", "numpy")) else repr(v))

def _err(e):
    line = None
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == "<your code>": line = fr.lineno
    if isinstance(e, SyntaxError): line = e.lineno
    msg = str(e) if not isinstance(e, KeyError) else f"{e} is not a key here"
    return {"type": type(e).__name__, "msg": msg[:600], "line": line}

def _figs():
    if "matplotlib.pyplot" not in sys.modules: return []
    plt = sys.modules["matplotlib.pyplot"]; out = []
    for n in plt.get_fignums():
        b = io.BytesIO(); plt.figure(n).savefig(b, format="png", dpi=110, bbox_inches="tight")
        out.append(base64.b64encode(b.getvalue()).decode())
    plt.close("all")
    return out

def _run(setup, code, solution, tests):
    res = {"out": "", "error": None, "results": [], "figs": []}
    if "matplotlib" in setup + code:
        import matplotlib; matplotlib.use("AGG")
    ns = {"__name__": "__main__"}; buf = io.StringIO()
    try:
        exec(setup, ns)
        with contextlib.redirect_stdout(buf): _exec(code, ns, show=True)
    except BaseException as e:
        res["error"] = _err(e)
    res["out"] = buf.getvalue()[:8000]
    try: res["figs"] = _figs()
    except Exception: pass
    if res["error"] or solution is None: return res
    ns["_out"] = buf.getvalue().strip()
    ref = {"__name__": "__main__"}; rb = io.StringIO()
    exec(setup, ref)
    with contextlib.redirect_stdout(rb): _exec(solution, ref, show=True)
    ref["_out"] = rb.getvalue().strip()
    for t in tests:
        with contextlib.redirect_stdout(io.StringIO()):
            want = eval(t, ref)
            try: got = eval(t, ns); ok = _eq(got, want); g = _short(got)
            except BaseException as e: ok = False; g = f"{type(e).__name__}: {e}"
        res["results"].append({"t": t, "ok": ok, "got": g, "want": _short(want)})
    return res

# Demo: one row per statement, with what it shows and which names it changed.
def _seen(v):
    return not (callable(v) or type(v).__name__ in ("module", "generator", "Generator"))

def _note(name, v, ns):
    """How v hangs together with other names. This is where most Python surprises come from."""
    if isinstance(v, list):
        inner = [id(x) for x in v if isinstance(x, (list, dict, set))]
        if len(set(inner)) < len(inner): return "one inner object is in here more than once"
    for n, o in ns.items():
        if n == name or n.startswith("_") or not _seen(o): continue
        kind = type(v).__name__
        if o is v and kind in ("list", "dict", "set", "ndarray", "DataFrame", "Series"): return f"same object as {n}"
        if kind == "ndarray" and type(o).__name__ == "ndarray" and sys.modules["numpy"].shares_memory(o, v): return f"shares memory with {n}"
        if kind == "list" and isinstance(o, list) and any(x is y for x in v for y in o if isinstance(x, (list, dict, set))): return f"shares inner items with {n}"
        if kind == "list" and any(x is o for x in v if isinstance(x, (list, dict, set))): return f"holds the same object as {n}"
    return ""

def _sig(v):
    return v.tobytes() if type(v).__name__ == "ndarray" else _short(v, 4000)

def _demo(setup, code):
    res = {"out": "", "error": None, "results": [], "figs": [], "rows": []}
    if "matplotlib" in setup + code:
        import matplotlib; matplotlib.use("AGG")
    ns = {"__name__": "__main__"}
    try:
        with contextlib.redirect_stdout(io.StringIO()): exec(compile(setup, "<data>", "exec"), ns)
        body = ast.parse(code, "<your code>").body
    except BaseException as e:
        res["error"] = _err(e); return res
    for node in body:
        old = {k: _sig(v) for k, v in ns.items() if not k.startswith("_") and _seen(v)}
        buf = io.StringIO(); err = ""
        try:
            with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
                if isinstance(node, ast.Expr):
                    v = eval(compile(ast.Expression(node.value), "<your code>", "eval"), ns)
                    if v is not None and not type(v).__module__.startswith("matplotlib"):
                        print(v if type(v).__module__.startswith(("pandas", "numpy")) and not isinstance(v, (float, int)) else repr(v))
                else: exec(compile(ast.Module([node], []), "<your code>", "exec"), ns)
        except BaseException as e: x = _err(e); err = x["type"] + ": " + x["msg"]
        vars = [{"n": k, "v": _short(v, 900), "note": _note(k, v, ns), "old": k in old} for k, v in ns.items()
                if not k.startswith("_") and _seen(v) and old.get(k) != _sig(v)]
        # A second name for the same value is news too, even when the value itself did not change.
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            for t in ast.walk(node):
                if isinstance(t, ast.Name) and isinstance(t.ctx, ast.Store) and t.id in ns and _seen(ns[t.id]) and not any(x["n"] == t.id for x in vars):
                    vars.append({"n": t.id, "v": _short(ns[t.id], 900), "note": _note(t.id, ns[t.id], ns), "old": t.id in old})
        try: figs = _figs()
        except Exception: figs = []
        res["rows"].append({"from": min([node.lineno] + [d.lineno for d in getattr(node, "decorator_list", [])]), "to": node.end_lineno, "out": buf.getvalue().rstrip()[:4000], "err": err, "vars": vars, "figs": figs})
    return res
`

export const R_HARNESS = String.raw`
.eq <- function(a, b) {
  if (is.data.frame(b)) {
    if (!is.data.frame(a)) return(FALSE)
    a <- as.data.frame(a); b <- as.data.frame(b)
    if (!identical(names(a), names(b)) || nrow(a) != nrow(b)) return(FALSE)
    return(all(vapply(seq_along(b), function(i) .eq(a[[i]], b[[i]]), logical(1))))
  }
  if (is.data.frame(a)) return(FALSE)
  if (is.factor(a)) a <- as.character(a)
  if (is.factor(b)) b <- as.character(b)
  isTRUE(all.equal(unname(a), unname(b), check.attributes = FALSE))
}
.show <- function(x) {
  s <- paste(utils::head(utils::capture.output(print(x)), 14), collapse = "\n")
  substr(s, 1, 700)
}
.aes_of <- function(p, what) {
  maps <- c(list(p$mapping), lapply(p$layers, function(l) l$mapping))
  for (m in maps) if (!is.null(m[[what]])) return(rlang::as_label(m[[what]]))
  "not mapped"
}
.geoms <- function(p) vapply(p$layers, function(l) class(l$geom)[1], "")
.check <- function(setup, code, solution, tests) {
  one <- function(src) {
    e <- new.env(parent = globalenv())
    suppressWarnings(suppressMessages(eval(parse(text = setup), e)))
    out <- utils::capture.output(suppressWarnings(suppressMessages(
      for (x in parse(text = src)) { v <- withVisible(eval(x, e)); if (v$visible && !inherits(v$value, "ggplot")) print(v$value) })))
    e$.out <- paste(trimws(out), collapse = "\n")
    e
  }
  mine <- tryCatch(one(code), error = function(err) conditionMessage(err))
  if (is.character(mine)) return(c("ERR", mine))
  ref <- one(solution)
  res <- character()
  for (t in tests) {
    ex <- parse(text = t)
    quiet <- function(e) suppressWarnings(suppressMessages(eval(ex, e)))
    want <- quiet(ref)
    got <- tryCatch(list(v = quiet(mine)), error = function(err) conditionMessage(err))
    if (is.character(got)) res <- c(res, t, "no", paste("Error:", got), .show(want))
    else res <- c(res, t, if (.eq(got$v, want)) "ok" else "no", .show(got$v), .show(want))
  }
  res
}
# Demo: six fields per statement: first line, last line, output, error, changed names, drew a plot.
.demo <- function(setup, code) {
  e <- new.env(parent = globalenv())
  quiet <- function(x) suppressMessages(x)
  bad <- tryCatch({ quiet(suppressWarnings(eval(parse(text = setup), e))); exprs <- parse(text = code, keep.source = TRUE); NULL },
    error = function(err) conditionMessage(err))
  if (!is.null(bad)) return(c("ERR", bad))
  ref <- attr(exprs, "srcref"); res <- character()
  look <- function(v, n = 900) {
    if (is.function(v)) return("a function")
    if (inherits(v, "ggplot")) return("a plot, drawn when you print it")
    if (inherits(v, "lm")) return("a model")
    one <- is.atomic(v) && is.null(dim(v)) && is.null(names(v)) && !is.factor(v)
    s <- paste(utils::capture.output(print(v)), collapse = "\n")
    if (one && !grepl("\n", s)) s <- sub("^ *\\[1\\] ", "", s)
    if (nchar(s) > n) paste0(substr(s, 1, n), " ...") else s
  }
  for (i in seq_along(exprs)) {
    old <- mget(ls(e), envir = e); plot <- FALSE; err <- ""
    out <- utils::capture.output(tryCatch(
      withCallingHandlers({
        v <- withVisible(eval(exprs[[i]], e))
        if (v$visible) { if (inherits(v$value, "ggplot")) plot <- TRUE; print(v$value) }
      }, warning = function(w) { cat("Warning:", conditionMessage(w), "\n"); invokeRestart("muffleWarning") },
         message = function(m) { if (!inherits(m, "packageStartupMessage")) cat(sub("\n$", "", conditionMessage(m)), "\n", sep = ""); invokeRestart("muffleMessage") }),
      error = function(x) err <<- paste("Error:", conditionMessage(x))))
    now <- ls(e)
    diff <- Filter(function(n) !is.function(e[[n]]) && !(n %in% names(old) && identical(old[[n]], e[[n]])), now)
    vars <- paste(vapply(diff, function(n) paste(n, look(e[[n]]), n %in% names(old), sep = "␟"), ""), collapse = "␞")
    r <- ref[[i]]
    res <- c(res, r[1], r[3], substr(paste(out, collapse = "\n"), 1, 4000), err, vars, plot)
  }
  res
}
`
