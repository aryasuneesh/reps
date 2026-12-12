// Lessons that close the gaps between the first draft and the full course programme: language basics, text, tools.
import { card, code, idea, oral, predict, type Lesson } from './types'

export const operators: Lesson = {
  id: 'operators', title: 'Operators and identity', blurb: 'precedence, is vs ==, and / or, bits', lang: 'py',
  steps: [
    idea('What runs first', 'Power, then minus sign, then * / // %, then + -, then comparisons, then not, and, or.', {
      lang: 'py', code: '-2 ** 2        # -4, power first\n7 // 2, 7 % 2  # 3, 1\ndivmod(7, 2)   # (3, 1), both at once\nx = 5\n1 < x < 10     # chained. A syntax error in R\na, b = 1, 2\na, b = b, a    # swap without a helper\nfirst, *rest = [1, 2, 3]   # rest takes what is left',
      why: 'Wrong precedence gives wrong numbers without an error.', alt: 'Brackets. They cost nothing and everyone understands them.',
      hood: 'R: ^ for power, %/% for whole division, %% for the rest. In R, -2^2 is also -4, but -2:3 is -2 to 3.',
    }),
    predict('operators-p1', 'py', 'What does this print?', 'a = [1, 2]\nb = [1, 2]\nprint(a == b, a is b)', ['True True', 'True False', 'False False'], 1, 'Same content, two objects. == compares what is inside, is compares where it lives in memory.'),
    code('operators-c1', 'py', 'Turn `secs` into hours, minutes and seconds with `divmod`. Store them in `h`, `m`, `s`.', {
      setup: 'secs = 7384', start: '', sol: 'm, s = divmod(secs, 60)\nh, m = divmod(m, 60)', tests: ['(h, m, s)'], must: ['divmod'],
      walk: ['`divmod(secs, 60)` gives whole minutes and the seconds left over.', 'Those minutes may be more than 60, so do it again.', 'On the second line, m on the right is the old value. Both names change after the division.'],
      ask: [['What is -7 // 2 in Python?', ['-3', '-4'], 1, '// rounds down, away from zero for negatives. int(-7 / 2) would give -3. R\'s %/% also gives -4.'], ['How do you write 7 // 2 in R?', ['7 %/% 2', '7 %% 2', '7 // 2'], 0, '%% is the rest.']],
      hints: ['Start with the small unit: divmod(secs, 60).', 'Split the minutes again with divmod(m, 60).'], why: 'Divide and rest belong together. divmod gives you both.',
    }),
    idea('and / or stop early', 'The right side runs only if it is needed.', {
      lang: 'py', code: 'xs = []\nxs and xs[0] > 5          # stops at xs, so no crash\nuser = ""\nname = user or "guest"    # first true-ish value\n0 or 7, 3 and 7           # you get a value, not True\n\n# R has two versions\n# x > 1 & y > 1     whole vectors\n# a && b            one TRUE/FALSE, stops early',
      why: 'Use it as a guard: check first, then touch.', alt: 'In pandas and NumPy use & and |, with brackets.',
      hood: 'Python\'s & works on the bits of whole numbers: 6 & 3 is 110 & 011 = 010, so 2. In R that is bitwAnd(6, 3).',
    }),
    predict('operators-p2', 'py', 'What does this print?', 'print(5 & 3, 5 and 3)', ['1 3', 'True True', '1 1'], 0, 'Bits: 101 & 011 = 001, so 1. "and" returns the last value it looked at: 3.'),
    code('operators-c2', 'py', 'Write `first_big(xs, limit)`: True if the list is not empty **and** its first value is above limit. It must not crash for `[]` or `None`.', {
      start: 'def first_big(xs, limit):\n    ', sol: 'def first_big(xs, limit):\n    return bool(xs) and xs[0] > limit', tests: ['first_big([5, 1], 3)', 'first_big([], 3)', 'first_big(None, 3)', 'first_big([1], 3)'],
      walk: ['`bool(xs)` is False for [] and for None.', '`and` then stops. `xs[0]` is never read.', 'Otherwise the comparison gives the answer.'],
      ask: [['What would "return xs and xs[0] > limit" give for []?', ['False', '[]'], 1, 'and returns the value itself, not True or False. bool() makes it clean.'], ['Which R version is a safe guard inside if ()?', ['length(x) > 0 && x[1] > 3', 'length(x) > 0 & x[1] > 3'], 0, '&& stops early. & would compute x[1] > 3 anyway, giving a missing value.']],
      hints: ['An empty list counts as False, and so does None.', 'bool(xs) and ...'], why: 'The order is the protection. Check first, then use.',
    }),
    idea('Memory tricks you should not rely on', 'Python keeps one copy of small numbers and some texts.', {
      lang: 'py', code: 'a = 5; b = 5\na is b         # True, small numbers are shared\nx = int("1000"); y = int("1000")\nx is y         # False\nx == y         # True\nx is None      # the one place where "is" is right',
      why: 'Use == for values. Use is only for None.', alt: 'R: identical(x, y) compares type and content. R has no visible sharing.',
      hood: 'CPython stores the numbers from -5 to 256 once. It is an inside detail and can change.',
    }),
    code('operators-c3', 'py', 'Permissions are stored as bits: read 4, write 2, run 1. Write `can_write(mode)`: True if the write bit is set. 6 is read + write, 5 is read + run.', {
      start: 'def can_write(mode):\n    ', sol: 'def can_write(mode):\n    return (mode & 2) != 0', tests: ['[can_write(m) for m in range(8)]'], must: ['&'],
      walk: ['2 is 010 in bits.', '`mode & 2` keeps only that one bit and clears the others.', 'The result is 2 or 0. Compare with 0 to get True or False.'],
      ask: [['Why the brackets in (mode & 2) != 0?', ['Only for looks', 'Comparisons run before &'], 1, 'Without them Python computes 2 != 0 first. The same trap as in pandas filters.'], ['How do you switch a bit on?', ['mode | 2', 'mode + 2'], 0, 'Plus would break it if the bit is already on.']],
      hints: ['2 is the write bit. mode & 2 keeps only that one.', 'Put brackets around mode & 2 before comparing.'], why: '& with a mask asks "is this bit on?".', boss: true,
    }),
  ],
  cards: [
    card('operators-k1', 'Python: == vs is', '== same content, is same object. Use is only for None.'),
    card('operators-k2', 'R: & vs &&', '& works on whole vectors. && takes one value each and stops early. Use && inside if ().'),
    card('operators-k3', 'Python: swap a and b', 'a, b = b, a'),
    card('operators-k6', 'R: bit operations', 'bitwAnd, bitwOr, bitwXor, bitwNot, bitwShiftL, bitwShiftR. Python: & | ^ ~ << >>'),
    card('operators-k4', 'R: identical(1L, 1)', 'FALSE: one is a whole number, the other a decimal. 1L == 1 is TRUE.'),
    oral('operators-k5', 'What does it mean that "and" short-circuits?', 'If the left side already decides the result, the right side is never run. That lets you write a guard such as: list not empty, and then first item above 5.'),
  ],
}

