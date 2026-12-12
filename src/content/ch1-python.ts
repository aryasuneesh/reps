import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

export const ch1: Chapter = {
  id: 'python', title: 'Python, for real this time', tone: 'a', exam: true,
  lessons: [
    {
      id: 'names', title: 'Names and copies', blurb: 'Why changing b also changes a', lang: 'py',
      steps: [
        idea('A name is a label, not a box', 'b = a does not copy the list. It puts a second label on the same one.', {
          lang: 'py', scene: S.alias, code: 'b = a          # same list\nc = a.copy()   # new list',
          why: 'Copying big data on every = would be slow, so Python shares.',
          alt: 'a[:] and list(a) also copy. copy.deepcopy(a) also copies the lists inside.',
          hood: 'Each object has an id. a is b asks "same object?". a == b asks "same content?".',
        }),
        predict('names-p1', 'py', 'What does this print?', 'a = [1, 2]\nb = a\nb = b + [3]\nprint(a)', ['[1, 2]', '[1, 2, 3]', 'Error'], 0, 'b + [3] builds a new list and moves the label b to it. The list behind a is untouched. Compare with b.append(3), which changes the shared list.'),
        code('names-c1', 'py', 'Write `add_bonus(scores)`. Return a **new** list with 10 added at the end. The original list must stay unchanged.', {
          start: 'def add_bonus(scores):\n    ', sol: 'def add_bonus(scores):\n    return scores + [10]',
          tests: ['add_bonus([1, 2])', '(lambda s: (add_bonus(s), s))([5])'],
          hints: ['append changes the list you were given. You need a new one.', 'list + list builds a new list.'],
          why: '+ builds a new list. A function that leaves its input alone is easier to trust.',
        }),
        idea('Shallow copies share the inside', 'copy() only copies the outer list. Lists inside it are still shared.', {
          lang: 'py', code: 'import copy\ngrid = [[0, 0], [0, 0]]\nsoft = grid.copy()\nsoft[0][0] = 9      # grid changes too\nhard = copy.deepcopy(grid)  # fully separate',
          why: 'Use deepcopy for nested lists you plan to edit.', alt: '[row[:] for row in grid] does the same for a simple grid, and it is faster.',
        }),
        code('names-c2', 'py', 'This should make a 3 × 3 grid with one X in the top left. Instead every row gets an X. Fix it.', {
          start: 'grid = [["."] * 3] * 3\ngrid[0][0] = "X"', sol: 'grid = [["."] * 3 for _ in range(3)]\ngrid[0][0] = "X"', tests: ['grid'],
          hints: ['[row] * 3 gives three labels for one row.', 'Build a fresh row each time with a comprehension.'],
          why: 'The comprehension runs ["."] * 3 three times, so you get three separate rows.',
        }),
        code('names-c3', 'py', 'Classic trap: the default list is created once and then shared between calls. Fix `collect` so every call without a bag starts empty.', {
          start: 'def collect(item, bag=[]):\n    bag.append(item)\n    return bag', sol: 'def collect(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag',
          tests: ['(collect(1), collect(2))[1]', 'collect(3, [0])'],
          hints: ['Use None as the default.', 'Inside: if bag is None, make a new list.'],
          why: 'Defaults are evaluated once, when Python reads the def line. None is safe because nobody can change it.', boss: true,
        }),
      ],
      cards: [
        card('names-k1', 'b = a, then b.append(4). Is a changed?', 'Yes. Both names point to the same list.'),
        card('names-k2', 'When do you need copy.deepcopy()?', 'When the list holds other lists or dicts that you will change.'),
        oral('names-k3', 'Explain the difference between Python and R when you write y = x and then change y.', 'Python: both names share one object, so x changes too (for mutable objects). R: y acts as a copy, so x stays as it was. R makes the real copy only at the moment you modify it.'),
      ],
    },
    {
      id: 'counting', title: 'Counting things', blurb: 'dict, get, defaultdict, Counter', lang: 'py',
      steps: [
        idea('A dict is a tally sheet', 'Key = the thing. Value = how often you saw it.', {
          lang: 'py', scene: S.counting, code: 'count = {}\nfor w in words:\n    count[w] = count.get(w, 0) + 1',
          why: 'Finding a key in a dict takes the same short time whether it has 10 or 10 million keys.',
          alt: 'Counter(words) does it in one go. defaultdict(int) starts every new key at 0.',
          hood: 'Python turns the key into a number (a hash) and jumps to that slot. That is why keys must be unchangeable: strings, numbers, tuples.',
        }),
        predict('counting-p1', 'py', 'What happens?', 'count = {}\ncount["tea"] += 1', ['count is {"tea": 1}', 'KeyError', 'count is {"tea": 0}'], 1, '+= reads the old value first. There is none yet. Use count.get("tea", 0) + 1, or a Counter.'),
        code('counting-c1', 'py', 'Write `tally(items)`. Return a dict of how often each item appears. No imports.', {
          start: 'def tally(items):\n    ', sol: 'def tally(items):\n    count = {}\n    for x in items:\n        count[x] = count.get(x, 0) + 1\n    return count',
          tests: ['tally(["a", "b", "a"])', 'tally([])', 'tally("banana")'], ban: ['import'],
          hints: ['Start with an empty dict and loop.', 'count.get(x, 0) gives 0 when x is new.'], why: 'get with a default removes the "is it there yet?" check.',
        }),
        idea('Counter: the ready-made tally', 'From the collections module. Feed it anything you can loop over.', {
          lang: 'py', code: 'from collections import Counter\nc = Counter("banana")\nc["a"]            # 3\nc["z"]            # 0, no error\nc.most_common(2)  # [("a", 3), ("n", 2)]',
          why: 'You want the top few. most_common sorts for you.', alt: 'value_counts() when the data already sits in a pandas column.',
          hood: 'It is a dict. Two Counters can be added, subtracted and compared, which makes anagram checks one line.',
        }),
        code('counting-c2', 'py', 'Return the 2 most common words in `text`, ignoring upper and lower case, as a list of (word, count). Store it in `top`.', {
          setup: 'text = "The tram is late the bus is full and The train left"', start: 'from collections import Counter\n\ntop = ', sol: 'from collections import Counter\ntop = Counter(text.lower().split()).most_common(2)', tests: ['top'],
          hints: ['lower() first, then split(). split gives a list, and lists have no lower().', 'Counter(...).most_common(2)'], why: 'Clean the whole string once, then split. Order matters: lower() lives on strings.',
        }),
        code('counting-c3', 'py', '`defaultdict(list)` starts each new key with an empty list. Group the words by first letter into `groups`.', {
          setup: 'words = ["ant", "bee", "ape", "bat", "cow"]', start: 'from collections import defaultdict\n\ngroups = defaultdict(list)\n', sol: 'from collections import defaultdict\ngroups = defaultdict(list)\nfor w in words:\n    groups[w[0]].append(w)', tests: ['dict(groups)'],
          hints: ['Loop over words. The key is w[0].', 'groups[key].append(w) just works, even for a new key.'], why: 'Counting uses int, grouping uses list. This is groupby by hand.',
        }),
        code('counting-c4', 'py', 'Write `is_anagram(a, b)`: True when both words use exactly the same letters. Ignore case and spaces.', {
          start: 'def is_anagram(a, b):\n    ', sol: 'from collections import Counter\ndef is_anagram(a, b):\n    clean = lambda s: Counter(s.lower().replace(" ", ""))\n    return clean(a) == clean(b)',
          tests: ['is_anagram("Listen", "Silent")', 'is_anagram("aab", "abb")', 'is_anagram("Dormitory", "dirty room")'],
          hints: ['Same letters, same number of times: compare two tallies.', 'Remove spaces with replace(" ", "").'], why: 'Comparing Counters is one pass over each word. Sorting both words also works but is slower on long text.', boss: true,
        }),
      ],
      cards: [
        card('counting-k1', 'Get a dict value, or 0 if the key is missing', 'd.get(key, 0)'),
        card('counting-k2', 'The 3 most common items in a list', 'Counter(items).most_common(3)'),
        card('counting-k3', 'A dict whose new keys start as an empty list', 'defaultdict(list), from collections'),
        oral('counting-k4', 'Why is "x in my_dict" fast and "x in my_list" slow?', 'A dict hashes the key and jumps to one slot: O(1). A list must be read item by item: O(n).'),
      ],
    },
    {
      id: 'slices', title: 'Walk, slice, reverse', blurb: 'slices, enumerate, zip', lang: 'py',
      steps: [
        idea('Slices: start, stop, step', 'The stop position is never included.', {
          lang: 'py', scene: S.slicing, code: 's[1:4]    # positions 1, 2, 3\ns[:3]     # first three\ns[-2:]    # last two\ns[::-1]   # reversed',
          why: 'A slice always gives a new list, so the original is safe.', alt: 's.reverse() flips the list itself and returns None. reversed(s) is for looping.',
          hood: 'Excluding the end makes lengths easy: s[a:b] has b - a items, and s[:k] + s[k:] is the whole list.',
        }),
        predict('slices-p1', 'py', 'What is x?', 'nums = [3, 1, 2]\nx = nums.sort()', ['[1, 2, 3]', 'None', '[3, 1, 2]'], 1, 'sort() changes nums itself and returns None. Use x = sorted(nums) when you want a new list. The same goes for append and reverse.'),
        code('slices-c1', 'py', 'Write `rotate(xs, k)`: move the first k items to the end. rotate([1,2,3,4], 1) gives [2,3,4,1].', {
          start: 'def rotate(xs, k):\n    ', sol: 'def rotate(xs, k):\n    k = k % len(xs) if xs else 0\n    return xs[k:] + xs[:k]', tests: ['rotate([1, 2, 3, 4], 1)', 'rotate([1, 2, 3], 5)', 'rotate([], 2)'],
          hints: ['Two slices glued together.', 'For k bigger than the list, use k % len(xs). Watch out for the empty list.'], why: 'No loop needed. % wraps k around, like a clock.',
        }),
        idea('enumerate and zip', 'enumerate gives position and item. zip walks two lists side by side.', {
          lang: 'py', code: 'for i, name in enumerate(names, start=1):\n    print(i, name)\n\nfor name, age in zip(names, ages):\n    print(name, age)',
          why: 'range(len(xs)) works, but you then index by hand, and that is where bugs live.', alt: 'zip(a, b, strict=True) raises an error when the lengths differ. Plain zip silently stops at the shorter one.',
          hood: 'Both are lazy: they hand out one pair at a time and never build a full list.',
        }),
        code('slices-c2', 'py', 'Build a dict `ages` from the two lists using zip.', {
          setup: 'names = ["Ana", "Ben", "Cleo"]\nyears = [34, 41, 25]', start: 'ages = ', sol: 'ages = dict(zip(names, years))', tests: ['ages'], must: ['zip'],
          hints: ['dict() accepts pairs.', 'zip makes the pairs.'], why: 'dict(zip(keys, values)) is worth knowing by heart.',
        }),
        code('slices-c3', 'py', 'Find every position where the value is higher than the one before it. Store the positions in `ups`.', {
          setup: 'temps = [12, 14, 13, 13, 17, 18, 9]', start: 'ups = []\n', sol: 'ups = [i for i in range(1, len(temps)) if temps[i] > temps[i - 1]]', tests: ['ups'],
          hints: ['Start at position 1. Position 0 has no neighbour before it.', 'Compare temps[i] with temps[i - 1].'], why: 'Neighbour comparison shows up everywhere: np.diff, pandas diff(), dplyr lag().',
        }),
        code('slices-c4', 'py', 'Write `count_neighbours(field, r, c)`: how many of the up to 8 cells around (r, c) are "o"? Do not count the cell itself.', {
          setup: 'field = ["o.o",\n         ".o.",\n         "..o"]', start: 'def count_neighbours(field, r, c):\n    ',
          sol: 'def count_neighbours(field, r, c):\n    n = 0\n    for i in range(r - 1, r + 2):\n        for j in range(c - 1, c + 2):\n            if (i, j) == (r, c):\n                continue\n            if 0 <= i < len(field) and 0 <= j < len(field[0]) and field[i][j] == "o":\n                n += 1\n    return n',
          tests: ['count_neighbours(field, 1, 1)', 'count_neighbours(field, 0, 0)', 'count_neighbours(field, 2, 2)'],
          hints: ['Two loops: r - 1 to r + 1, and the same for c.', 'Check 0 <= i < len(field). A negative index would silently wrap around.'], why: 'Negative indexes do not crash in Python, they read from the other side. So border checks are on you.', boss: true,
        }),
      ],
      cards: [
        card('slices-k1', 'Reverse a list into a new list', 'xs[::-1]'),
        card('slices-k2', 'sort() vs sorted()', 'sort() changes the list and returns None. sorted() returns a new list.'),
        card('slices-k3', 'Turn two lists into a dict', 'dict(zip(keys, values))'),
        card('slices-k4', 'Last three items of xs', 'xs[-3:]'),
      ],
    },
    {
      id: 'comprehend', title: 'One-line loops', blurb: 'comprehensions, key=, any, all', lang: 'py',
      steps: [
        idea('Comprehension: filter, then change', 'Read it in this order: for, if, then the front.', {
          lang: 'py', scene: S.comprehension, code: '[n * n for n in nums if n % 2 == 0]\n{w: len(w) for w in words}   # dict\n{w[0] for w in words}        # set',
          why: 'It says what you want, not how to build it.', alt: 'A normal loop when the body needs several steps. Readable wins.',
          hood: 'An if at the end filters. An if ... else at the front chooses a value: ["hi" if x else "lo" for x in xs].',
        }),
        code('comprehend-c1', 'py', 'Convert all masses from g to kg. Skip missing ones (None). Store in `kg`.', {
          setup: 'masses = [3750, None, 5200, 4100, None]', start: 'kg = ', sol: 'kg = [m / 1000 for m in masses if m is not None]', tests: ['kg'],
          hints: ['Filter with: if m is not None', 'A plain "if m" would also drop a real 0.'], why: 'is not None is the exact test for missing. "if m" drops 0 as well.',
        }),
        idea('key= tells sort what to look at', 'It scores each item. The sort uses the score, you get the item.', {
          lang: 'py', scene: S.sortKey, code: 'sorted(words, key=len)\nsorted(people, key=lambda p: p["age"], reverse=True)\nmax(words, key=len)',
          why: 'max and min accept key too. "The longest word" is max(words, key=len).', alt: 'Two rules at once: key=lambda p: (-p["age"], p["name"]).',
          hood: 'lambda is a tiny function without a name. Sorting is stable: ties keep their old order.',
        }),
        code('comprehend-c2', 'py', 'Sort `shops` by sales, highest first. Ties go alphabetically by name. Store in `ranked`.', {
          setup: 'shops = [("Bix", 7), ("Aldo", 9), ("Cora", 7), ("Duo", 12)]', start: 'ranked = ', sol: 'ranked = sorted(shops, key=lambda s: (-s[1], s[0]))', tests: ['ranked'],
          hints: ['The key can return a tuple: first rule, then tie-breaker.', 'A minus sign flips the order of numbers.'], why: 'Tuples are compared left to right, so one key holds both rules.',
        }),
        predict('comprehend-p1', 'py', 'What does this print?', 'nums = [2, 4, 5]\nprint(all(n % 2 == 0 for n in nums), any(n > 4 for n in nums))', ['True True', 'False True', 'False False'], 1, 'all needs every one to pass; 5 is odd. any needs just one; 5 is above 4. Both stop as soon as the answer is clear.'),
        code('comprehend-c3', 'py', 'Flatten `pages` into one list of all words longer than 3 letters, in order. Store in `long_words`.', {
          setup: 'pages = [["the", "river", "was"], ["cold", "and", "deep"]]', start: 'long_words = ', sol: 'long_words = [w for page in pages for w in page if len(w) > 3]', tests: ['long_words'],
          hints: ['Two for parts. Outer loop first.', '[w for page in pages for w in page if ...]'], why: 'The for parts read in the same order as nested loops.',
        }),
        code('comprehend-c4', 'py', 'Write `longest_run(xs)`: length of the longest stretch of equal neighbours. Try `itertools.groupby`, or a plain loop.', {
          start: 'def longest_run(xs):\n    ', sol: 'from itertools import groupby\ndef longest_run(xs):\n    return max((len(list(g)) for _, g in groupby(xs)), default=0)',
          tests: ['longest_run([1, 1, 2, 2, 2, 1])', 'longest_run("aabbbbc")', 'longest_run([])'],
          hints: ['groupby bundles equal neighbours: for value, group in groupby(xs).', 'max(..., default=0) covers the empty list.'], why: 'itertools.groupby only joins neighbours. For all equal items anywhere, sort first or use a dict.', boss: true,
        }),
      ],
      cards: [
        card('comprehend-k1', 'The longest word in words', 'max(words, key=len)'),
        card('comprehend-k2', 'Sort descending by age, then by name', 'sorted(people, key=lambda p: (-p.age, p.name))'),
        card('comprehend-k3', 'Flatten a list of lists', '[x for row in rows for x in row]'),
        card('comprehend-k4', 'Is at least one value missing?', 'any(x is None for x in xs)'),
      ],
    },
    {
      id: 'functions', title: 'Functions that hold up', blurb: 'defaults, errors, *args, generators', lang: 'py',
      steps: [
        idea('Guard first, then work', 'Reject bad input at the top. The rest can then stay simple.', {
          lang: 'py', code: 'def size_class(m, small=3500, large=4500):\n    """Label a body mass in grams."""\n    if m is None:\n        return "unknown"\n    if m < 0:\n        raise ValueError("mass must be >= 0")\n    if m < small:\n        return "small"\n    return "medium" if m < large else "large"',
          why: 'Missing has to come first. None < 3500 is a TypeError.', alt: 'raise for mistakes by the caller. return a label for normal odd cases.',
          hood: 'Without return, a function gives None. Forgetting return is the most common bug in live coding.',
        }),
        predict('functions-p1', 'py', 'What does this print?', 'def double(x):\n    x * 2\n\nprint(double(4))', ['8', 'None', 'Error'], 1, 'No return, so you get None. R would return 8 here, because R returns the last value by itself.'),
        code('functions-c1', 'py', 'Write `mean_of(xs, digits=2)`. Skip None, round to `digits`. Raise `ValueError` if nothing is left.', {
          start: 'def mean_of(xs, digits=2):\n    ', sol: 'def mean_of(xs, digits=2):\n    clean = [x for x in xs if x is not None]\n    if not clean:\n        raise ValueError("no values")\n    return round(sum(clean) / len(clean), digits)',
          setup: 'def raises(f, *a):\n    try:\n        f(*a)\n    except ValueError:\n        return "ValueError"\n    return "no error"',
          tests: ['mean_of([1, 2, None, 4])', 'mean_of([1, 2, 4], digits=0)', 'raises(mean_of, [None])'],
          hints: ['Build the clean list first.', 'if not clean: raise ValueError("...")'], why: '"if not clean" is True for an empty list. Dividing by len 0 would give a confusing error instead.',
        }),
        code('functions-c2', 'py', 'Handle a bad value with try / except. Turn `raw` into numbers, with None where it fails. Store in `nums`.', {
          setup: 'raw = ["3.5", "oops", "12", ""]', start: 'def to_num(s):\n    ', sol: 'def to_num(s):\n    try:\n        return float(s)\n    except ValueError:\n        return None\nnums = [to_num(s) for s in raw]', tests: ['nums'],
          hints: ['float("oops") raises ValueError.', 'try: return float(s)  except ValueError: return None'], why: 'Catch the one error you expect. A bare except also hides your typos.',
        }),
        code('functions-c3', 'py', 'Use `match` to turn a species into a code: Adelie → ADE, Gentoo → GEN, anything else → UNK. Write `code_of(name)`.', {
          start: 'def code_of(name):\n    match name:\n        ', sol: 'def code_of(name):\n    match name:\n        case "Adelie":\n            return "ADE"\n        case "Gentoo":\n            return "GEN"\n        case _:\n            return "UNK"', tests: ['code_of("Adelie")', 'code_of("Gentoo")', 'code_of("Emperor")'], must: ['match', 'case'],
          hints: ['case "Adelie": return "ADE"', 'case _: catches everything else.'], why: 'match is Python\'s switch. A dict with .get(name, "UNK") is the shorter cousin.',
        }),
        idea('Generators: one at a time', 'yield hands out a value and pauses. The next value is made only when asked.', {
          lang: 'py', code: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nlist(countdown(3))   # [3, 2, 1]\nsum(x * x for x in range(10**6))  # no big list',
          why: 'You can walk through a huge file without holding it in memory.', alt: 'A list when you need to go over the values more than once. A generator is used up after one pass.',
        }),
        code('functions-c4', 'py', 'Write a generator `chunks(xs, n)` that yields pieces of length n. The last piece may be shorter.', {
          start: 'def chunks(xs, n):\n    ', sol: 'def chunks(xs, n):\n    for i in range(0, len(xs), n):\n        yield xs[i:i + n]', tests: ['list(chunks([1, 2, 3, 4, 5], 2))', 'list(chunks("abcdef", 3))', 'list(chunks([], 2))'], must: ['yield'],
          hints: ['range(0, len(xs), n) jumps by n.', 'yield xs[i:i + n]. Slices past the end are safe.'], why: 'This is how big data is processed in batches.', boss: true,
        }),
      ],
      cards: [
        card('functions-k1', 'Stop a function with a clear message (Python and R)', 'Python: raise ValueError("...")\nR: stop("...")'),
        card('functions-k2', 'What does a Python function return without return?', 'None. (In R: the last evaluated value.)'),
        card('functions-k3', 'yield vs return', 'return ends the function. yield hands out one value and continues later.'),
        oral('functions-k4', 'When do you write a while loop instead of a for loop?', 'for: you know what to go over. while: you only know when to stop, as in "repeat until it converges".'),
      ],
    },
  ],
}
