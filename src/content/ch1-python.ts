import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

export const ch1: Chapter = {
  id: 'python', title: 'Python, for real this time', tone: 'a', exam: true,
  lessons: [
    {
      id: 'names', title: 'Names and copies', blurb: 'Why changing b also changes a', lang: 'py',
      steps: [
        idea('A name is a label, not a box', 'b = a does not copy the list. It puts a second label on the same one.', {
          lang: 'py', scene: S.alias, code: 'a = [1, 2]\nb = a          # same list, second label\nc = a.copy()   # new list\nb.append(3)    # look at a!\na is b, a is c',
          why: 'Copying big data on every = would be slow, so Python shares.',
          alt: 'a[:] and list(a) also copy. copy.deepcopy(a) also copies the lists inside.',
          hood: 'Each object has an id. a is b asks "same object?". a == b asks "same content?".',
        }),
        predict('names-p1', 'py', 'What does this print?', 'a = [1, 2]\nb = a\nb = b + [3]\nprint(a)', ['[1, 2]', '[1, 2, 3]', 'Error'], 0, 'b + [3] builds a new list and moves the label b to it. The list behind a is untouched. Compare with b.append(3), which changes the shared list.'),
        code('names-c1', 'py', 'Write `add_bonus(scores)`. Return a **new** list with 10 added at the end. The original list must stay unchanged.', {
          start: 'def add_bonus(scores):\n    ', sol: 'def add_bonus(scores):\n    return scores + [10]',
          tests: ['add_bonus([1, 2])', '(lambda s: (add_bonus(s), s))([5])'],
          walk: ['`scores + [10]` builds a brand new list.', '`return` hands it back. The list behind `scores` was never touched.', 'With `scores.append(10)` the caller\'s own list would grow.'],
          ask: [['What does scores += [10] do inside the function?', ['Builds a new list', 'Changes the caller\'s list'], 1, 'For lists, += works like extend: it edits in place. Only a = a + b builds a new one.'], ['What does return scores.append(10) give you?', ['The longer list', 'None'], 1, 'append changes the list and returns None.']],
          hints: ['append changes the list you were given. You need a new one.', 'list + list builds a new list.'],
          why: '+ builds a new list. A function that leaves its input alone is easier to trust.',
        }),
        idea('Shallow copies share the inside', 'copy() only copies the outer list. Lists inside it are still shared.', {
          lang: 'py', code: 'import copy\ngrid = [[0, 0], [0, 0]]\nsoft = grid.copy()            # new outer list, same rows\nhard = copy.deepcopy(grid)    # everything is new\nsoft[0][0] = 9                # grid changes too\nsoft.append([7, 7])           # grid does not: own outer list\ngrid[1] is soft[1], grid[1] is hard[1]',
          why: 'Use deepcopy for nested lists you plan to edit.', alt: '[row[:] for row in grid] does the same for a simple grid, and it is faster.',
        }),
        code('names-c2', 'py', 'This should make a 3 × 3 grid with one X in the top left. Instead every row gets an X. Fix it.', {
          start: 'grid = [["."] * 3] * 3\ngrid[0][0] = "X"', sol: 'grid = [["."] * 3 for _ in range(3)]\ngrid[0][0] = "X"', tests: ['grid'],
          walk: ['`["."] * 3` is fine, because strings cannot change.', '`[row] * 3` copies the label, not the row. All three rows are one list.', 'The comprehension builds a fresh row on each round.'],
          ask: [['Is [0] * 5 dangerous too?', ['Yes', 'No, numbers cannot be changed in place'], 1, 'x[0] = 9 puts a new number in one slot. The problem only appears with lists or dicts inside.'], ['How can you test whether two rows are the same object?', ['grid[0] == grid[1]', 'grid[0] is grid[1]'], 1, '== compares content. "is" asks if it is the same object.']],
          hints: ['[row] * 3 gives three labels for one row.', 'Build a fresh row each time with a comprehension.'],
          why: 'The comprehension runs ["."] * 3 three times, so you get three separate rows.',
        }),
        code('names-c3', 'py', 'Classic trap: the default list is created once and then shared between calls. Fix `collect` so every call without a bag starts empty.', {
          start: 'def collect(item, bag=[]):\n    bag.append(item)\n    return bag', sol: 'def collect(item, bag=None):\n    if bag is None:\n        bag = []\n    bag.append(item)\n    return bag',
          tests: ['(collect(1), collect(2))[1]', 'collect(3, [0])'],
          walk: ['Python reads the `def` line once and creates the default once.', 'So `bag=[]` is one list that every call shares.', '`None` as the default means "nothing given".', 'The new list is made inside, so each call gets its own.'],
          ask: [['Which default is also dangerous?', ['count=0', 'options={}', 'name="x"'], 1, 'A dict can be changed, just like a list.'], ['Why "is None" and not "if not bag"?', ['Same thing', 'An empty list you pass in would be ignored'], 1, '"not bag" is also True for []. Then your own empty list would be swapped for a new one.']],
          hints: ['Use None as the default.', 'Inside: if bag is None, make a new list.'],
          why: 'Defaults are evaluated once, when Python reads the def line. None is safe because nobody can change it.', boss: true,
        }),
      ],
      cards: [
        card('names-k1', 'b = a, then b.append(4). Is a changed?', 'Yes. Both names point to the same list.'),
        card('names-k2', 'When do you need copy.deepcopy()?', 'When the list holds other lists or dicts that you will change.'),
        oral('names-k3', 'Explain the difference between Python and R when you write y = x and then change y.', 'Python: both names share one object, so x changes too (for mutable objects). R: y acts as a copy, so x stays as it was. R makes the real copy only at the moment you modify it.'),
        card('names-k8', 'Python is interpreted. What does that mean?', 'Another program, the interpreter, runs your code directly. C++ is compiled first: a compiler turns it into machine code before it runs.'),
        card('names-k9', 'What is duck typing?', 'You never declare a type. Python only checks while running whether the object can do what you ask. So type errors appear at run time.'),
      ],
    },
    {
      id: 'counting', title: 'Counting things', blurb: 'dict, get, defaultdict, Counter', lang: 'py',
      steps: [
        idea('A dict is a tally sheet', 'Key = the thing. Value = how often you saw it.', {
          lang: 'py', scene: S.counting, code: 'words = ["tea", "mate", "tea"]\ncount = {}\nfor w in words:\n    count[w] = count.get(w, 0) + 1\n    print(w, count)',
          why: 'Finding a key in a dict takes the same short time whether it has 10 or 10 million keys.',
          alt: 'Counter(words) does it in one go. defaultdict(int) starts every new key at 0.',
          hood: 'Python turns the key into a number (a hash) and jumps to that slot. That is why keys must be unchangeable: strings, numbers, tuples.',
        }),
        predict('counting-p1', 'py', 'What happens?', 'count = {}\ncount["tea"] += 1', ['count is {"tea": 1}', 'KeyError', 'count is {"tea": 0}'], 1, '+= reads the old value first. There is none yet. Use count.get("tea", 0) + 1, or a Counter.'),
        code('counting-c1', 'py', 'Write `tally(items)`. Return a dict of how often each item appears. No imports.', {
          start: 'def tally(items):\n    ', sol: 'def tally(items):\n    count = {}\n    for x in items:\n        count[x] = count.get(x, 0) + 1\n    return count',
          tests: ['tally(["a", "b", "a"])', 'tally([])', 'tally("banana")'], ban: ['import'],
          walk: ['Start with an empty dict.', '`count.get(x, 0)` reads the old count, or 0 if x is new.', 'Add 1 and store it under the same key.', 'A string works too: looping over it gives letters.'],
          ask: [['What happens with count[x] = count[x] + 1?', ['Works', 'KeyError at the first new item'], 1, 'You cannot read what is not there yet.'], ['How many passes over the data does this take?', ['One', 'One per different item'], 0, 'items.count(x) for each item would read the whole list again every time.']],
          hints: ['Start with an empty dict and loop.', 'count.get(x, 0) gives 0 when x is new.'], why: 'get with a default removes the "is it there yet?" check.',
        }),
        idea('Counter: the ready-made tally', 'From the collections module. Feed it anything you can loop over.', {
          lang: 'py', code: 'from collections import Counter\nc = Counter("banana")\nc["a"]            # 3\nc["z"]            # 0, no error\nc.most_common(2)  # [("a", 3), ("n", 2)]',
          why: 'You want the top few. most_common sorts for you.', alt: 'value_counts() when the data already sits in a pandas column.',
          hood: 'It is a dict. Two Counters can be added, subtracted and compared, which makes anagram checks one line.',
        }),
        code('counting-c2', 'py', 'Return the 2 most common words in `text`, ignoring upper and lower case, as a list of (word, count). Store it in `top`.', {
          setup: 'text = "The tram is late the bus is full and The train left"', start: 'from collections import Counter\n\ntop = ', sol: 'from collections import Counter\ntop = Counter(text.lower().split()).most_common(2)', tests: ['top'],
          walk: ['`text.lower()` makes The and the equal.', '`.split()` cuts at spaces and gives a list.', '`Counter(...)` counts the words.', '`.most_common(2)` gives the top two as pairs, highest first.'],
          ask: [['Why does text.split().lower() fail?', ['split gives a list, and lists have no lower()', 'lower() must be first by law'], 0, 'After split you have a list. You would need [w.lower() for w in ...].'], ['What type is each item in top?', ['dict', 'tuple', 'string'], 1, 'So you can write: for word, n in top.']],
          hints: ['lower() first, then split(). split gives a list, and lists have no lower().', 'Counter(...).most_common(2)'], why: 'Clean the whole string once, then split. Order matters: lower() lives on strings.',
        }),
        code('counting-c3', 'py', '`defaultdict(list)` starts each new key with an empty list. Group the words by first letter into `groups`.', {
          setup: 'words = ["ant", "bee", "ape", "bat", "cow"]', start: 'from collections import defaultdict\n\ngroups = defaultdict(list)\n', sol: 'from collections import defaultdict\ngroups = defaultdict(list)\nfor w in words:\n    groups[w[0]].append(w)', tests: ['dict(groups)'],
          walk: ['`defaultdict(list)` calls `list()` whenever a key is new.', '`w[0]` is the first letter, the key.', '`.append(w)` adds to that group, new or old.'],
          ask: [['What does it take with a normal dict?', ['groups.setdefault(w[0], []).append(w)', 'groups[w[0]].append(w)'], 0, 'The second one raises a KeyError for each new letter.'], ['What is groups["z"] if no word starts with z?', ['KeyError', 'An empty list, and the key is created'], 1, 'Just looking creates the key. Use groups.get("z") if you do not want that.']],
          hints: ['Loop over words. The key is w[0].', 'groups[key].append(w) just works, even for a new key.'], why: 'Counting uses int, grouping uses list. This is groupby by hand.',
        }),
        code('counting-c4', 'py', 'Write `is_anagram(a, b)`: True when both words use exactly the same letters. Ignore case and spaces.', {
          start: 'def is_anagram(a, b):\n    ', sol: 'from collections import Counter\ndef is_anagram(a, b):\n    clean = lambda s: Counter(s.lower().replace(" ", ""))\n    return clean(a) == clean(b)',
          tests: ['is_anagram("Listen", "Silent")', 'is_anagram("aab", "abb")', 'is_anagram("Dormitory", "dirty room")'],
          walk: ['`lower()` and `replace(" ", "")` clean the text.', '`Counter` tallies the letters.', 'Two dicts are equal when all keys and values match. Order does not matter.'],
          ask: [['Would set(a) == set(b) be enough?', ['Yes', 'No, "aab" and "abb" would count as equal'], 1, 'A set forgets how often something appears.'], ['What does Counter("aab") - Counter("ab") give?', ['Counter({"a": 1})', 'Error', '1'], 0, 'Minus removes counts and drops anything at 0 or below.']],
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
          lang: 'py', scene: S.slicing, code: 's = "abcdef"\ns[1:4]    # positions 1, 2, 3\ns[:3]     # first three\ns[-2:]    # last two\ns[::2]    # every second\ns[::-1]   # reversed\ns[:2] + s[2:] == s',
          why: 'A slice always gives a new list, so the original is safe.', alt: 's.reverse() flips the list itself and returns None. reversed(s) is for looping.',
          hood: 'Excluding the end makes lengths easy: s[a:b] has b - a items, and s[:k] + s[k:] is the whole list.',
        }),
        predict('slices-p1', 'py', 'What is x?', 'nums = [3, 1, 2]\nx = nums.sort()', ['[1, 2, 3]', 'None', '[3, 1, 2]'], 1, 'sort() changes nums itself and returns None. Use x = sorted(nums) when you want a new list. The same goes for append and reverse.'),
        code('slices-c1', 'py', 'Write `rotate(xs, k)`: move the first k items to the end. rotate([1,2,3,4], 1) gives [2,3,4,1].', {
          start: 'def rotate(xs, k):\n    ', sol: 'def rotate(xs, k):\n    k = k % len(xs) if xs else 0\n    return xs[k:] + xs[:k]', tests: ['rotate([1, 2, 3, 4], 1)', 'rotate([1, 2, 3], 5)', 'rotate([], 2)'],
          walk: ['`k % len(xs)` turns 5 into 2 for a list of 3.', 'The `if xs else 0` protects against dividing by 0.', '`xs[k:]` is the rest, `xs[:k]` the part that moves.', '+ glues them in the new order.'],
          ask: [['What does xs[-1:] + xs[:-1] do?', ['Moves the last item to the front', 'Reverses the list'], 0, 'The same idea in the other direction.'], ['Which tool rotates without building a new list?', ['collections.deque with .rotate()', 'list.sort()'], 0, 'deque is built for work at both ends.']],
          hints: ['Two slices glued together.', 'For k bigger than the list, use k % len(xs). Watch out for the empty list.'], why: 'No loop needed. % wraps k around, like a clock.',
        }),
        idea('enumerate and zip', 'enumerate gives position and item. zip walks two lists side by side.', {
          lang: 'py', code: 'names = ["Ana", "Ben", "Cleo"]\nages = [31, 25]\nfor i, name in enumerate(names, start=1):\n    print(i, name)\n\nfor name, age in zip(names, ages):   # stops at the shorter one\n    print(name, age)',
          why: 'range(len(xs)) works, but you then index by hand, and that is where bugs live.', alt: 'zip(a, b, strict=True) raises an error when the lengths differ. Plain zip silently stops at the shorter one.',
          hood: 'Both are lazy: they hand out one pair at a time and never build a full list.',
        }),
        code('slices-c2', 'py', 'Build a dict `ages` from the two lists using zip.', {
          setup: 'names = ["Ana", "Ben", "Cleo"]\nyears = [34, 41, 25]', start: 'ages = ', sol: 'ages = dict(zip(names, years))', tests: ['ages'], must: ['zip'],
          walk: ['`zip` pairs the first name with the first year, and so on.', '`dict()` takes the pairs: first is the key, second the value.'],
          ask: [['names has 3 items, years has 2. What do you get?', ['Error', 'A dict with 2 entries'], 1, 'zip stops at the shorter list without telling you. strict=True makes it complain.'], ['How do you swap keys and values?', ['{v: k for k, v in ages.items()}', 'ages[::-1]'], 0, 'Careful: equal values overwrite each other.']],
          hints: ['dict() accepts pairs.', 'zip makes the pairs.'], why: 'dict(zip(keys, values)) is worth knowing by heart.',
        }),
        code('slices-c3', 'py', 'Find every position where the value is higher than the one before it. Store the positions in `ups`.', {
          setup: 'temps = [12, 14, 13, 13, 17, 18, 9]', start: 'ups = []\n', sol: 'ups = [i for i in range(1, len(temps)) if temps[i] > temps[i - 1]]', tests: ['ups'],
          walk: ['`range(1, len(temps))` starts at 1, because position 0 has nothing before it.', '`temps[i] > temps[i - 1]` compares neighbours.', 'The comprehension keeps the position i, not the value.'],
          ask: [['What happens if you start at 0?', ['Error', 'It compares with the last item'], 1, 'temps[-1] is the last one. No crash, just a wrong answer.'], ['Which does the same with zip?', ['zip(temps, temps[1:])', 'zip(temps, temps)'], 0, 'Shift the list by one and you walk through neighbour pairs.']],
          hints: ['Start at position 1. Position 0 has no neighbour before it.', 'Compare temps[i] with temps[i - 1].'], why: 'Neighbour comparison shows up everywhere: np.diff, pandas diff(), dplyr lag().',
        }),
        code('slices-c4', 'py', 'Write `count_neighbours(field, r, c)`: how many of the up to 8 cells around (r, c) are "o"? Do not count the cell itself.', {
          setup: 'field = ["o.o",\n         ".o.",\n         "..o"]', start: 'def count_neighbours(field, r, c):\n    ',
          sol: 'def count_neighbours(field, r, c):\n    n = 0\n    for i in range(r - 1, r + 2):\n        for j in range(c - 1, c + 2):\n            if (i, j) == (r, c):\n                continue\n            if 0 <= i < len(field) and 0 <= j < len(field[0]) and field[i][j] == "o":\n                n += 1\n    return n',
          tests: ['count_neighbours(field, 1, 1)', 'count_neighbours(field, 0, 0)', 'count_neighbours(field, 2, 2)'],
          walk: ['`range(r - 1, r + 2)` gives three rows: above, same, below.', 'The cell itself is skipped with `continue`.', '`0 <= i < len(field)` makes sure the row exists. Same for the column.', 'Only then look at the cell and count.'],
          ask: [['Why check the border before reading the cell?', ['"and" stops at the first False, so the bad read never happens', 'It is only style'], 0, 'This is called short-circuiting. Order matters here.'], ['What would field[-1] return?', ['Error', 'The last row'], 1, 'So without the check, the top row would "see" the bottom row.']],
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
          lang: 'py', scene: S.comprehension, code: 'nums = [1, 2, 3, 4]\nwords = ["tea", "toast", "mate"]\n[n * n for n in nums if n % 2 == 0]\n["even" if n % 2 == 0 else "odd" for n in nums]\n{w: len(w) for w in words}   # dict\n{w[0] for w in words}        # set',
          why: 'It says what you want, not how to build it.', alt: 'A normal loop when the body needs several steps. Readable wins.',
          hood: 'An if at the end filters. An if ... else at the front chooses a value: ["hi" if x else "lo" for x in xs].',
        }),
        code('comprehend-c1', 'py', 'Convert all masses from g to kg. Skip missing ones (None). Store in `kg`.', {
          setup: 'masses = [3750, None, 5200, 4100, None]', start: 'kg = ', sol: 'kg = [m / 1000 for m in masses if m is not None]', tests: ['kg'],
          walk: ['Read it: for each m in masses, if it is not None, give me m / 1000.', 'The `if` at the end filters before the division runs.', 'So None is never divided.'],
          ask: [['You want to keep None in place instead. How?', ['[m / 1000 if m is not None else None for m in masses]', '[m / 1000 for m in masses if m]'], 0, 'if ... else at the front picks a value. The length stays the same.'], ['What does "if m" do with 0?', ['Keeps it', 'Drops it'], 1, '0, "", [] and None all count as False.']],
          hints: ['Filter with: if m is not None', 'A plain "if m" would also drop a real 0.'], why: 'is not None is the exact test for missing. "if m" drops 0 as well.',
        }),
        idea('key= tells sort what to look at', 'It scores each item. The sort uses the score, you get the item.', {
          lang: 'py', scene: S.sortKey, code: 'words = ["toast", "tea", "coffee", "oat"]\npeople = [{"name": "Ana", "age": 31}, {"name": "Ben", "age": 45}]\nsorted(words)                # A to Z\nsorted(words, key=len)       # ties keep their old order\nsorted(people, key=lambda p: p["age"], reverse=True)\nmax(words, key=len)',
          why: 'max and min accept key too. "The longest word" is max(words, key=len).', alt: 'Two rules at once: key=lambda p: (-p["age"], p["name"]).',
          hood: 'lambda is a tiny function without a name. Sorting is stable: ties keep their old order.',
        }),
        code('comprehend-c2', 'py', 'Sort `shops` by sales, highest first. Ties go alphabetically by name. Store in `ranked`.', {
          setup: 'shops = [("Bix", 7), ("Aldo", 9), ("Cora", 7), ("Duo", 12)]', start: 'ranked = ', sol: 'ranked = sorted(shops, key=lambda s: (-s[1], s[0]))', tests: ['ranked'],
          walk: ['The lambda gets one shop, such as ("Bix", 7).', '`-s[1]` is first: the highest sales get the smallest number, so they come first.', '`s[0]` breaks ties from A to Z.'],
          ask: [['Why not reverse=True?', ['It would flip the names too', 'It is slower'], 0, 'reverse turns everything around, including the tie-breaker.'], ['You want Z to A for names and can\'t put a minus on text. What works?', ['Sort twice: first by name, then by sales', 'Not possible'], 0, 'Sorting is stable, so the second sort keeps the order of the first for ties.']],
          hints: ['The key can return a tuple: first rule, then tie-breaker.', 'A minus sign flips the order of numbers.'], why: 'Tuples are compared left to right, so one key holds both rules.',
        }),
        predict('comprehend-p1', 'py', 'What does this print?', 'nums = [2, 4, 5]\nprint(all(n % 2 == 0 for n in nums), any(n > 4 for n in nums))', ['True True', 'False True', 'False False'], 1, 'all needs every one to pass; 5 is odd. any needs just one; 5 is above 4. Both stop as soon as the answer is clear.'),
        code('comprehend-c3', 'py', 'Flatten `pages` into one list of all words longer than 3 letters, in order. Store in `long_words`.', {
          setup: 'pages = [["the", "river", "was"], ["cold", "and", "deep"]]', start: 'long_words = ', sol: 'long_words = [w for page in pages for w in page if len(w) > 3]', tests: ['long_words'],
          walk: ['Outer loop first: `for page in pages`.', 'Then the inner one: `for w in page`.', '`if len(w) > 3` filters the words.', 'The front says what to keep: w.'],
          ask: [['What does [[w for w in page] for page in pages] give?', ['A flat list', 'A list of lists'], 1, 'Inner brackets build an inner list. For flat, use one pair of brackets.'], ['When is a normal loop better?', ['With three levels and several conditions', 'Never'], 0, 'If you have to read it twice, write the loop.']],
          hints: ['Two for parts. Outer loop first.', '[w for page in pages for w in page if ...]'], why: 'The for parts read in the same order as nested loops.',
        }),
        code('comprehend-c4', 'py', 'Write `longest_run(xs)`: length of the longest stretch of equal neighbours. Try `itertools.groupby`, or a plain loop.', {
          start: 'def longest_run(xs):\n    ', sol: 'from itertools import groupby\ndef longest_run(xs):\n    return max((len(list(g)) for _, g in groupby(xs)), default=0)',
          tests: ['longest_run([1, 1, 2, 2, 2, 1])', 'longest_run("aabbbbc")', 'longest_run([])'],
          walk: ['`groupby(xs)` bundles equal neighbours: 1 1, then 2 2 2, then 1.', '`len(list(g))` counts each bundle. A group is lazy and has no length by itself.', '`max(..., default=0)` picks the longest, or 0 for an empty list.'],
          ask: [['What does the plain loop need to remember?', ['The current run and the best one', 'All runs'], 0, 'Same as last: run + 1. Different: run = 1. Update best each time.'], ['How many groups does groupby give for [1, 2, 1]?', ['2', '3'], 1, 'It only joins neighbours. Unlike groupby in pandas.']],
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
          lang: 'py', code: 'def size_class(m, small=3500, large=4500):\n    """Label a body mass in grams."""\n    if m is None:\n        return "unknown"\n    if m < 0:\n        raise ValueError("mass must be >= 0")\n    if m < small:\n        return "small"\n    return "medium" if m < large else "large"\n\nsize_class(4000)\nsize_class(4000, large=4000)    # change one limit by name\nsize_class(None)\nsize_class(-1)                  # your own error message',
          why: 'Missing has to come first. None < 3500 is a TypeError.', alt: 'raise for mistakes by the caller. return a label for normal odd cases.',
          hood: 'Without return, a function gives None. Forgetting return is the most common bug in live coding.',
        }),
        predict('functions-p1', 'py', 'What does this print?', 'def double(x):\n    x * 2\n\nprint(double(4))', ['8', 'None', 'Error'], 1, 'No return, so you get None. R would return 8 here, because R returns the last value by itself.'),
        code('functions-c1', 'py', 'Write `mean_of(xs, digits=2)`. Skip None, round to `digits`. Raise `ValueError` if nothing is left.', {
          start: 'def mean_of(xs, digits=2):\n    ', sol: 'def mean_of(xs, digits=2):\n    clean = [x for x in xs if x is not None]\n    if not clean:\n        raise ValueError("no values")\n    return round(sum(clean) / len(clean), digits)',
          setup: 'def raises(f, *a):\n    try:\n        f(*a)\n    except ValueError:\n        return "ValueError"\n    return "no error"',
          tests: ['mean_of([1, 2, None, 4])', 'mean_of([1, 2, 4], digits=0)', 'raises(mean_of, [None])'],
          walk: ['The comprehension drops None.', '`if not clean` is True for an empty list, so stop with a clear message.', 'Mean = sum / length.', '`round(..., digits)` uses the default 2 unless told otherwise.'],
          ask: [['Why raise an error instead of returning None?', ['The mistake shows up right where it happens', 'Errors are faster'], 0, 'A None would travel on and cause a strange error much later.'], ['What does the same check look like in R?', ['if (length(clean) == 0) stop("no values")', 'raise ValueError'], 0, 'stop() is R\'s raise.']],
          hints: ['Build the clean list first.', 'if not clean: raise ValueError("...")'], why: '"if not clean" is True for an empty list. Dividing by len 0 would give a confusing error instead.',
        }),
        code('functions-c2', 'py', 'Handle a bad value with try / except. Turn `raw` into numbers, with None where it fails. Store in `nums`.', {
          setup: 'raw = ["3.5", "oops", "12", ""]', start: 'def to_num(s):\n    ', sol: 'def to_num(s):\n    try:\n        return float(s)\n    except ValueError:\n        return None\nnums = [to_num(s) for s in raw]', tests: ['nums'],
          walk: ['`try` runs the risky line.', 'If `float(s)` fails with ValueError, Python jumps to `except`.', 'There you return None.', 'The comprehension applies it to every item.'],
          ask: [['What does float(None) raise?', ['ValueError', 'TypeError'], 1, 'Wrong type, not wrong value. Use except (ValueError, TypeError) to catch both.'], ['The pandas version of this?', ['pd.to_numeric(s, errors="coerce")', 's.astype(float)'], 0, 'astype stops at the first bad value.']],
          hints: ['float("oops") raises ValueError.', 'try: return float(s)  except ValueError: return None'], why: 'Catch the one error you expect. A bare except also hides your typos.',
        }),
        code('functions-c3', 'py', 'Use `match` to turn a species into a code: Adelie → ADE, Gentoo → GEN, anything else → UNK. Write `code_of(name)`.', {
          start: 'def code_of(name):\n    match name:\n        ', sol: 'def code_of(name):\n    match name:\n        case "Adelie":\n            return "ADE"\n        case "Gentoo":\n            return "GEN"\n        case _:\n            return "UNK"', tests: ['code_of("Adelie")', 'code_of("Gentoo")', 'code_of("Emperor")'], must: ['match', 'case'],
          walk: ['`match name:` looks at the value once.', 'Cases are tested from top to bottom. The first match wins.', '`case _:` fits everything and goes last.'],
          ask: [['How do you give two names the same code?', ['case "Adelie" | "Adélie":', 'case "Adelie" and "Adélie":'], 0, 'The | means "or" here.'], ['Write it without match?', ['{"Adelie": "ADE", "Gentoo": "GEN"}.get(name, "UNK")', 'name["ADE"]'], 0, 'For simple lookups a dict is shorter, and the pairs can come from a file.']],
          hints: ['case "Adelie": return "ADE"', 'case _: catches everything else.'], why: 'match is Python\'s switch. A dict with .get(name, "UNK") is the shorter cousin.',
        }),
        idea('Generators: one at a time', 'yield hands out a value and pauses. The next value is made only when asked.', {
          lang: 'py', code: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\ng = countdown(3)\nnext(g)              # runs until the first yield\nlist(g)              # the rest\nlist(g)              # used up\nsum(x * x for x in range(10**5))  # no big list',
          why: 'You can walk through a huge file without holding it in memory.', alt: 'A list when you need to go over the values more than once. A generator is used up after one pass.',
        }),
        code('functions-c4', 'py', 'Write a generator `chunks(xs, n)` that yields pieces of length n. The last piece may be shorter.', {
          start: 'def chunks(xs, n):\n    ', sol: 'def chunks(xs, n):\n    for i in range(0, len(xs), n):\n        yield xs[i:i + n]', tests: ['list(chunks([1, 2, 3, 4, 5], 2))', 'list(chunks("abcdef", 3))', 'list(chunks([], 2))'], must: ['yield'],
          walk: ['`range(0, len(xs), n)` gives the start positions: 0, n, 2n.', '`xs[i:i + n]` cuts one piece. Going past the end is fine for slices.', '`yield` hands it out and waits for the next request.'],
          ask: [['g = chunks(xs, 2). What does calling list(g) twice give the second time?', ['The same list', 'An empty list'], 1, 'A generator can be used only once.'], ['What happens when you call chunks(xs, 2) without a loop?', ['The code runs fully', 'Nothing yet'], 1, 'It only starts when someone asks for the first value.']],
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