export const collections: Lesson = {
  id: 'collections', title: 'List, tuple, set, dict', blurb: 'pick the right box', lang: 'py',
  steps: [
    idea('Four boxes', 'Ask two questions: does order matter, and will it change?', {
      lang: 'py', code: 'x = [3, 1, 3]     # list: order, can change\n(3, 1)            # tuple: order, fixed\n{3, 1, 3}         # set: no order, no doubles\n{"a": 3}          # dict: key and value\n\ntype(x), isinstance(x, list), x.index(1)\nint("12"), float("1.5"), str(3), list("abc"), set([1, 1])\n"3" + 4           # TypeError: Python never mixes types',
      why: 'The right box makes the code short and fast.', alt: 'R: vector for one type, list for mixed things, named list instead of a dict, unique() instead of a set.',
      hood: 'Python never mixes text and numbers for you: "3" + 4 is a TypeError. R\'s c("3", 4) quietly becomes text.',
    }),
    predict('collections-p1', 'py', 'What happens?', 't = (1, [2, 3])\nt[1].append(4)\nprint(t)', ['Error: tuples cannot change', '(1, [2, 3, 4])', '(1, [2, 3])'], 1, 'The tuple always holds the same list object. But that list itself may change.'),
    code('collections-c1', 'py', 'Edit `queue` in place: add "Eva" at the end, put "Zoe" at the front, remove "Ben", then take out the last person and store them in `last`.', {
      setup: 'queue = ["Ana", "Ben", "Cleo"]', start: '', sol: 'queue.append("Eva")\nqueue.insert(0, "Zoe")\nqueue.remove("Ben")\nlast = queue.pop()', tests: ['queue', 'last'],
      walk: ['`append` adds one thing at the end.', '`insert(0, x)` pushes everyone back by one.', '`remove("Ben")` deletes the first match by value.', '`pop()` takes out the last one and returns it.'],
      ask: [['append([1, 2]) or extend([1, 2]): which adds two items?', ['append', 'extend'], 1, 'append would add the whole list as one item.'], ['How do you remove by position?', ['xs.pop(2) or del xs[2]', 'xs.remove(2)'], 0, 'remove looks for the value 2, not the position.']],
      hints: ['append, insert(0, ...), remove(...), pop()', 'Only pop gives something back.'], why: 'These methods change the list and return None, except pop.',
    }),
    idea('Sets answer "who is in both?"', 'Union, overlap and difference in one symbol.', {
      lang: 'py', code: 'a = {1, 2, 3}\nb = {2, 3, 4}\na & b    # in both\na | b    # in at least one\na - b    # only in a\na ^ b    # in exactly one\n{2, 3} <= a   # is the first one inside a?',
      why: 'Lookup in a set is instant, and doubles disappear.', alt: 'R: intersect(a, b), union(a, b), setdiff(a, b), x %in% a.', hood: 'Same technique as dict keys: hashing. So items must be unchangeable.',
    }),
    code('collections-c2', 'py', 'Compare two guest lists: `both` (came both days), `only_sat`, and `total` (number of different people). Use sets. Give `both` and `only_sat` as sorted lists.', {
      setup: 'sat = ["Ana", "Ben", "Ana", "Cleo"]\nsun = ["Cleo", "Dan", "Ana"]', start: '', sol: 'both = sorted(set(sat) & set(sun))\nonly_sat = sorted(set(sat) - set(sun))\ntotal = len(set(sat) | set(sun))', tests: ['both', 'only_sat', 'total'], ban: ['for '],
      walk: ['`set(sat)` drops the double Ana.', '`&` keeps names in both, `-` keeps those missing on the right.', '`|` joins them without doubles, `len` counts.', '`sorted` turns a set into a list with a fixed order.'],
      ask: [['Can you rely on the order of a set?', ['Yes', 'No'], 1, 'Sort it before showing or comparing.'], ['Jaccard similarity is overlap / union. For these two lists?', ['2 / 4', '2 / 3', '4 / 2'], 0, 'Both: Ana and Cleo. Union: four people. So 0.5.']],
      hints: ['set(...) first, then & - |', 'len(a | b) counts different people.'], why: 'No loop and no "have I seen it" list.',
    }),
    idea('Editing a dict', 'Read, change, merge.', {
      lang: 'py', code: 'd = {"a": 1, "old": 2}\nd["new"] = 1            # add or overwrite\nd.update({"x": 5})      # merge in place\nd | {"a": 9}            # merged copy, d stays the same\nd.pop("gone", 0)        # missing: gives 0, no error\nd.popitem()             # takes out the last pair\n"a" in d                # looks at keys\nfor k, v in d.items():\n    print(k, v)\nd["gone"]               # KeyError',
      why: 'pop with a default never fails.', alt: 'R named list: x$new <- 1, x$old <- NULL removes it, names(x) gives the keys.', hood: 'Since Python 3.7, dicts keep the order in which you added keys.',
    }),
    code('collections-c3', 'py', 'Build `settings`: start from `defaults`, overwrite with `user`, and drop every key whose value is None. Leave `defaults` unchanged.', {
      setup: 'defaults = {"lang": "en", "size": 12, "beta": None}\nuser = {"size": 14, "theme": None, "name": "Ana"}', start: 'settings = ', sol: 'settings = {k: v for k, v in (defaults | user).items() if v is not None}', tests: ['settings', 'defaults'],
      walk: ['`defaults | user` makes a new dict. On a clash, the right one wins.', '`.items()` gives key and value pairs.', 'The comprehension keeps pairs with a real value.'],
      ask: [['What would defaults.update(user) do?', ['Return the merged dict', 'Change defaults and return None'], 1, 'Same habit as list.sort(): in place, returns None.'], ['Why not delete keys while looping over the dict?', ['RuntimeError: size changed', 'It is slow'], 0, 'Build a new dict, or loop over list(d).']],
      hints: ['Merge first: defaults | user.', 'Then {k: v for k, v in ....items() if v is not None}'], why: 'Defaults plus overrides: you will meet this in every config file.', boss: true,
    }),
  ],
  cards: [
    card('collections-k1', 'Python: remove by value, remove by position', 'xs.remove(value), xs.pop(position)'),
    card('collections-k2', 'Python: items in a but not in b', 'set(a) - set(b). In R: setdiff(a, b)'),
    card('collections-k3', 'Why use a tuple instead of a list?', 'It cannot change, so it works as a dict key and signals "these belong together".'),
    card('collections-k4', 'R: remove element "old" from a named list', 'x$old <- NULL'),
    oral('collections-k5', 'Compare a Python dict with a named list in R.', 'Both map names to values. A dict finds keys by hashing, needs unique keys, and raises KeyError when one is missing. A named list keeps positions too, allows doubles, and gives NULL for a missing name.'),
  ],
}

export const scope: Lesson = {
  id: 'scope', title: 'Arguments and scope', blurb: '*args, keywords, closures, map and reduce', lang: 'py',
  steps: [
    idea('By position or by name', 'Positional first, then keywords. Names make calls readable.', {
      lang: 'py', code: 'def plot(x, y, *rest, color="blue", **extra):\n    """Draw y against x."""\n    print(x, y, rest, color, extra)\n\nplot(1, 2)\nplot(1, 2, 3, 4, color="red", size=5)\nargs = [1, 2, 3]\nplot(*args)                  # unpack a list\nopts = {"color": "red"}\nplot(1, 2, **opts)           # unpack a dict\nplot.__doc__',
      why: '* collects extra values in a tuple, ** collects named extras in a dict.', alt: 'R: ... collects everything extra and passes it on.',
      hood: 'Type hints such as x: list[float] are notes for people and editors. Python does not enforce them. The docstring shows up in help(plot).',
    }),
    predict('scope-p1', 'py', 'What does this print?', 'n = 1\ndef f():\n    n = 5\nf()\nprint(n)', ['5', '1', 'Error'], 1, 'Assigning inside a function makes a new local name. The outer n is not touched. The same is true in R with <-.'),
        idea('Where does a name live?', 'Python looks in four places: local, enclosing, global, built-in.', {
          lang: 'py', code: 'n = 1\ndef look():\n    m = 2\n    print("local:", locals(), " n is global:", "n" in globals())\n\nlook()\nm                  # NameError: m only lived inside look\n\ndef bump():\n    global n\n    n = n + 1\n\nbump()             # changes n outside\ndef broken():\n    print(n)\n    n = 5\n\nbroken()           # UnboundLocalError: n = 5 makes n local everywhere in here', why: 'It explains errors that look impossible, such as a name that exists and still cannot be read.', alt: 'Hand values in as arguments and give them back with return. Then you never need global.', hood: 'R: ls() lists the names in your session. Reading outside names works in both languages. Assigning outside needs global in Python and <<- in R.',
        }),
    code('scope-c1', 'py', 'Write `spread(*nums, digits=1)`. It returns **two** values: the mean and the range (max - min), both rounded. Then unpack the result for 3, 4, 8.5 into `avg` and `gap`.', {
      start: 'def spread(*nums, digits=1):\n    \n\navg, gap = ', sol: 'def spread(*nums, digits=1):\n    return round(sum(nums) / len(nums), digits), round(max(nums) - min(nums), digits)\n\navg, gap = spread(3, 4, 8.5)', tests: ['(avg, gap)', 'spread(1, 2, 2, digits=3)'],
      walk: ['`*nums` collects all values into a tuple.', '`digits` comes after it, so it can only be given by name.', '`return a, b` really returns one tuple.', '`avg, gap = ...` unpacks it.'],
      ask: [['How do you call it with a list xs?', ['spread(xs)', 'spread(*xs)'], 1, 'The star unpacks the list into separate arguments.'], ['How does R return several values?', ['return(a, b)', 'list(avg = a, gap = b)'], 1, 'R functions return one object. Pack it into a named list.']],
      hints: ['return first, second gives a tuple.', 'nums is already a tuple, so sum, max and len work.'], why: 'One return, two names. Clear for the reader.',
    }),
    idea('Functions that make functions', 'The inner function remembers the values around it. That is a closure.', {
      lang: 'py', code: 'def times(k):\n    def inner(x):\n        return x * k\n    return inner\n\ndouble = times(2)\ndouble(5)      # 10, inner still knows k\ntimes(10)(5)   # 50',
      why: 'You can prepare a function once and hand it to sorted, map or apply.', alt: 'A lambda for one-liners: lambda x: x * k.',
      hood: 'Name lookup order: local, enclosing, global, built-in. nonlocal or global let you assign to outer names. In R that is <<-. Avoid both when you can.',
    }),
    code('scope-c2', 'py', 'Write `make_counter()`. Each call of the function it returns gives the next number: 1, 2, 3 ... Two counters must not disturb each other.', {
      start: 'def make_counter():\n    ', sol: 'def make_counter():\n    n = 0\n    def tick():\n        nonlocal n\n        n += 1\n        return n\n    return tick', tests: ['(lambda a, b: [a(), a(), b(), a()])(make_counter(), make_counter())'],
      walk: ['`n` lives in make_counter, one per call.', '`nonlocal n` says: change that outer n, do not create a new one.', '`return tick` hands back the function itself, without brackets.'],
      ask: [['What happens without nonlocal?', ['It always returns 1', 'UnboundLocalError'], 1, 'n += 1 makes n local, and then it is read before it has a value.'], ['return tick or return tick()?', ['tick', 'tick()'], 0, 'With brackets you would return the number 1.']],
      hints: ['An inner function has to change n outside itself.', 'nonlocal n'], why: 'State without a global variable.',
    }),
    idea('Functional style', 'Small functions without side effects, chained together.', {
      lang: 'py', code: 'words = ["tea", "", "mate"]\nnums = [2, 3, 4]\nlist(map(str.upper, words))\nlist(filter(None, words))         # drop empty ones\nfrom functools import reduce\nreduce(lambda a, b: a * b, nums)  # fold into one value',
      why: 'A function that only depends on its input is easy to test.', alt: 'Comprehensions are usually clearer than map and filter.', hood: 'R: purrr::map(), keep(), reduce(), or base sapply(), Filter(), Reduce().',
    }),
    code('scope-c3', 'py', 'Write `compose(*fs)`: it returns one function that applies all of them from left to right. compose(strip, lower)("  Hi ") is "hi". With no functions, it returns the input.', {
      start: 'from functools import reduce\n\ndef compose(*fs):\n    ', sol: 'from functools import reduce\ndef compose(*fs):\n    return lambda x: reduce(lambda acc, f: f(acc), fs, x)', tests: ['compose(str.strip, str.lower, len)("  Hi there ")', 'compose()(3)', 'compose(abs, lambda v: v + 1)(-4)'],
      walk: ['`fs` is a tuple of functions.', 'Start with x, the last argument of reduce.', 'Each step feeds the current value into the next function.', 'The outer lambda waits until you give it an x.'],
      ask: [['Write it with a loop instead. What is the loop body?', ['x = f(x)', 'f = x(f)'], 0, 'for f in fs: x = f(x). Just as good, and some find it clearer.'], ['What is this in R?', ['The pipe: x |> f() |> g()', 'The + in ggplot'], 0, 'A pipe is composition you can read from left to right.']],
      hints: ['for f in fs: x = f(x) inside an inner function also works.', 'reduce(function, fs, x) starts with x.'], why: 'Functions are values. You can pass them, store them and return them.', boss: true,
    }),
  ],
  cards: [
    card('scope-k1', 'Python: *args and **kwargs', '*args: extra positional values as a tuple. **kwargs: extra named values as a dict.'),
    card('scope-k2', 'R: assign to a variable outside the function', '<<-  (rarely a good idea)'),
    card('scope-k3', 'What are the 3 parts of an R function?', 'Its arguments (formals), its body, and its environment'),
    oral('scope-k4', 'What is a pure function and why do people like them?', 'It depends only on its inputs and changes nothing outside. So the same call always gives the same result, and it is easy to test and reuse.'),
  ],
}

export const rtypes: Lesson = {
  id: 'rtypes', title: 'Types and matrices', blurb: 'typeof, NULL, Inf, matrix, apply', lang: 'r',
  steps: [
    idea('Four basic types', 'From strict to loose: logical, integer, double, character.', {
      lang: 'r', code: 'typeof(TRUE); typeof(2L); typeof(2); typeof("a")\ntypeof(2i)            # "complex", rare\nclass(Sys.Date())     # "Date": how R treats it\nas.integer("7"); is.numeric(2L)\n1 / 0      # Inf\n0 / 0      # NaN, not a number\nlength(NULL)   # nothing at all\nlength(NA)     # one value we do not know',
      why: 'typeof is how it is stored. class decides how functions treat it.', alt: 'Python: type(x). None is the closest thing to NULL.',
      hood: 'NULL disappears inside c(): c(1, NULL, 2) has length 2. NA stays: c(1, NA, 2) has length 3.',
    }),
    predict('rtypes-p1', 'r', 'What comes out?', 'sum(c(TRUE, FALSE, TRUE)) + 1L', ['Error', '3', '"TRUETRUE1"'], 1, 'TRUE becomes 1. That is why sum() counts and mean() gives shares.'),
    code('rtypes-c1', 'r', 'From `x`, store in `ok` only the finite numbers (no NA, NaN or Inf). Then store in `same` whether `1L` and `1` are **identical**.', {
      setup: 'x <- c(4, NA, 1 / 0, 0 / 0, -2)', start: 'ok <- \nsame <- ', sol: 'ok <- x[is.finite(x)]\nsame <- identical(1L, 1)', tests: ['ok', 'same'],
      walk: ['`is.finite` is TRUE only for normal numbers.', '`x[...]` keeps those.', '`identical` also compares the type. Integer and double differ, so FALSE.'],
      ask: [['What does is.na(NaN) give?', ['TRUE', 'FALSE'], 0, 'NaN counts as missing. The other way round, is.nan(NA) is FALSE.'], ['How do you compare decimals safely?', ['x == y', 'isTRUE(all.equal(x, y))'], 1, '0.1 + 0.2 == 0.3 is FALSE in R and Python. Use a small tolerance: all.equal, math.isclose or np.isclose.']],
      hints: ['There is one function for all three: is.finite().', 'identical(a, b) compares type and value.'], why: 'One test for three kinds of trouble.',
    }),
    idea('A matrix is a vector with a shape', 'Rows first, then columns: m[row, column].', {
      lang: 'r', code: 'm <- matrix(1:6, nrow = 2)               # fills column by column\nm2 <- matrix(1:6, nrow = 2, byrow = TRUE)\ndim(m); nrow(m); ncol(m)\nm[1, ]        # first row\nm[, 2]        # second column\nrowSums(m); colMeans(m)\napply(m, 1, max)   # 1 = per row, 2 = per column\nt(m)          # flip',
      why: 'All values have one type, and R knows the shape.', alt: 'A data frame when columns have different types.', hood: 'R fills downwards, NumPy fills along the row. A classic trap when you switch.',
    }),
    predict('rtypes-p2', 'r', 'What is m[1, 2]?', 'm <- matrix(1:6, nrow = 2)', ['2', '3', '4'], 1, 'Column by column: the first column is 1, 2. The second starts with 3.'),
    code('rtypes-c2', 'r', 'Visit every cell of `m` with two loops and `seq_len()`. Store in `hits` the number of cells that are larger than both their row number and their column number. Set up `hits` first.', {
      setup: 'm <- matrix(c(1, 5, 2, 2, 9, 3), nrow = 2)', start: 'hits <- 0\n', sol: 'hits <- 0\nfor (i in seq_len(nrow(m))) {\n  for (j in seq_len(ncol(m))) {\n    if (m[i, j] > i && m[i, j] > j) hits <- hits + 1\n  }\n}', tests: ['hits'], must: ['seq_len'],
      walk: ['`seq_len(nrow(m))` gives 1, 2. The inner loop gives 1, 2, 3.', '`m[i, j]` reads one cell.', '`&&` combines two single answers.', 'No loop: sum(m > row(m) & m > col(m)).'],
      ask: [['What does 1:ncol(m) give if m has 0 columns?', ['Nothing', '1 0'], 1, 'The loop would run twice on cells that do not exist. seq_len(0) is empty.'], ['What do you get at m[3, 1], outside the matrix?', ['NA', 'Error: subscript out of bounds'], 1, 'For a vector, x[99] gives NA. For a matrix you get an error.']],
      hints: ['Outer loop over rows, inner loop over columns.', 'if (m[i, j] > i && m[i, j] > j)'], why: 'Grid puzzles in R all begin with these two loops.',
    }),
    code('rtypes-c3', 'r', 'Roll two dice until you get a double, with `repeat` and `break`. Store the number of rolls in `n` and the last roll in `roll`. The seed is already set: use `sample(6, 2, replace = TRUE)`.', {
      setup: 'set.seed(7)', start: 'set.seed(7)\nn <- 0\n', sol: 'set.seed(7)\nn <- 0\nrepeat {\n  roll <- sample(6, 2, replace = TRUE)\n  n <- n + 1\n  if (roll[1] == roll[2]) break\n}', tests: ['n', 'roll'], must: ['repeat', 'break'],
      walk: ['`repeat` has no condition. It runs until `break`.', 'Roll, count, then check. In that order the body runs at least once.', '`sample(6, 2, replace = TRUE)` draws twice from 1 to 6.'],
      ask: [['What is this loop in Python?', ['while True: ... break', 'for _ in range(6):'], 0, 'Python has no repeat either. while True with break is the usual form.'], ['Without replace = TRUE, could you get a double?', ['Yes', 'No, each number can be drawn only once'], 1, 'The loop would never end.']],
      hints: ['repeat { ... if (done) break }', 'Count before you check.'], why: 'repeat fits when you must do it once before you can check.', boss: true,
    }),
  ],
  cards: [
    card('rtypes-k1', 'R: NULL vs NA', 'NULL is nothing, with length 0. NA is one unknown value, with length 1.'),
    card('rtypes-k2', 'R: which way does matrix() fill?', 'Down the columns. byrow = TRUE for rows. NumPy fills along the rows.'),
    card('rtypes-k3', 'R: maximum of each row of a matrix', 'apply(m, 1, max)'),
    card('rtypes-k6', 'R: drop all rows with a missing value', 'na.omit(df) in base, drop_na(df) in tidyr'),
    card('rtypes-k4', 'R: typeof vs class', 'typeof: how it is stored. class: how functions treat it.'),
    oral('rtypes-k5', 'Explain coercion in R and compare it with Python.', 'R converts silently to the loosest type: logical, integer, double, character. So c(1, "a") becomes text. Python does not guess: "1" + 1 raises a TypeError, and you convert yourself.'),
  ],
}

export const robust: Lesson = {
  id: 'robust', title: 'Functions you can trust', blurb: 'stopifnot, tryCatch, defaults, scope', lang: 'r',
  steps: [
    idea('Say it early and clearly', 'Message informs, warning alerts, stop ends.', {
      lang: 'r', code: 'f <- function(x, digits = 2) {\n  stopifnot(is.numeric(x), digits >= 0)\n  if (anyNA(x)) warning("missing values ignored")\n  round(mean(x, na.rm = TRUE), digits)   # last value is returned\n}\nf(c(1, NA, 4))       # warning, but still a result\nf("a")               # error, no result\n\ntryCatch(f("a"),\n  error = function(e) NA,\n  finally = message("done"))',
      why: 'A wrong input should fail at the door, not ten steps later.', alt: 'Python: raise, warnings.warn, try / except / finally. For progress notes: the logging module.',
      hood: 'R returns the last value by itself. Use return() only to leave early.',
    }),
    predict('robust-p1', 'r', 'How are the arguments matched?', 'f <- function(a, b = 2) a / b\nf(b = 4, 8)', ['a = 4, b = 8', 'a = 8, b = 4', 'Error'], 1, 'Names are matched first. The rest fills the free places in order.'),
    code('robust-c1', 'r', 'Write `bmi(kg, m)`: kg / m², rounded to 1 digit. Use `stopifnot()` so that both must be numeric and m must be above 0.', {
      setup: 'fails <- function(x) inherits(try(x, silent = TRUE), "try-error")', start: 'bmi <- function(kg, m) {\n  \n}', sol: 'bmi <- function(kg, m) {\n  stopifnot(is.numeric(kg), is.numeric(m), m > 0)\n  round(kg / m^2, 1)\n}', tests: ['bmi(70, 1.75)', 'bmi(c(50, 80), c(1.6, 1.8))', 'fails(bmi(70, 0))', 'fails(bmi("70", 1.7))'], must: ['stopifnot'],
      walk: ['`stopifnot` takes several conditions. All of them must be TRUE, for every element.', '`m^2` runs before the division.', 'The last line is returned without return().'],
      ask: [['How do you give a nicer message?', ['stopifnot("m must be above 0" = m > 0)', 'stopifnot(m > 0, message)'], 0, 'The name becomes the error message.'], ['What is the Python version?', ['if m <= 0: raise ValueError("...")', 'stopifnot(m > 0)'], 0, 'assert also exists, but it can be switched off. Use raise for checking input.']],
      hints: ['stopifnot(is.numeric(kg), is.numeric(m), m > 0)', 'Then round(kg / m^2, 1)'], why: 'Three checks on one line, and it works for whole vectors.',
    }),
    code('robust-c2', 'r', 'Write `safe_log(x)`: log(x), but NA when x is text (error) or negative (warning). Use `tryCatch()`. Then apply it to the list `xs` with `sapply()` and store in `out`.', {
      setup: 'xs <- list(1, "a", -5, exp(2))', start: 'safe_log <- function(x) {\n  \n}\nout <- ', sol: 'safe_log <- function(x) {\n  tryCatch(log(x),\n    error = function(e) NA,\n    warning = function(w) NA)\n}\nout <- sapply(xs, safe_log)', tests: ['out'], must: ['tryCatch'],
      walk: ['`tryCatch` runs log(x).', 'Text raises an error, so the error function gives NA.', 'log(-5) gives a warning, which is caught as well.', '`sapply` collects four results in one vector.'],
      ask: [['What does log(-5) return without tryCatch?', ['NaN and a warning', 'An error'], 0, 'The code would go on with NaN. Whether that is fine is your decision.'], ['Which purrr helper does nearly the same?', ['possibly(log, otherwise = NA)', 'map_lgl(log)'], 0, 'possibly catches errors. Warnings still get through.']],
      hints: ['tryCatch(log(x), error = function(e) NA, ...)', 'Add warning = function(w) NA.'], why: 'One bad item should not stop the other 999.',
    }),
        idea('Open a function up', 'Every R function has three parts: arguments, body and environment.', {
          lang: 'r', code: '#\' Mean, rounded\n#\' @param x a numeric vector\n#\' @return one number\nf <- function(x, digits = 2) round(mean(x), digits)\n\nnames(formals(f))   # 1. arguments\nbody(f)             # 2. body\nenvironment(f)      # 3. where it looks for names\nf                   # no brackets: shows the code\nf(c(1, 2.25), d = 1)     # half a name works. Do not rely on it', why: 'Type a name without brackets to read how any function works.', alt: 'Python: f.__doc__ for the help text, inspect.signature for the arguments.', hood: 'The #\' lines are roxygen comments. In a package they become the help page. Python uses a docstring.',
        }),
    idea('Scope and the pipe placeholder', 'Functions look outside for names they do not know. But they assign inside.', {
      lang: 'r', code: 'k <- 10\nf <- function(x) x * k     # finds k outside\nf(2)\n\ncount <- 0\nbump <- function() count <<- count + 1\nbump()                      # changes count outside: avoid\n\n# data is not the first argument? use _ with a name\npets <- data.frame(kg = c(4, 30, 12), age = c(2, 7, 4))\npets |> lm(kg ~ age, data = _)\n\n`+`(2, 3)     # operators are functions\nReduce(`+`, 1:4, accumulate = TRUE)',
      why: 'Pass everything in as an argument. Then the function also works in another file.', alt: 'magrittr\'s %>% uses a dot: pets %>% lm(kg ~ age, data = .)',
      hood: 'The native pipe needs brackets after the function: x |> mean(), not x |> mean.',
    }),
    predict('robust-p2', 'r', 'What happens?', 'c(4, 9) |> sqrt', ['2 3', 'Error: needs a function call', 'NULL'], 1, 'The native pipe wants brackets: sqrt(). The older %>% would accept it.'),
    code('robust-c3', 'r', 'Write `apply_all(x, fs)`: apply each function in the **named** list `fs` to x. Return a named numeric vector. Stop if fs has no names.', {
      setup: 'fails <- function(x) inherits(try(x, silent = TRUE), "try-error")\nv <- c(2, 4, 9)', start: 'apply_all <- function(x, fs) {\n  \n}', sol: 'apply_all <- function(x, fs) {\n  stopifnot(!is.null(names(fs)))\n  sapply(fs, \\(f) f(x))\n}', tests: ['apply_all(v, list(avg = mean, top = max))', 'names(apply_all(v, list(avg = mean, top = max)))', 'fails(apply_all(v, list(mean)))'],
      walk: ['A list without names gives `NULL` for names(). That is the check.', '`sapply(fs, ...)` walks over the functions, not the data.', '`\\(f) f(x)` calls each one with the same x.', 'sapply keeps the names of the list.'],
      ask: [['Where have you seen the same idea?', ['across(cols, list(avg = mean, sd = sd))', 'filter(x > 1)'], 0, 'dplyr takes a named list of functions too, and uses the names for the columns.'], ['What does sapply return if results have different lengths?', ['An error', 'A list'], 1, 'So for solid code use vapply or map_dbl, which insist on one number each.']],
      hints: ['Loop over fs with sapply.', '\\(f) f(x) runs one of the functions.'], why: 'Functions are values in R too. You can keep them in a list.', boss: true,
    }),
  ],
  cards: [
    card('robust-k1', 'R: three ways to talk to the user', 'message() informs, warning() alerts and goes on, stop() ends with an error'),
    card('robust-k2', 'R: run code and return NA if it fails', 'tryCatch(code, error = function(e) NA)'),
    card('robust-k3', 'R: pipe into an argument that is not the first', 'df |> lm(y ~ x, data = _)'),
    card('robust-k6', 'R: random numbers, and the NumPy match', 'runif(5), rnorm(5), sample(x, 2)\nrng.random(5), rng.normal(size=5), rng.choice(x, 2, replace=False)'),
    card('robust-k4', 'Python: better than print for progress', 'import logging; logging.info("..."). You can set the level and write to a file.'),
    oral('robust-k5', 'What does "fail early" mean?', 'Check the inputs at the start and stop with a clear message. The error then shows up where the mistake is, not far away in a strange result.'),
  ],
}

export const stringr2: Lesson = {
  id: 'stringr2', title: 'Cut, pad and combine', blurb: 'str_sub, str_match, unite, dates', lang: 'r',
  steps: [
    idea('By position or by pattern', 'Count characters, or describe what you want.', {
      lang: 'r', code: 'str_length("abc")                  # 3, length() would say 1\nstr_sub("2026-11", 1, 4)           # "2026"; -2, -1 for the last two\nstr_pad("7", 3, pad = "0")         # "007"\nstr_trunc("a long title", 8)       # cut with dots\nstr_split_1("a;b;c", ";")          # one text to a vector\nstr_c("a", 1:3, sep = "_")         # paste() in base R\nstr_flatten(c("a", "b"), ", ")     # vector to one text\nstr_match("Ana: 34", "(\\\\w+): (\\\\d+)")   # whole match + groups', data: 'library(stringr)',
      why: 'Pad ids with zeros and they sort properly: "02" comes before "10".', alt: 'Python: s[:4], "7".zfill(3), s.split(";"), ", ".join(xs), re.search(...).groups().',
      hood: 'str_match gives a matrix: column 1 is the whole match, column 2 the first bracket. Base R: nchar, substr, paste, sprintf, gsub, grepl.',
    }),
    predict('stringr2-p1', 'r', 'What does this return?', 'length("penguin")', ['7', '1'], 1, 'One text is a vector of length 1. Use str_length() or nchar() for letters.'),
    code('stringr2-c1', 'r', 'Turn the numbers in `n` into ids like "LU-007". Store in `id`. Then store in `back` the numbers again, cut out of `id` with `str_sub()`.', {
      setup: 'library(stringr)\nn <- c(7, 42, 115)', start: 'id <- \nback <- ', sol: 'id <- str_c("LU-", str_pad(n, 3, pad = "0"))\nback <- as.numeric(str_sub(id, -3))', tests: ['id', 'back'],
      walk: ['`str_pad(n, 3, pad = "0")` fills up on the left to width 3.', '`str_c` puts "LU-" in front of each one.', '`str_sub(id, -3)` starts at the third character from the end.', '`as.numeric("007")` is 7.'],
      ask: [['Which base R call does the same?', ['sprintf("LU-%03d", as.integer(n))', 'paste("LU", n)'], 0, '%03d: whole number, width 3, filled with zeros. Python: f"LU-{n:03d}".'], ['What does paste0 do differently from paste?', ['No space in between', 'Only takes numbers'], 0, 'paste puts a space between the parts unless you set sep.']],
      hints: ['str_pad(n, 3, pad = "0")', 'str_sub(id, -3) takes the last three.'], why: 'Fixed width makes ids easy to sort and to cut.',
    }),
    idea('Groups in the replacement', 'A backreference brings a group back: \\1 is the first bracket.', {
      lang: 'r', code: 'str_replace("03/11/2026", "(\\\\d+)/(\\\\d+)/(\\\\d+)", "\\\\3-\\\\2-\\\\1")\nstr_subset(c("teacher", "ball", "sun"), "(.)\\\\1")   # a doubled letter\nstr_view(c("teacher", "ball", "chat"), "ch")   # shows the match\nstr_locate("banana", "an")       # start 2, end 3\nstr_locate_all("banana", "an")   # all of them\nstr_extract("Ana: 34", "(\\\\w+): (\\\\d+)", group = 2)\nstr_detect("v1.2", r"(\\d\\.\\d)")  # raw text: no double backslashes', data: 'library(stringr)',
      why: 'You can rearrange text without cutting it apart first.', alt: 'Python: re.sub(r"(\\d+)/(\\d+)", r"\\2-\\1", s).', hood: 'In a normal R text, "\\\\d" is written with two backslashes because the text itself uses up one.',
    }),
    code('stringr2-c2', 'r', 'Names look like "Curie, Marie". Turn them into "Marie Curie" in `out`. Then keep in `dbl` those of `out` with a doubled letter, such as "nn".', {
      setup: 'library(stringr)\nx <- c("Curie, Marie", "Goodall, Jane", "Lovelace, Ada")', start: 'out <- \ndbl <- ', sol: 'out <- str_replace(x, "(\\\\w+), (\\\\w+)", "\\\\2 \\\\1")\ndbl <- str_subset(out, "(.)\\\\1")', tests: ['out', 'dbl'],
      walk: ['Group 1 is the family name, group 2 the first name.', '`"\\\\2 \\\\1"` writes them back the other way round.', '`(.)\\\\1` means: any character, then the same one again.', 'Goodall has "oo" and "ll".'],
      ask: [['Which function returns the groups as columns?', ['str_match', 'str_detect', 'str_count'], 0, 'Or tidyr\'s separate_wider_regex inside a data frame.'], ['What does (\\\\w+) miss in "van Gogh, Vincent"?', ['Nothing', 'The "van "'], 1, '\\w does not match a space. "(.+), (.+)" would take everything before and after the comma.']],
      hints: ['Two groups around a comma and a space.', 'In the replacement, "\\\\2 \\\\1".'], why: 'Remember with brackets, write back with numbers.',
    }),
    idea('Text helpers in a table', 'Join columns, fill in missing combinations, read dates.', {
      lang: 'r', code: 'unite(tibble(land = "LU", year = 2026), "code", land, year, sep = "-")\nseparate_wider_position(tibble(code = "LU042"), code, c(land = 2, nr = 3))\nseparate_wider_regex(tibble(x = "Ana: 34"), x, c(name = "\\\\w+", ": ", age = "\\\\d+"))\n\nsales <- tibble(shop = c("A", "A", "B"), day = c(1, 2, 1), n = c(3, 5, 2))\ncomplete(sales, shop, day, fill = list(n = 0))   # every pair\nreplace_na(tibble(note = c("ok", NA)), list(note = "none"))\nlubridate::dmy("03/11/2026")', data: 'library(tidyr)',
      why: 'complete() makes hidden gaps visible: a day without sales gets a row with 0.', alt: 'mutate(code = str_c(land, "-", year)) instead of unite.', hood: 'dmy, mdy, ymd: the letters say the order. They accept many separators.',
    }),
    code('stringr2-c3', 'r', 'In `log`, make `day` a real date, add a row with n = 0 for each missing shop and day combination, and sort by shop, then day. Store in `out`.', {
      setup: 'library(dplyr)\nlibrary(tidyr)\nlibrary(lubridate)\nlog <- tibble(shop = c("Aldo", "Aldo", "Bix"), day = c("02/11/2026", "01/11/2026", "02/11/2026"), n = c(5, 3, 8))', start: 'out <- log |>\n  ', sol: 'out <- log |>\n  mutate(day = dmy(day)) |>\n  complete(shop, day, fill = list(n = 0)) |>\n  arrange(shop, day)', tests: ['out$shop', 'format(out$day)', 'out$n'], must: ['complete'],
      walk: ['`dmy(day)` reads day, month, year and gives dates.', '`complete(shop, day)` builds all 2 × 2 combinations.', '`fill = list(n = 0)` sets the value for new rows.', 'Bix on 1 November now has a row.'],
      ask: [['Average per day for Bix before and after complete?', ['8 and 4', '8 and 8'], 0, 'Missing rows make averages too high. A day without sales is also a day.'], ['When would 0 be wrong?', ['When the shop was closed or nobody counted', 'Never'], 0, 'Then NA is the honest value.']],
      hints: ['mutate(day = dmy(day)) first.', 'complete(shop, day, fill = list(n = 0))'], why: 'Rows that are not there are the easiest mistake to miss.', boss: true,
    }),
  ],
  cards: [
    card('stringr2-k1', 'R: number of letters in a text', 'str_length(x) or nchar(x). length(x) counts elements.'),
    card('stringr2-k2', 'R: 7 to "007"', 'str_pad(7, 3, pad = "0") or sprintf("%03d", 7L)'),
    card('stringr2-k3', 'Regex: a doubled letter', '(.)\\1. In an R text: "(.)\\\\1"'),
    card('stringr2-k4', 'tidyr: add rows for missing combinations', 'complete(a, b, fill = list(n = 0))'),
    card('stringr2-k6', 'R base: upper case, trim, find, replace', 'toupper(x), trimws(x), grepl(p, x), gsub(p, new, x)'),
    card('stringr2-k7', 'Python: starts with, pad to the right, reuse a pattern', 's.startswith("a"), s.ljust(10), pat = re.compile(r"\\d+")'),
    card('stringr2-k5', 'R: "03/11/2026" (day first) to a date', 'lubridate::dmy(x)'),
  ],
}

export const chem: Lesson = {
  id: 'chem', title: 'Molecules as text', blurb: 'SMILES, formulas, regex and pandas', lang: 'py',
  steps: [
    idea('SMILES: a molecule in one line', 'Walk along the atoms and write down what you see.', {
      lang: 'py', code: '"CCO"                        # ethanol, hydrogens are left out\n"C=C", "C#N"                 # double bond, triple bond\n"CC(=O)O"                    # brackets: a branch. Acetic acid\n"c1ccccc1"                   # small letters: aromatic ring, 1 opens and closes\n"C[C@H](N)C(=O)O"            # @: direction in space\nsalt = "[Na+].[Cl-]"         # dot: separate parts, as in a salt\nsalt.split(".")',
      why: 'Text is easy to store, search and compare. So chemistry becomes string work.', alt: 'InChI is stricter. RDKit is the Python package for real chemistry.',
      hood: 'One molecule can have many valid SMILES. Programs agree on one by making it "canonical". Plain versions leave out the 3D marks.',
    }),
    predict('chem-p1', 'py', 'How many carbon atoms does "CC(=O)Cl" have?', '', ['1', '2', '3'], 1, 'Two C. Cl is chlorine, one atom with two letters. Counting the letter "C" would give 3.'),
    code('chem-c1', 'py', 'Write `features(smiles)`: a dict with True/False for `triple` (#), `salt` (a dot) and `stereo` (@, / or \\).', {
      start: 'def features(smiles):\n    ', sol: 'def features(smiles):\n    return {\n        "triple": "#" in smiles,\n        "salt": "." in smiles,\n        "stereo": any(ch in smiles for ch in "@/\\\\"),\n    }', tests: ['features("CC#N")', 'features("[Na+].[O-]C(=O)C")', 'features("F/C=C/F")', 'features("C[C@H](N)O")', 'features("CCO")'],
      walk: ['`"#" in smiles` is all you need for one fixed character. No regex.', 'The dot separates parts. With `in` it is just a dot, in a regex it would need a backslash.', '`any(...)` is True as soon as one of the three signs appears.', 'In a Python string, a backslash is written as two.'],
      ask: [['What does re.search(".", "CCO") find?', ['Nothing', 'The first character'], 1, 'In a regex the dot means "any character". Use r"\\." or a plain in.'], ['You run "stereo" on the simplified column without 3D marks. What do you find?', ['The same number', 'None'], 1, 'The information was removed. Always ask which version a column holds.']],
      hints: ['"#" in smiles gives True or False.', 'any(ch in smiles for ch in "@/\\\\")'], why: 'Use the simplest tool that works. Regex is for shapes, in is for fixed text.',
    }),
    code('chem-c2', 'py', 'Write `atoms(smiles)`: a dict with the count of each element, hydrogens ignored. Two-letter elements here are Cl and Br. Small letters (c, n, o, s) are the same element in a ring. No square brackets in this one.', {
      start: 'import re\nfrom collections import Counter\n\ndef atoms(smiles):\n    ', sol: 'import re\nfrom collections import Counter\n\ndef atoms(smiles):\n    found = re.findall(r"Cl|Br|[BCNOPSFI]|[cnos]", smiles)\n    return dict(Counter(a.capitalize() for a in found))', tests: ['atoms("CC(=O)Oc1ccccc1C(=O)O")', 'atoms("ClCCBr")', 'atoms("CN1C=NC2=C1C(=O)N(C(=O)N2C)C")'],
      walk: ['The alternatives are tried from left to right, so `Cl|Br` must come before `C` and `B`.', 'Digits, brackets and bonds do not match and are skipped.', '`capitalize()` turns the ring atom c into C, and leaves Cl as it is.', 'Aspirin gives 9 C and 4 O. That fits C9H8O4.'],
      ask: [['What goes wrong with [BCNOPSFI]|Cl|Br?', ['Cl is read as C, and the l is skipped', 'Nothing'], 0, 'Put the longer option first. This holds for every regex with |.'], ['How would you check your function?', ['Compare with known formulas, such as caffeine C8H10N4O2', 'Read the code twice'], 0, 'A case with a known answer beats any amount of staring.']],
      hints: ['findall with alternatives. Longest first: Cl|Br|...', 'Counter(a.capitalize() for a in found)'], why: 'Cut the text into pieces first, then count. Compilers begin the same way.',
    }),
    code('chem-c3', 'py', 'Write `weight(formula)` for formulas such as "C8H10N4O2". Use `mass` and round to 2 digits. No number after an element means 1.', {
      setup: 'mass = {"H": 1.008, "C": 12.011, "N": 14.007, "O": 15.999, "Cl": 35.45}', start: 'import re\n\ndef weight(formula):\n    ', sol: 'import re\n\ndef weight(formula):\n    parts = re.findall(r"([A-Z][a-z]?)(\\d*)", formula)\n    return round(sum(mass[el] * int(n or 1) for el, n in parts), 2)', tests: ['weight("H2O")', 'weight("C8H10N4O2")', 'weight("CH3Cl")'],
      walk: ['`[A-Z][a-z]?` is a capital letter, perhaps followed by a small one.', '`(\\d*)` takes the digits, or an empty text.', '`int(n or 1)`: an empty text counts as False, so 1 is used.', 'Multiply by the mass and add up.'],
      ask: [['What happens with an element that is not in mass?', ['It is skipped', 'KeyError'], 1, 'Good. With .get(el, 0) you would get a wrong weight without noticing.'], ['Why \\d* and not \\d+?', ['\\d+ would miss elements without a number', 'No difference'], 0, '* allows zero digits, + needs at least one.']],
      hints: ['Two groups: the element and the number.', 'int(n or 1) handles the missing number.'], why: 'One pattern, two groups: findall hands you the pairs.',
    }),
    code('chem-c4', 'py', 'In `df`, find for each `use` how many compounds there are (`n`) and what **share** contains fluorine (`fluor`). Iron is [Fe], so do not count that. Sort by fluor, highest first. Store in `out`, with use as a normal column.', {
      setup: 'import pandas as pd\ndf = pd.DataFrame({\n    "use": ["drug", "drug", "pesticide", "pesticide", "pesticide", "pigment"],\n    "smiles": ["CC(=O)Oc1ccccc1", "Fc1ccccc1", "FC(F)(F)c1ccccc1", "CCO", "FCC", "[Fe+2].[O-2]"],\n})', start: 'out = ', sol: 'out = (df.assign(f=df["smiles"].str.contains(r"F(?!e)", regex=True))\n       .groupby("use", as_index=False)\n       .agg(n=("f", "size"), fluor=("f", "mean"))\n       .sort_values("fluor", ascending=False))', tests: ['out'],
      walk: ['`F(?!e)` is an F that is not followed by e.', '`str.contains` gives True or False for each row.', 'The mean of True and False is the share.', 'Named agg gives both columns at once, then sort.'],
      ask: [['Why is mean the right function for a share?', ['True counts as 1, so the mean is trues divided by rows', 'It is not'], 0, 'Works in R too: mean(str_detect(...)).'], ['What would count instead of size do here?', ['The same, because nothing is missing', 'Error'], 0, 'They differ only when there are missing values.']],
      hints: ['str.contains(r"F(?!e)") gives a True/False column.', 'agg(n=("f", "size"), fluor=("f", "mean"))'], why: 'Regex makes a True/False column, groupby does the rest.', boss: true,
    }),
  ],
  cards: [
    card('chem-k1', 'SMILES: what do #, . and @ mean?', '# triple bond, . separate parts (often a salt), @ direction in space'),
    card('chem-k2', 'Regex with |: Cl or C first?', 'The longer one first: Cl|C. The first match wins.'),
    card('chem-k3', 'Share of rows that match a pattern, pandas and R', 'df["x"].str.contains(p).mean()\nmean(str_detect(x, p))'),
    oral('chem-k4', 'Why is counting the letter C in a SMILES the wrong way to count carbon?', 'Cl also contains a C, and ring carbons are written as a small c. You have to cut the text into atoms first, with two-letter elements before one-letter ones.'),
  ],
}

export const markdown: Lesson = {
  id: 'markdown', title: 'Markdown and Quarto', blurb: 'headings, chunks, equations, citations', lang: 'r',
  steps: [
    idea('Markdown is plain text with small signs', 'Readable as it is, pretty when rendered.', {
      lang: 'r', code: '# # Title          one hash per level\n# **bold**  *italic*  `code`\n# - item           1. numbered\n# [text](https://example.org)\n# ![Caption](img/plot.png)\n# > a quote\n# | a | b |        a table\n# |---|---|\n# | 1 | 2 |\n# Text with a note.^[The note itself.]',
      why: 'It works in any editor, and Git can show every change line by line.', alt: 'Word files: Git only sees that "something changed".', hood: 'Quarto runs the code, writes a Markdown file, and pandoc turns it into HTML, PDF or Word.',
    }),
    predict('markdown-p1', 'r', 'What is the difference between a link and an image in Markdown?', '', ['The image starts with !', 'The image uses curly brackets', 'There is none'], 0, '[text](address) links. ![text](address) shows the image.'),
    idea('Chunks, options, inline results', 'Text with numbers that can never be out of date.', {
      lang: 'r', code: '# ```{r}\n# #| label: fig-mass\n# #| echo: false\n# #| fig-cap: "Body mass by species"\n# #| fig-width: 6\n# ggplot(...)\n# ```\n#\n# We measured `r nrow(penguins)` birds, see @fig-mass.\n#\n# Inline equation: $\\bar{x} = \\frac{1}{n}\\sum x_i$\n# On its own line:  $$ y = a + bx $$',
      why: 'Type a number by hand, and it is wrong as soon as the data changes.', alt: 'In a Python document: {python} chunks and `{python} len(df)` inline.',
      hood: 'echo: false hides the code, eval: false does not run it, include: false runs it and shows nothing.',
    }),
    predict('markdown-p2', 'r', 'The chunk loads packages. It should run, but show neither code nor output. Which option?', '', ['echo: false', 'eval: false', 'include: false'], 2, 'echo: false would still show messages. eval: false would not load anything.'),
        idea('R and Python in one document', 'The reticulate package carries values between the two languages.', {
          lang: 'r', code: '# ```{r}\n# library(reticulate)\n# x <- c(1, 2, 3)\n# ```\n#\n# ```{python}\n# y = [v * 2 for v in r.x]     # r.  reads from R\n# ```\n#\n# ```{r}\n# mean(py$y)                   # py$ reads from Python\n# ```\n#\n# ---\n# format:\n#   html: default      no extra software\n#   revealjs: default  slides\n#   pdf: default       needs LaTeX\n#   docx: default\n# ---', why: 'Compute in NumPy, plot in ggplot2. The NumPy exercise of the course works this way.', alt: 'Python only: Quarto uses Jupyter to run the chunks. With R chunks it uses knitr.', hood: 'Vectors become lists, data frames become pandas tables, and back again. The look of citations comes from a .csl file.', still: true,
        }),
    idea('Citations', 'Keep references in a .bib file and cite by key.', {
      lang: 'r', code: '# ---\n# bibliography: refs.bib\n# ---\n# Tidy data has three rules [@wickham2014].\n#\n# refs.bib:\n# @article{wickham2014,\n#   title = {Tidy Data}, author = {Wickham, Hadley},\n#   journal = {Journal of Statistical Software}, year = {2014}\n# }',
      why: 'The reference list builds itself and only holds what you cite.', alt: 'Zotero can fill the .bib file for you.', hood: '[@key] puts it in brackets. @key alone puts the name in the sentence.',
    }),
    predict('markdown-p3', 'r', 'Rendering stops with "object df not found", but the chunk works when you run it by hand. What do you do?', '', ['Restart R and run all chunks from the top', 'Render again', 'Set eval: false'], 0, 'df lives in your session, not in the document. Restarting shows you which step is missing.'),
  ],
  cards: [
    card('markdown-k1', 'Quarto: hide code but show the result', '#| echo: false'),
    card('markdown-k2', 'Quarto: use a computed number in a sentence', '`r nrow(df)` in R, `{python} len(df)` in Python'),
    card('markdown-k3', 'Markdown: link and image', '[text](url) and ![caption](file.png)'),
    card('markdown-k4', 'Quarto: cite a paper from refs.bib', '[@key], with bibliography: refs.bib in the header'),
    oral('markdown-k5', 'Why write a report in Quarto and not copy plots into Word?', 'Code, numbers and text are in one file. New data means rendering again, with no copying. Others can see how each number was made.'),
  ],
}

export const workspace: Lesson = {
  id: 'workspace', title: 'Work like a pro', blurb: 'folders, names, backups, getting help', lang: 'py',
  steps: [
    idea('One project, one folder', 'Open the folder in Positron. Every path starts there.', {
      code: '# penguins/\n#   data/        raw files, never edit by hand\n#   R/ or src/   functions\n#   output/      can be deleted and rebuilt\n#   report.qmd\n#   README.md    what is this, how do I run it?\n#   .gitignore',
      why: 'Move the folder to another laptop and it still works.', alt: 'setwd() and os.chdir() tie the script to your computer.', hood: 'Positron has an editor, a console, a variables pane and a plots pane. Start fresh often: an empty session shows what your script forgot.',
    }),
        idea('Positron: four areas', 'A folder is the project. Open the folder, and all paths start there.', {
          code: '# Left      Explorer, Search, Source Control, Packages\n# Centre    the editor, usually your .qmd\n# Bottom    Console (R or Python), Terminal\n# Right     Variables, Session, History, Plots\n#\n# Ctrl+Shift+P    Command Palette: every command by name\n# Ctrl+Enter      run this line\n# Ctrl+Shift+M    the pipe |>\n# Ctrl+Shift+I    a new chunk', why: 'No .Rproj file is needed. Positron starts with an empty session and never saves .RData, so old objects cannot hide a mistake.', alt: 'Cleaning up with rm(list = ls()) is no restart: packages and options stay loaded. Restart the session instead.', hood: 'The Console talks to R or Python. The Terminal talks to your computer: git, quarto and uv go there.', still: true,
        }),
    predict('workspace-p1', 'py', 'Which comment helps the most?', '', ['# add 1 to i', '# Sensor 3 was broken in May, so we drop it', '# loop'], 1, 'The code already says what it does. A comment should say why.'),
    idea('Code that people can read', 'Good names save comments.', {
      code: '# x2, tmp, data_final_v3     what is this?\n# mean_mass_kg               says what and in which unit\n# is_adult                   sounds like yes or no\n# drop_missing()             functions are verbs\n\n# Copied it three times? Write a function.',
      why: 'You read code far more often than you write it. Mostly your own, in three months.', alt: 'Let a formatter fix the spacing: air for R, ruff for Python.', hood: 'Both languages like snake_case. Python uses CamelCase for classes, R does not care.',
    }),
    predict('workspace-p2', 'py', 'What does the 3-2-1 rule say?', '', ['3 copies, 2 kinds of storage, 1 somewhere else', '3 backups per day', '3 people, 2 laptops, 1 server'], 0, 'One copy in another place survives fire and theft. And a backup you have never restored is only a hope.'),
    predict('workspace-p3', 'py', 'Is a synced folder (OneDrive, Dropbox) enough as your only backup?', '', ['Yes', 'No, a deleted file is deleted everywhere'], 1, 'It is a good copy in another place. But add one more on a second medium, such as an external disk. Keep code in Git as well.'),
    idea('Stuck? Three steps', 'Read, reproduce, reduce.', {
      code: '# 1. Read the whole error. Last line in Python, first in R.\n# 2. Make it happen again in a fresh session.\n# 3. Cut away code until only the bug is left.\n#\n# Then explain it to a rubber duck, line by line.\n# Still stuck? Ask with: the small example, the error,\n# what you expected, your versions (sessionInfo()).',
      why: 'Half of all questions solve themselves while you write the example.', alt: '?function in R, help(function) in Python. breakpoint() and browser() stop in the middle of a running function.', hood: 'In R, the reprex package turns your example into something you can paste anywhere.',
    }),
    predict('workspace-p4', 'py', 'An AI assistant gives you this to find duplicates. What is wrong?', 'def has_duplicates(xs):\n    return len(set(xs)) < len(xs)\n\nhas_duplicates(["a", "b", "a"])\nhas_duplicates([{"a": 1}, {"a": 1}])', ['Error for a list of dicts', 'It changes the list', 'Nothing, it always works'], 0, 'A set only takes items that cannot change. Dicts and lists raise a TypeError. Then collect what you have seen in a list instead. R has the same kind of trap: duplicated() on a list looks at the values, not at the names. Always try odd input.'),
        idea('Search first, then ask the oracle', 'Define the problem. Try it yourself. Only then ask someone who knows.', {
          code: '# pandas read_csv -excel                    leave a word out\n# site:stackoverflow.com r dplyr mutate     one website only\n#\n# Good: key words, the language, the package,\n#       the core of the error message\n# Bad:  your folder names, full sentences', why: 'Course rule: solve the exercises without generative AI, from the lecture material. In projects, outside help is fine if you add the link or prompt as a comment.', alt: 'Official help pages first. Old R answers on forums are often out of date.', hood: 'AI answers sound sure, also when they are wrong. Test them with odd input: empty, missing, doubles.', still: true,
        }),
  ],
  cards: [
    card('workspace-k1', 'What is the 3-2-1 rule?', '3 copies of your data, on 2 kinds of storage, 1 of them in another place'),
    card('workspace-k2', 'What belongs in a good question to others?', 'A small example that fails, the full error, what you expected, and your versions'),
    card('workspace-k3', 'What should a comment say?', 'Why, not what'),
    oral('workspace-k4', 'How can you use an AI assistant and still learn?', 'Try it yourself first. Then ask for a hint or an explanation, not the solution. Run and test what you get, rewrite it from memory, and say where you used it.'),
    oral('workspace-k5', 'Show me how you find a bug.', 'I read the error, reproduce it in a fresh session, and cut the code down until only the bug is left. Then I print the values and types, change one thing at a time, and add a check so it cannot come back.'),
        card('workspace-k9', 'What is CRISP-DM?', 'The most used plan for data science projects: understand the goal and the data, prepare the data, model, evaluate, deploy. You go round it several times, not once.'),
      ],
}

export const packages: Lesson = {
  id: 'packages', title: 'Packages', blurb: 'CRAN, Bioconductor, pip, conda, uv', lang: 'r',
  steps: [
    idea('Where packages live', 'A package is code, help pages and a list of what it needs.', {
      lang: 'r', code: 'install.packages("dplyr")                  # CRAN\nBiocManager::install("DESeq2")            # Bioconductor, biology\npak::pak("tidyverse/dplyr")               # GitHub; pak handles all three\npak::pkg_deps_tree("dplyr")               # what it needs\n\n# Python, terminal\n# pip install pandas         from PyPI\n# conda install pandas       also non-Python software\n# uv add pandas              writes it into your project', still: true,
      why: 'CRAN checks every package. GitHub does not, but it is newer.', alt: 'pixi and conda can manage R, Python and system tools together.', hood: 'DESCRIPTION is the fact sheet of an R package, pyproject.toml that of a Python one. Some packages also need system libraries.',
    }),
    predict('packages-p1', 'r', 'After library(dplyr) and then library(MASS), select() suddenly fails. Why?', '', ['MASS also has a select(), and it was loaded last', 'dplyr was unloaded', 'A typo'], 0, 'The last one loaded wins. Write dplyr::select(), or use the conflicted package.'),
        idea('The words, and version numbers', 'Five words the examiner may ask for.', {
          lang: 'r', code: '# module       one .py file\n# package      a folder of modules, the thing you install\n# library      R: the folder where packages live\n# dependency   a package that another package needs\n# namespace    the names a package brings: dplyr::filter, np.mean\n#\n# version 2.4.1\n#         2      major: may break your code\n#           4    minor: new functions\n#             1  patch: bug fixes\n#\n# pip install scikit-learn     the name to install ...\n# import sklearn               ... is not always the name to import', why: 'library("dplyr") in R takes a package out of the library. The package is not the library.', alt: 'Development versions: remotes::install_github or pak in R, pip install git+https://... in Python.', hood: 'Fast packages wrap compiled code, such as C. CRAN and PyPI often hold a ready-made build (a binary or wheel). Otherwise your computer has to compile it.', still: true,
        }),
    idea('Importing in Python', 'Keep the module name, so you can see where a function comes from.', {
      lang: 'py', code: 'import numpy as np              # usual short name\nfrom collections import Counter  # one thing\nfrom math import sqrt           # now without a prefix\nsqrt(16)\n\nm = [[1, 2], [3, 4]]\nnp.sum(m)     # NumPy\'s: 10\nsum(m)        # Python\'s own: TypeError, it adds lists\nlen(dir(np))  # how many names NumPy brings\nimport sklearnn   # ModuleNotFoundError: typo, or not installed',
      why: 'Conflicts are rare in Python, because names stay behind their module.', alt: 'R loads all names at once with library(). pkg::fun() is the explicit way.', hood: 'An import runs the module once. After that Python uses the copy in memory.',
    }),
    predict('packages-p2', 'r', 'Your project needs pandas 3, another one pandas 2. What do you do?', '', ['Install both globally', 'One virtual environment per project', 'Always use the older one'], 1, 'uv creates a .venv for each project. uv.lock remembers the exact versions. In R, renv does that job.'),
    predict('packages-p3', 'r', 'What belongs into Git?', '', ['.venv/', 'pyproject.toml and uv.lock', 'Both'], 1, 'The recipe, not the meal. uv sync rebuilds the rest.'),
    predict('packages-p4', 'r', 'Which message means the code did NOT finish?', '', ['Message', 'Warning', 'Error'], 2, 'A message informs. A warning says "look at this", but goes on. An error stops.'),
  ],
  cards: [
    card('packages-k1', 'R: CRAN, Bioconductor, GitHub: how do you install from each?', 'install.packages(), BiocManager::install(), pak::pak("owner/repo"). pak can do all three.'),
    card('packages-k2', 'Python: pip vs uv vs conda', 'pip installs. uv does it faster and also manages project, versions and Python. conda can also install non-Python software.'),
    card('packages-k3', 'R: two packages have the same function. What now?', 'package::function(), or the conflicted package'),
    oral('packages-k4', 'Why does each project need its own environment?', 'Projects need different versions. Separate environments do not disturb each other, and a lock file lets others rebuild exactly the same one.'),
        card('packages-k9', 'Version 2.4.1: what do the numbers say?', 'major.minor.patch. A new major may break your code, a minor adds functions, a patch fixes bugs.'),
      ],
}
