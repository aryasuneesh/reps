import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

const cafe = `import pandas as pd
orders = pd.DataFrame({
    "shop": ["Aldo", "Aldo", "Bix", "Bix", "Bix", "Cora"],
    "item": ["tea", "bun", "tea", "tea", "jam", "bun"],
    "qty": [2, 1, 5, None, 1, 4],
    "price": [3, 2.5, 3, 3, 6, 2.5],
})`

export const ch5: Chapter = {
  id: 'pandas', title: 'NumPy and pandas', tone: 'd', exam: true,
  lessons: [
    {
      id: 'arrays', title: 'Arrays', blurb: 'shape, dtype, masks, fancy indexing', lang: 'py',
      steps: [
        idea('One type, one block of memory', 'That is why NumPy is fast, and why maths works on the whole array.', {
          lang: 'py', code: 'import numpy as np\na = np.arange(12).reshape(3, 4)\na.shape   # (3, 4)\na[1, 2]   # row 1, column 2\na[:, 0]   # first column\na[-1]     # last row\na > 5     # True / False for each cell\na[a > 5]  # the cells where it is True\nrow = a[0]\nrow[0] = 99    # a slice is a view: a changes too',
          why: 'A million numbers: a Python loop takes tens of milliseconds, NumPy well under one or two.', alt: 'A list when items have different types or the length keeps changing.',
          hood: 'A list stores addresses of objects all over memory. An array stores the raw numbers side by side.',
        }),
        predict('arrays-p1', 'py', 'What does this print?', 'import numpy as np\na = np.array([1, 2, 3])\nb = a[:2]\nb[0] = 99\nprint(a)', ['[1 2 3]', '[99 2 3]', 'Error'], 1, 'A NumPy slice is a view: a window on the same memory. Lists copy when you slice, arrays do not. Use a[:2].copy() if you need your own.'),
        code('arrays-c1', 'py', 'In a copy of `temps`, set every value below 0 to 0. Store in `clean`. `temps` must stay unchanged.', {
          setup: 'import numpy as np\ntemps = np.array([3, -2, 7, -9, 0])', start: 'clean = ', sol: 'clean = temps.copy()\nclean[clean < 0] = 0', tests: ['clean', 'temps'], ban: ['for '],
          hints: ['Copy first.', 'clean[clean < 0] = 0 writes only where the mask is True.'], why: 'Mask plus assignment replaces "loop and if".',
          walk: ['`temps.copy()` gives you your own memory.', '`clean < 0` is a mask: False True False True False.', 'Assigning through the mask changes only the True places.'],
          ask: [['Which one-liner does the same?', ['np.where(temps < 0, 0, temps)', 'temps.min(0)', 'temps[temps > 0]'], 0, 'where(condition, then, else) builds a new array. The last option would drop values.'], ['What does temps[[0, 2]] return?', ['Items 0 and 2', 'Items 0 to 2', 'Error'], 0, 'A list of positions is called fancy indexing. It always makes a copy.']],
        }),
        idea('Fancy indexing: pick rows with an array', 'Positions can repeat and come in any order.', {
          lang: 'py', code: 'moves = np.array([[1, 0], [0, 1]])\npick = np.array([0, 0, 1])\nmoves[pick]            # 3 rows: right, right, up\n\nM = np.zeros((3, 3), dtype=bool)\nM[[0, 1], [2, 0]] = True   # sets (0,2) and (1,0)', data: 'import numpy as np',
          why: 'Choosing 1,000 random rows takes one line.', alt: 'Slices when the rows are next to each other.', hood: 'Two index arrays are paired up: first with first, second with second.',
        }),
        idea('A picture is an array', 'Each pixel is a number from 0 (black) to 255 (white). Slicing is cropping.', {
          lang: 'py', code: 'img = np.zeros((40, 60), dtype=np.uint8)\nimg[5:20, 5:30] = 200               # a light block, top left\nplt.imshow(img, cmap="gray")\nplt.imshow(img[:, ::-1], cmap="gray")   # mirror\nplt.imshow(255 - img, cmap="gray")      # negative\nimg.shape, img.flatten().shape      # 2D, and as one long row\nimg.max(), np.argwhere(img == 200)[0]   # brightest, first light pixel\nnp.histogram(img, bins=2)           # how many dark, how many light', data: 'import numpy as np\nimport matplotlib.pyplot as plt', why: 'You see right away what an index does.', alt: 'plt.imread reads a file into such an array. Colour pictures have a third axis: red, green, blue.', hood: 'Row 0 is at the top. So img[row, column] counts downwards first, then to the right.',
        }),
        code('arrays-c2', 'py', 'Using the dice numbers in `roll` (0 to 3), build `steps` with one row of `dirs` per roll. Then compute the walker\'s `path`: the running sum down the rows.', {
          setup: 'import numpy as np\ndirs = np.array([[1, 0], [-1, 0], [0, 1], [0, -1]])\nroll = np.array([0, 2, 2, 1, 3])', start: 'steps = \npath = ', sol: 'steps = dirs[roll]\npath = np.cumsum(steps, axis=0)', tests: ['steps', 'path'], ban: ['for '],
          hints: ['dirs[roll] picks one row per number.', 'np.cumsum(steps, axis=0) adds up going down.'], why: 'Where you are now is the sum of all steps so far. That is cumsum.',
          walk: ['`dirs[roll]` swaps each number for a row: shape (5, 2).', '`axis=0` runs down the rows, so x and y are summed separately.', 'Each row of `path` is the place after that step.'],
          ask: [['What does cumsum without axis do to a 2D array?', ['Sums down', 'Flattens it first', 'Error'], 1, 'You would get 10 numbers in a row, mixing x and y.'], ['What undoes cumsum?', ['np.diff', 'np.sort', 'np.unique'], 0, 'diff takes the difference between neighbours. It returns one value fewer.']],
        }),
        code('arrays-c3', 'py', 'How many **different** points are in `path`? Store in `n`. Then store in `back` whether the walker ever returned to the start (0, 0).', {
          setup: 'import numpy as np\npath = np.array([[1, 0], [1, 1], [0, 1], [0, 0], [1, 0]])', start: 'n = \nback = ', sol: 'n = len(np.unique(path, axis=0))\nback = bool((path == 0).all(axis=1).any())', tests: ['n', 'bool(back)'], ban: ['for '],
          hints: ['np.unique(path, axis=0) compares whole rows.', '(path == 0).all(axis=1) asks per row: are both values 0?'], why: 'all inside the row, then any over the rows. That pair answers many questions.', boss: true,
          walk: ['`np.unique(path, axis=0)` keeps each row once. Without axis it would compare single numbers.', '`path == 0` gives True/False per cell.', '`.all(axis=1)` is True where both cells are True.', '`.any()` asks if that happened at least once.'],
          ask: [['What does np.unique(x, return_counts=True) add?', ['Positions', 'How often each value appears', 'A sorted copy'], 1, 'It is value_counts for arrays.'], ['What type is (path == 0).sum()?', ['A number: how many zeros', 'An array'], 0, 'Without axis it sums everything. True counts as 1.']],
        }),
      ],
      cards: [
        card('arrays-k1', 'NumPy: is a slice a copy?', 'No, a view. Changing it changes the original. Masks and fancy indexing do copy.'),
        card('arrays-k2', 'NumPy: set all negative values to 0', 'a[a < 0] = 0'),
        card('arrays-k3', 'NumPy: 5 evenly spaced values from 0 to 1', 'np.linspace(0, 1, 5). arange takes a step size instead.'),
        card('arrays-k4', 'NumPy: np.int8(127) + np.int8(1)', 'Wraps around to -128. Small dtypes overflow.'),
        oral('arrays-k5', 'Why is NumPy so much faster than a Python loop?', 'All values have one type and sit side by side in memory. The loop runs in compiled C code, with no type check per element.'),
      ],
    },
    {
      id: 'axis', title: 'Axis and broadcasting', blurb: 'which way does it squash?', lang: 'py',
      steps: [
        idea('The axis you name disappears', 'This one picture solves most NumPy confusion.', {
          lang: 'py', scene: S.axis, code: 'a = np.arange(6).reshape(2, 3)\na.mean(axis=0)   # one per column\na.mean(axis=1)   # one per row\na.mean()         # one number\na.mean(axis=1, keepdims=True)  # shape (2, 1)', data: 'import numpy as np',
          why: 'Do not ask "rows or columns?". Ask "which length should vanish?".', alt: 'pandas uses the same numbers: df.mean(axis=0) is one value per column.', hood: 'Shape (3, 4): axis 0 has length 3, axis 1 has length 4.',
        }),
        predict('axis-p1', 'py', 'a has shape (5, 2). What is the shape of the result?', 'a.max(axis=1)', ['(2,)', '(5,)', '(5, 2)'], 1, 'Axis 1 (length 2) vanishes. 5 is left: one maximum per row.', { data: 'import numpy as np\na = np.arange(10).reshape(5, 2)' }),
        code('axis-c1', 'py', '`marks` has one row per student and one column per test. Compute `per_student` (mean of each student) and `best_test` (position of the test with the highest mean).', {
          setup: 'import numpy as np\nmarks = np.array([[12, 15, 9], [10, 18, 11], [14, 16, 13]])', start: 'per_student = \nbest_test = ', sol: 'per_student = marks.mean(axis=1)\nbest_test = marks.mean(axis=0).argmax()', tests: ['per_student', 'int(best_test)'],
          hints: ['One per student means the tests vanish: axis=1.', 'argmax() gives the position of the highest value.'], why: 'max gives the value, argmax gives where it is.',
          walk: ['Shape (3 students, 3 tests).', '`mean(axis=1)` squashes the tests: one per student.', '`mean(axis=0)` squashes the students: one per test.', '`argmax()` finds the position of the biggest: 1.'],
          ask: [['How do you get the positions from best to worst?', ['np.argsort(means)[::-1]', 'np.sort(means)', 'means.argmax(3)'], 0, 'argsort goes upwards. [::-1] flips it.'], ['What does np.argsort return?', ['Sorted values', 'Positions that would sort the array'], 1, 'Like order() in R.']],
        }),
        idea('Broadcasting: stretch the small one', 'Compare shapes from the right. Each pair must be equal, or one of them 1.', {
          lang: 'py', scene: S.broadcast, code: 'x = np.arange(10).reshape(5, 2)\nx - x.mean(axis=0)                    # (5,2) - (2,)  ok\nx - x.mean(axis=1)                    # (5,2) - (5,)  error\nx - x.mean(axis=1, keepdims=True)     # (5,2) - (5,1) ok\nsize = np.array([1, 2, 3])\nsize[:, None] + size[None, :]         # all pairs', data: 'import numpy as np',
          why: 'No loops and no repeated data.', alt: 'R recycles by position instead, without checking shapes. That can go wrong quietly.', hood: 'None adds an axis of length 1. So (5,) becomes (5, 1).',
        }),
        code('axis-c2', 'py', 'Standardise each column of `x`: subtract its mean, divide by its standard deviation. Store in `z`.', {
          setup: 'import numpy as np\nx = np.array([[1., 100.], [2., 300.], [3., 200.]])', start: 'z = ', sol: 'z = (x - x.mean(axis=0)) / x.std(axis=0)', tests: ['z'], ban: ['for '],
          hints: ['Per column means the rows vanish: axis=0.', 'Brackets around the subtraction.'], why: 'Now both columns are on the same scale. You will see this before almost every machine learning model.',
          walk: ['`x.mean(axis=0)` has shape (2,): one mean per column.', 'Broadcasting subtracts it from every row.', '`x.std(axis=0)` also has shape (2,), and divides column by column.'],
          ask: [['np.std and R\'s sd() give different results. Why?', ['One has a bug', 'NumPy divides by n, R by n - 1'], 1, 'Use ddof=1 in NumPy to match R. pandas already uses n - 1.'], ['Which shapes do not fit together?', ['(4, 3) and (3,)', '(4, 3) and (4,)', '(4, 3) and (4, 1)'], 1, 'Compared from the right: 3 and 4 differ, and neither is 1.']],
        }),
        code('axis-c3', 'py', 'Distance of every point in `pts` from `home`: √(dx² + dy²). Store in `d`.', {
          setup: 'import numpy as np\npts = np.array([[1, 1], [4, 5], [1, 3]])\nhome = np.array([1, 1])', start: 'd = ', sol: 'd = np.sqrt(((pts - home) ** 2).sum(axis=1))', tests: ['d'], ban: ['for '],
          hints: ['pts - home broadcasts.', 'Square, sum along axis=1, then square root.'], why: 'Read it inside out: difference, square, add per row, root.',
          walk: ['`pts - home` gives dx and dy for each point.', '`** 2` squares each cell.', '`.sum(axis=1)` adds dx² and dy² per row.', '`np.sqrt` takes the root of each.'],
          ask: [['Which function does this in one go?', ['np.linalg.norm(pts - home, axis=1)', 'np.dist(pts)', 'np.abs(pts - home)'], 0, 'norm is the length of a vector.'], ['Why does pts - home not need a loop?', ['home is copied by hand', '(3, 2) and (2,) match from the right'], 1, 'That is broadcasting.']],
        }),
        code('axis-c4', 'py', '`M[i, j]` is True when person i likes song j. Compute `shared`: a 3 × 3 table of how many songs each pair has in common. No loops.', {
          setup: 'import numpy as np\nM = np.array([[1, 1, 0, 1], [0, 1, 0, 1], [1, 0, 1, 0]], dtype=bool)', start: 'shared = ', sol: 'A = M.astype(int)\nshared = A @ A.T', tests: ['shared'], ban: ['for '],
          hints: ['Turn True/False into 1/0 first.', 'Row times row, then add up: that is matrix multiplication, A @ A.T.'], why: '1 × 1 is 1 only when both like the song. Adding those up counts the overlap.', boss: true,
          walk: ['`M.astype(int)` gives ones and zeros. With True/False, @ would only say yes or no.', '`A.T` flips rows and columns.', '`A @ A.T` multiplies every row with every row and adds up.', 'The diagonal is how many songs each person likes.'],
          ask: [['What is on the diagonal of shared?', ['Zeros', 'Each person\'s own number of songs'], 1, 'Everyone overlaps completely with themselves.'], ['Songs that a or b likes = |a| + |b| - shared. How do you get |a| + |b| for all pairs?', ['n[:, None] + n[None, :]', 'n + n', 'n @ n'], 0, 'A column plus a row broadcasts to a full table. n + n would only double.']],
        }),
      ],
      cards: [
        card('axis-k1', 'NumPy: mean of each column', 'a.mean(axis=0). The rows vanish.'),
        card('axis-k2', 'NumPy: subtract each row\'s own mean', 'a - a.mean(axis=1, keepdims=True)'),
        card('axis-k3', 'Broadcasting rule', 'Compare shapes from the right. Each pair must be equal or contain a 1.'),
        card('axis-k4', 'NumPy: position of the largest value', 'a.argmax()'),
        oral('axis-k5', 'Explain axis=0 to someone who has never seen NumPy.', 'The array is a table. axis=0 is the direction going down. Computing along it squashes all rows together, so you get one result per column.'),
      ],
    },
    {
      id: 'select', title: 'Pick rows and columns', blurb: 'loc, iloc, masks, assign', lang: 'py',
      steps: [
        idea('Filtering is a mask', 'One True or False per row. Then keep the True ones.', {
          lang: 'py', scene: S.filterRows, code: 'df\ndf["age"] > 30                # the mask\ndf[df["age"] > 30]\ndf[(df["age"] > 30) & (df["city"] == "Lux")]\ndf[df["city"].isin(["Lux", "Metz"])]\ndf.query("age > 30 and city == \'Lux\'")\ndf[df["age"] > 30 and df["city"] == "Lux"]   # ValueError: use & here', data: 'import pandas as pd\ndf = pd.DataFrame({"name": ["Ana", "Ben", "Cleo"], "age": [31, 25, 48], "city": ["Lux", "Metz", "Trier"]})',
          why: 'Brackets are required, because & runs before > in Python.', alt: 'query() is easier to read for long conditions. In dplyr: filter(age > 30, city == "Lux").', hood: '& works row by row. "and" wants a single True or False, so it raises an error on a column.',
        }),
        idea('Verbs in a chain', 'Each method returns a new table. So you can put the next one behind it.', {
          lang: 'py', code: '(df.assign(total=lambda d: d["qty"] * d["price"])\n   .query("total > 5")\n   .sort_values("total", ascending=False)\n   .head(2))\ndf.drop(columns="price")        # a new table, df is unchanged\nprint(df.sort_values("qty", inplace=True))   # None: inplace gives nothing back\n\nqty = df["qty"].to_numpy()\nqty[0] = 99                     # ValueError: a read-only view in pandas 3\nqty = df["qty"].to_numpy(copy=True)\nqty[0] = 99                     # your own copy', data: 'import pandas as pd\ndf = pd.DataFrame({"item": ["tea", "oats", "mate"], "qty": [3, 1, 2], "price": [2, 3, 5]})', why: 'It reads from top to bottom, like a pipe in R.', alt: 'pipe puts your own function into the chain: df.pipe(clean).', hood: 'The lambda gets the table as it is at that step. So it can use columns made one line earlier.',
        }),
        predict('select-p1', 'py', 'You want people over 30 in Lux. What happens?', 'df[df["age"] > 30 & df["city"] == "Lux"]', ['It works', 'Error', 'Only the first condition counts'], 1, 'Python reads 30 & df["city"] first, which makes no sense. This was question 4 in your level quiz. Brackets around each condition fix it.', { data: 'import pandas as pd\ndf = pd.DataFrame({"age": [31, 48], "city": ["Lux", "Metz"]})' }),
        code('select-c1', 'py', 'Keep orders of tea or bun with a qty of at least 2. Store in `out`.', {
          setup: cafe, start: 'out = ', sol: 'out = orders[orders["item"].isin(["tea", "bun"]) & (orders["qty"] >= 2)]', tests: ['out'],
          hints: ['isin(["tea", "bun"]) replaces two comparisons.', 'Brackets around (orders["qty"] >= 2).'], why: 'isin is the pandas version of %in% in R.',
          walk: ['`isin([...])` gives a mask: is the item one of these?', '`(orders["qty"] >= 2)` is the second mask. A missing qty counts as False.', '`&` combines them row by row.', '`orders[mask]` keeps the True rows.'],
          ask: [['How do you say "not tea"?', ['not orders["item"] == "tea"', '~(orders["item"] == "tea")', '!orders["item"]'], 1, '~ flips a mask. Python\'s "not" works on single values only. != "tea" is fine as well.'], ['What index does the result have?', ['0, 1, 2, ...', 'The original row labels'], 1, 'Use reset_index(drop=True) for fresh numbers.']],
        }),
        idea('loc by name, iloc by position', 'Rows first, then columns.', {
          lang: 'py', code: 'df.loc[df["kg"] > 10, ["name", "kg"]]   # mask + names\ndf.loc[df["kg"] < 0, "kg"] = 0          # change in place\ndf.iloc[0]        # first row\ndf.iloc[:2, 1:]   # positions, end not included\ndf["kg"]          # Series\ndf[["kg"]]        # DataFrame', data: 'import pandas as pd\ndf = pd.DataFrame({"name": ["Rex", "Mio", "Bob"], "kg": [30, 4, -1], "age": [7, 2, 5]})',
          why: 'loc does filter and select in one step, and it is the right way to change cells.', alt: 'df.at["Ana", "kg"] for a single cell.', hood: 'loc slices include the end, because labels have no "one before". iloc slices do not.',
        }),
        predict('select-p2', 'py', 'pandas 3. Does this change df?', 'df[df["kg"] < 0]["kg"] = 0\ndf', ['Yes', 'No, it changes a temporary copy'], 1, 'df[mask] makes a new table. You change that one and throw it away. Use df.loc[df["kg"] < 0, "kg"] = 0.', { data: 'import pandas as pd\ndf = pd.DataFrame({"name": ["Rex", "Bob"], "kg": [30, -1]})' }),
        code('select-c2', 'py', 'Fix `pets` in place: where `kg` is negative, set it to missing (`None`). Then store in `light` the names of pets under 10 kg, as a list.', {
          setup: 'import pandas as pd\npets = pd.DataFrame({"name": ["Rex", "Mio", "Bo"], "kg": [30.0, 4.0, -1.0]})', start: '', sol: 'pets.loc[pets["kg"] < 0, "kg"] = None\nlight = pets.loc[pets["kg"] < 10, "name"].tolist()', tests: ['pets', 'light'], must: ['.loc'],
          hints: ['pets.loc[mask, "kg"] = None', 'pets.loc[mask, "name"].tolist()'], why: 'Missing values never pass a comparison, so Bo is not in the list.',
          walk: ['`pets.loc[mask, "kg"] = None` writes to one column, only where the mask is True.', 'In a number column None becomes NaN.', '`NaN < 10` is False, so Bo is left out.', '`.tolist()` gives a plain Python list.'],
          ask: [['How do you find the missing rows?', ['pets["kg"] == None', 'pets["kg"].isna()', 'pets["kg"] == "NaN"'], 1, 'NaN is not equal to anything, not even itself.'], ['What does pets["kg"].mean() do with NaN?', ['Returns NaN', 'Skips it'], 1, 'pandas skips. R gives NA unless you say na.rm = TRUE.']],
        }),
        code('select-c3', 'py', 'One chain: add `total` = qty × price, keep rows where total is above 2, sort by total with the highest first, show only shop and total, with a fresh index. Store in `out`.', {
          setup: cafe, start: 'out = (\n    orders\n    \n)', sol: 'out = (\n    orders\n    .assign(total=lambda d: d["qty"] * d["price"])\n    .query("total > 2")\n    .sort_values("total", ascending=False)\n    [["shop", "total"]]\n    .reset_index(drop=True)\n)', tests: ['out'], must: ['assign', 'sort_values'],
          hints: ['assign(total=lambda d: d["qty"] * d["price"])', 'Then .query(...), .sort_values(...), [[...]], .reset_index(drop=True).'], why: 'Brackets around the chain let you put one step per line, like a pipe in R.', boss: true,
          walk: ['`assign` returns a new table with one more column.', 'The `lambda d:` gets the table as it is at that point in the chain.', '`query("total > 2")` filters. The missing total drops out.', '`[["shop", "total"]]` picks columns, `reset_index(drop=True)` renumbers.'],
          ask: [['Why a lambda instead of orders["qty"]?', ['It is faster', 'It sees the table in the middle of the chain, not the old one'], 1, 'After an earlier filter or rename, orders would be out of date.'], ['What does ascending=[True, False] do with two columns?', ['Sorts the first up, the second down', 'Error'], 0, 'One setting per sort column.']],
        }),
      ],
      cards: [
        card('select-k1', 'pandas: two conditions', 'df[(df["a"] > 1) & (df["b"] == "x")]'),
        card('select-k2', 'pandas: set b to 0 where a is negative', 'df.loc[df["a"] < 0, "b"] = 0'),
        card('select-k3', 'pandas: df["a"] vs df[["a"]]', 'Series vs DataFrame with one column'),
        card('select-k4', 'pandas: loc vs iloc', 'loc uses labels and includes the end. iloc uses positions and does not.'),
        oral('select-k5', 'Match these dplyr verbs to pandas: filter, select, mutate, arrange.', 'filter: df[mask] or query. select: df[[...]]. mutate: assign. arrange: sort_values.'),
      ],
    },
    {
      id: 'groupby', title: 'groupby', blurb: 'agg, transform, size', lang: 'py',
      steps: [
        idea('Split, apply, combine', 'Read it as a sentence: per shop, take qty, add it up.', {
          lang: 'py', scene: S.groupAgg, code: 'df\ndf.groupby("shop")["qty"].sum()\ndf.groupby("shop").agg(\n    total=("qty", "sum"),\n    orders=("qty", "size"),\n)\ndf.groupby(["shop", "item"]).size()\nfor name, part in df.groupby("shop"):   # a group is a small table\n    print(name, part["qty"].tolist())', data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["Aldo", "Bea", "Aldo", "Bea"], "item": ["tea", "tea", "tea", "oats"], "qty": [1, 3, 2, 5]})',
          why: 'Named agg gives you clean column names straight away.', alt: 'value_counts() if you only want to count one column.', hood: 'Group labels move to the index. Add as_index=False or .reset_index() to get them back as columns.',
        }),
        predict('groupby-p1', 'py', 'qty has one missing value for Bix, who has 3 rows. What is the difference?', 'g = df.groupby("shop")["qty"]\ng.size()\ng.count()', ['None', 'size says 3, count says 2 for Bix', 'size says 2, count says 3'], 1, 'size counts rows. count counts known values.', { data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["Aldo", "Bix", "Bix", "Bix"], "qty": [1, 2, None, 4]})' }),
        code('groupby-c1', 'py', 'Keep orders with a price above 2.6. Then total qty per shop, highest first. Store the Series in `out`.', {
          setup: cafe, start: 'out = ', sol: 'out = (orders[orders["price"] > 2.6]\n       .groupby("shop")["qty"].sum()\n       .sort_values(ascending=False))', tests: ['out'],
          hints: ['Filter, then .groupby("shop")["qty"].sum()', 'Then .sort_values(ascending=False)'], why: 'Filter, group, aggregate, sort. Most questions about data have this shape.',
          walk: ['The mask keeps rows with price above 2.6.', '`.groupby("shop")` sorts rows into piles. Nothing is computed yet.', '`["qty"].sum()` adds up each pile, skipping the missing one.', '`.sort_values(ascending=False)` puts the biggest first.'],
          ask: [['Where are the shop names in the result?', ['In a column', 'In the index'], 1, 'out["Bix"] works. reset_index() makes them a column.'], ['You only need the top 2. What do you add?', ['.head(2)', '.max(2)', '[2]'], 0, 'Or use .nlargest(2) instead of sorting.']],
        }),
        idea('transform: give it back to every row', 'Same length as before. So it fits as a new column.', {
          lang: 'py', scene: S.groupTransform, code: 'df["avg"] = df.groupby("team")["pts"].transform("mean")\ndf["share"] = df["pts"] / df.groupby("team")["pts"].transform("sum")', data: 'import pandas as pd\ndf = pd.DataFrame({"team": ["a", "a", "b", "b"], "pts": [1, 3, 10, 30]})',
          why: 'agg shrinks to one row per group. transform keeps your table.', alt: 'dplyr: mutate(avg = mean(pts), .by = team).', hood: 'pandas lines the result up by index, so each row gets its own group\'s value.',
        }),
        code('groupby-c2', 'py', 'Add a column `share` to `sales`: each amount divided by the total of its region.', {
          setup: 'import pandas as pd\nsales = pd.DataFrame({"region": ["N", "S", "N", "S"], "amount": [30, 10, 70, 30]})', start: 'sales["share"] = ', sol: 'sales["share"] = sales["amount"] / sales.groupby("region")["amount"].transform("sum")', tests: ['sales'], must: ['transform'],
          hints: ['You need the region total on every row: transform("sum").', 'amount / that'], why: 'The total has to be as long as the column you divide. transform does that.',
          walk: ['`groupby("region")["amount"]` makes two piles.', '`.transform("sum")` gives 100, 40, 100, 40: one value per row.', 'Dividing works row by row: 0.3, 0.25, 0.7, 0.75.'],
          ask: [['What would .sum() give instead of .transform("sum")?', ['The same', 'Two values, and a column full of NaN'], 1, 'Its index is N and S, not 0 to 3. Nothing lines up.'], ['How do you keep only regions with a total above 50?', ['sales[sales.groupby("region")["amount"].transform("sum") > 50]', 'sales.groupby("region") > 50', 'sales["amount"] > 50'], 0, 'transform gives a mask of the right length. groupby(...).filter(lambda g: ...) also works.']],
        }),
        code('groupby-c3', 'py', 'Per `shop`: `orders` (number of rows), `known` (orders with a known qty), `best` (highest price). Use named `agg` and make shop a normal column. Store in `out`.', {
          setup: cafe, start: 'out = ', sol: 'out = orders.groupby("shop", as_index=False).agg(\n    orders=("item", "size"),\n    known=("qty", "count"),\n    best=("price", "max"),\n)', tests: ['out'], must: ['agg'],
          hints: ['.agg(new_name=("column", "function"))', 'as_index=False, or .reset_index() at the end.'], why: 'new_name=(column, function): one line per result.',
          walk: ['`as_index=False` keeps shop as a column.', '`orders=("item", "size")` counts rows.', '`known=("qty", "count")` skips the missing one.', '`best=("price", "max")` picks the highest price.'],
          ask: [['How do you pass your own function?', ['spread=("price", lambda s: s.max() - s.min())', 'spread="price".max()', 'Not possible'], 0, 'It gets the column of one group as a Series.'], ['Which is faster, "mean" or lambda s: s.mean()?', ['"mean"', 'The lambda'], 0, 'Names in quotes use fast built-in code.']],
        }),
        code('groupby-c4', 'py', 'For each `day`, find the best-selling item. Store in `top` the full rows (day, item, qty) with the highest qty per day, sorted by day, with a fresh index.', {
          setup: 'import pandas as pd\nlog = pd.DataFrame({\n    "day": [1, 1, 2, 2, 2],\n    "item": ["tea", "bun", "tea", "jam", "bun"],\n    "qty": [5, 8, 3, 2, 9],\n})', start: 'top = ', sol: 'top = log.loc[log.groupby("day")["qty"].idxmax()].sort_values("day").reset_index(drop=True)', tests: ['top'],
          hints: ['idxmax() gives the row label of the highest value per group.', 'log.loc[those labels] fetches the full rows.'], why: 'max tells you how much, idxmax tells you which row.', boss: true,
          walk: ['`groupby("day")["qty"].idxmax()` gives row labels: 1 and 4.', '`log.loc[[1, 4]]` fetches those rows with all columns.', '`reset_index(drop=True)` numbers them from 0.'],
          ask: [['Another way to the same rows?', ['Sort by qty down, then groupby("day").head(1)', 'groupby("day").max()', 'log.max()'], 0, 'groupby.max() takes the maximum of each column separately. You could get an item that does not belong to that qty.'], ['What does idxmax do with a tie?', ['Returns both', 'Returns the first one'], 1, 'To keep ties: compare qty with transform("max").']],
        }),
      ],
      cards: [
        card('groupby-k1', 'pandas: total amount per region, highest first', 'df.groupby("region")["amount"].sum().sort_values(ascending=False)'),
        card('groupby-k2', 'pandas: group mean on every row', 'df.groupby("g")["x"].transform("mean")'),
        card('groupby-k3', 'pandas: size vs count', 'size counts rows, count counts non-missing values'),
        card('groupby-k4', 'pandas: row with the highest x per group', 'df.loc[df.groupby("g")["x"].idxmax()]'),
        oral('groupby-k5', 'agg or transform: how do you decide?', 'One row per group: agg. Keep all rows and compare each with its group: transform.'),
      ],
    },
    {
      id: 'reshape', title: 'melt and pivot', blurb: 'long, wide, pivot_table', lang: 'py',
      steps: [
        idea('melt: wide to long', 'id_vars stay. All other columns fold down.', {
          lang: 'py', scene: S.longer, code: 'df\ndf.melt(id_vars="shop", var_name="year", value_name="sales")', data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["A", "B"], "2025": [5, 3], "2026": [7, 4]})',
          why: 'Then you can group by year, filter by year and plot by year.', alt: 'tidyr: pivot_longer(-shop, names_to = "year", values_to = "sales").', hood: 'Column names are text. So the new year column holds "2025", not 2025. Convert it.',
        }),
        code('reshape-c1', 'py', 'Melt `temps` into columns city, year, temp. Make year an integer. Store in `long`.', {
          setup: 'import pandas as pd\ntemps = pd.DataFrame({"city": ["Lux", "Metz"], "2024": [10.1, 11.0], "2025": [10.4, 11.3]})', start: 'long = ', sol: 'long = temps.melt(id_vars="city", var_name="year", value_name="temp").assign(year=lambda d: d["year"].astype(int))', tests: ['long'], must: ['melt'],
          hints: ['melt(id_vars="city", var_name=..., value_name=...)', '.assign(year=lambda d: d["year"].astype(int))'], why: 'This was question 7 in your level quiz. id_vars: what stays. var_name: where names go. value_name: where cells go.',
          walk: ['`id_vars="city"` says what to repeat on each row.', 'Column names go to `year`, cells to `temp`.', '2 cities times 2 years gives 4 rows.', '`astype(int)` turns "2024" into a number.'],
          ask: [['What if you leave out id_vars?', ['Error', 'City is folded down too', 'Same result'], 1, 'Then nobody knows which row belongs to which city.'], ['A table has 100 rows, 1 id column and 12 month columns. Rows after melt?', ['112', '1200', '100'], 1, '100 × 12.']],
        }),
        idea('pivot and pivot_table: long to wide', 'pivot moves cells. pivot_table also summarises.', {
          lang: 'py', scene: S.wider, code: 'df.pivot(index="shop", columns="year", values="sales")\ndf.pivot_table(index="shop", columns="item",\n               values="sales", aggfunc="sum", fill_value=0)\ndf.pivot_table(index="shop", columns="item",\n               values="sales", aggfunc="sum", margins=True)   # adds totals\ndf.pivot(index="shop", columns="item", values="sales")   # ValueError: doubles', data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["A", "A", "B"], "year": [2025, 2026, 2025], "item": ["tea", "tea", "oats"], "sales": [5, 7, 3]})',
          why: 'If a combination appears twice, pivot stops with an error. pivot_table needs to know how to combine: aggfunc.', alt: 'groupby([...]).sum().unstack() gives the same table.', hood: 'unstack moves the inner index level to columns. stack does the reverse.',
        }),
        predict('reshape-p1', 'py', 'Aldo sold tea twice. What happens?', 'df.pivot(index="shop", columns="item", values="qty")', ['Adds both', 'Takes the last one', 'ValueError: duplicate entries'], 2, 'One cell cannot hold two values. Use pivot_table with aggfunc="sum".', { data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["Aldo", "Aldo", "Bea"], "item": ["tea", "tea", "tea"], "qty": [1, 2, 3]})' }),
        code('reshape-c2', 'py', 'Make a table with one row per shop and one column per item, showing total qty, with 0 where nothing was sold. Store in `tab`.', {
          setup: cafe, start: 'tab = ', sol: 'tab = orders.pivot_table(index="shop", columns="item", values="qty", aggfunc="sum", fill_value=0)', tests: ['tab'],
          hints: ['pivot_table(index=, columns=, values=, aggfunc=, fill_value=)'], why: 'index: rows. columns: columns. values: what is in the cells. aggfunc: how to combine.',
          walk: ['`index="shop"` gives one row per shop.', '`columns="item"` gives one column per item.', '`aggfunc="sum"` adds up when a pair appears more than once.', '`fill_value=0` fills pairs that never appear.'],
          ask: [['What is the default aggfunc?', ['sum', 'mean', 'count'], 1, 'A common surprise. Always write it out.'], ['How do you turn shop back into a column?', ['tab.reset_index()', 'tab.melt()', 'tab.columns'], 0, 'After a pivot, the labels are in the index.']],
        }),
        code('reshape-c3', 'py', 'Which shop grew the most from 2024 to 2025? `sales` is long. Store in `growth` a Series (shop → difference), highest first, and the winner\'s name in `winner`.', {
          setup: 'import pandas as pd\nsales = pd.DataFrame({\n    "shop": ["Aldo", "Aldo", "Bix", "Bix", "Cora", "Cora"],\n    "year": [2024, 2025, 2024, 2025, 2024, 2025],\n    "eur": [50, 65, 80, 70, 20, 41],\n})', start: '', sol: 'wide = sales.pivot(index="shop", columns="year", values="eur")\ngrowth = (wide[2025] - wide[2024]).sort_values(ascending=False)\nwinner = growth.index[0]', tests: ['growth', 'winner'],
          hints: ['Go wide, so both years are in one row.', 'Subtract the columns: wide[2025] - wide[2024].'], why: 'Comparing two time points is easiest side by side.', boss: true,
          walk: ['`pivot` puts 2024 and 2025 next to each other.', 'The column names are the numbers 2024 and 2025, not text.', 'Subtracting gives one value per shop.', 'After sorting, the first index label is the winner.'],
          ask: [['Which line skips the sorting?', ['growth.idxmax()', 'growth.max()', 'growth.argmax()'], 0, 'idxmax gives the label. max the value. argmax the position.'], ['With 10 years in order, how do you get the change from year to year?', ['sales.groupby("shop")["eur"].diff()', 'sales["eur"].sum()', 'sales.pivot()'], 0, 'diff inside groupby stays within each shop.']],
        }),
      ],
      cards: [
        card('reshape-k1', 'pandas: wide to long', 'df.melt(id_vars="id", var_name="name", value_name="value")'),
        card('reshape-k2', 'pandas: pivot vs pivot_table', 'pivot only moves cells and fails on duplicates. pivot_table combines them with aggfunc.'),
        card('reshape-k3', 'pandas: move the inner index level to columns', '.unstack()'),
        oral('reshape-k4', 'Compare melt and pivot_longer.', 'Same idea. melt names what stays (id_vars). pivot_longer names what folds (cols). Both need names for the new name column and value column.'),
      ],
    },
    {
      id: 'merge', title: 'merge and concat', blurb: 'how=, validate, indicator', lang: 'py',
      steps: [
        idea('merge is a join', 'how= decides which rows survive.', {
          lang: 'py', scene: S.joins, code: 'people.merge(orders, on="id", how="left")\npeople.merge(rooms, left_on="id", right_on="person")\npeople.merge(orders, on="id", how="outer", indicator=True)\npeople.merge(rooms, left_on="id", right_on="person", validate="one_to_one")\npeople.merge(orders, on="id", validate="one_to_one")   # MergeError: id 1 is there twice', data: 'import pandas as pd\npeople = pd.DataFrame({"id": [1, 2, 3], "name": ["Ana", "Ben", "Cleo"]})\norders = pd.DataFrame({"id": [1, 1, 9], "item": ["tea", "mate", "rice"]})\nrooms = pd.DataFrame({"person": [1, 2], "room": ["A", "B"]})',
          why: 'The default is inner, which drops rows without saying so. Write how= every time.', alt: 'df.join(other) matches on the index. dplyr has a separate function for each type.', hood: 'indicator=True adds a column _merge that says where each row came from.',
        }),
        predict('merge-p1', 'py', 'Left ids: 1, 2, 2. Right ids: 2, 2, 3. How many rows from an inner merge?', '', ['2', '3', '4'], 2, 'Each of the two left 2s matches both right 2s: 2 × 2 = 4. That is how tables explode.'),
        code('merge-c1', 'py', 'Add the `city` from `shops` to every order, keeping all orders. Then store in `unknown` the number of orders without a city.', {
          setup: 'import pandas as pd\norders = pd.DataFrame({"shop": ["Aldo", "Bix", "Cora", "Bix"], "qty": [2, 5, 1, 3]})\nshops = pd.DataFrame({"name": ["Aldo", "Bix", "Duo"], "city": ["Lux", "Metz", "Trier"]})', start: 'out = \nunknown = ', sol: 'out = orders.merge(shops, left_on="shop", right_on="name", how="left")\nunknown = out["city"].isna().sum()', tests: ['out["shop"].tolist()', 'out["city"].fillna("?").tolist()', 'int(unknown)', 'len(out)'],
          hints: ['Key names differ: left_on="shop", right_on="name".', 'Count with .isna().sum().'], why: 'A left merge plus counting NaN shows how complete your lookup table is.',
          walk: ['`how="left"` keeps all four orders.', '`left_on` and `right_on` name the key on each side.', 'Cora is not in shops, so its city is NaN.', '`isna().sum()` counts those.'],
          ask: [['len(out) is larger than len(orders). What is wrong?', ['Nothing', 'A name appears twice in shops'], 1, 'validate="many_to_one" would have stopped with an error.'], ['How do you list the names missing in shops?', ['orders[~orders["shop"].isin(shops["name"])]', 'orders - shops', 'orders.merge(shops)'], 0, 'This is pandas\' anti join.']],
        }),
        idea('concat stacks tables', 'axis=0 underneath, axis=1 side by side.', {
          lang: 'py', code: 'jan = pd.DataFrame({"shop": ["A", "B"], "eur": [5, 3]})\nfeb = pd.DataFrame({"shop": ["A"], "eur": [7]}, index=[1])\npd.concat([jan, feb], ignore_index=True)\npd.concat([jan, feb], keys=["jan", "feb"])   # remember the source\npd.concat([jan, feb], axis=1)                # lines up by index!', data: 'import pandas as pd',
          why: 'Use it for the same kind of data in several files.', alt: 'dplyr: bind_rows(jan, feb, .id = "month").', hood: 'Side by side it matches index labels, not positions. Different labels give NaN. Reset the index first.',
        }),
        code('merge-c2', 'py', 'Combine the monthly tables in the dict `months` into one table with an extra column `month`, and a fresh index. Store in `year`.', {
          setup: 'import pandas as pd\nmonths = {\n    "jan": pd.DataFrame({"shop": ["Aldo", "Bix"], "eur": [10, 20]}),\n    "feb": pd.DataFrame({"shop": ["Aldo", "Cora"], "eur": [12, 5]}),\n}', start: 'year = ', sol: 'year = pd.concat([df.assign(month=m) for m, df in months.items()], ignore_index=True)', tests: ['year'], must: ['concat'],
          hints: ['df.assign(month=m) adds the label to each table.', 'pd.concat([... for m, df in months.items()], ignore_index=True)'], why: 'Add the label before stacking. Afterwards you cannot tell the rows apart.',
          walk: ['`months.items()` gives the name and the table.', '`df.assign(month=m)` fills a column with the name.', '`pd.concat([...])` stacks all at once.', '`ignore_index=True` numbers the rows from 0.'],
          ask: [['Why not concat inside a loop, one by one?', ['It gives wrong results', 'Each time everything is copied again'], 1, 'Collect in a list, concat once. Same rule as growing vectors in R.'], ['One table has an extra column. What happens?', ['Error', 'The others get NaN there'], 1, 'join="inner" would keep only shared columns.']],
        }),
        code('merge-c3', 'py', 'Compare two guest lists. Build `status`: a dict from name to "both", "left_only" or "right_only", using an outer merge with `indicator=True`.', {
          setup: 'import pandas as pd\ninvited = pd.DataFrame({"name": ["Ana", "Ben", "Cleo"]})\ncame = pd.DataFrame({"name": ["Ben", "Dan"]})', start: 'm = \nstatus = ', sol: 'm = invited.merge(came, on="name", how="outer", indicator=True)\nstatus = dict(zip(m["name"], m["_merge"].astype(str)))', tests: ['status'], must: ['indicator'],
          hints: ['how="outer", indicator=True adds a column _merge.', 'dict(zip(m["name"], m["_merge"]))'], why: 'One merge answers three questions: who came, who did not, who was not invited.', boss: true,
          walk: ['`how="outer"` keeps names from both lists.', '`indicator=True` adds `_merge`.', '`zip` pairs each name with its status, `dict` stores the pairs.'],
          ask: [['Which rows form the anti join "invited but absent"?', ['_merge == "left_only"', '_merge == "both"', '_merge == "right_only"'], 0, 'Only on the left list.'], ['When would you use this at work?', ['To check that two data sources agree', 'To sort data'], 0, 'It is the quickest check after any merge.']],
        }),
      ],
      cards: [
        card('merge-k1', 'pandas: the default of how in merge', '"inner". It drops rows without a match.'),
        card('merge-k2', 'pandas: keep rows of a whose id is not in b', 'a[~a["id"].isin(b["id"])]'),
        card('merge-k3', 'pandas: stack tables with a fresh index', 'pd.concat([a, b], ignore_index=True)'),
        oral('merge-k4', 'After a merge you suddenly have far more rows. Explain and fix.', 'The key is not unique on at least one side, so every match is multiplied. Check with duplicated(), clean up or aggregate first, and use validate= to catch it next time.'),
      ],
    },
    {
      id: 'cleaning', title: 'Messy data', blurb: '.str, explode, dates, missing', lang: 'py',
      steps: [
        idea('.str works on the whole column', 'All the text tools you know, and regex too.', {
          lang: 'py', code: 'df["name"].str.strip().str.lower()\ndf["name"].str.contains("ana", case=False, na=False)\ndf["code"].str.extract(r"(\\w+)-(\\d+)")     # 2 columns\ndf["code"].str.replace(r"-\\d+$", "", regex=True)', data: 'import pandas as pd\ndf = pd.DataFrame({"name": [" Ana ", "Ben", None], "code": ["LU-42", "FR-7", "LU-9"]})',
          why: 'Missing values pass through without an error.', alt: 'R: str_* functions inside mutate.', hood: 'Repeat .str for every step. regex=True is needed in replace, or the pattern is taken literally.',
        }),
        idea('Read it right the first time', 'Name the types while reading. Then nothing is guessed.', {
          lang: 'py', code: 'text = """id;day;eur\n007;03.11.2026;5,40\n008;04.11.2026;-"""\npd.read_csv(io.StringIO(text), sep=";").dtypes   # id lost its zeros, eur is text\ndf = pd.read_csv(io.StringIO(text), sep=";", decimal=",",\n                 dtype={"id": str}, na_values=["-"],\n                 parse_dates=["day"], date_format="%d.%m.%Y")\ndf\ndf.dtypes\n\npd.to_numeric(pd.Series(["1", "x"]), errors="coerce")   # bad text: NaN\npd.Series([1, None]), pd.Series([1, None], dtype="Int64")   # NaN makes floats, pd.NA does not\ndf.mean(numeric_only=True)', data: 'import io\nimport pandas as pd', why: 'The id 007 becomes 7 if you let pandas guess. You only notice when a join fails.', alt: 'astype changes types later: df.astype({"id": str}). Excel: pd.read_excel with sheet_name.', hood: 'Missing values have three faces: NaN for numbers, NaT for dates, pd.NA for the newer types. isna finds them all. isnull is the same function.',
        }),
        code('cleaning-c1', 'py', 'Clean `price`: "€ 1,200" should become 1200.0. What cannot be read becomes NaN. Store the Series in `eur`.', {
          setup: 'import pandas as pd\nprice = pd.Series(["€ 1,200", "350", " € 80 ", "ask us"])', start: 'eur = ', sol: 'eur = pd.to_numeric(price.str.replace(r"[^\\d.]", "", regex=True), errors="coerce")', tests: ['eur'],
          hints: ['Remove everything that is not a digit or dot: [^\\d.]', 'pd.to_numeric(..., errors="coerce") turns the rest into NaN.'], why: 'Describe what to keep. Listing everything you want to remove never ends.',
          walk: ['`[^\\d.]` means any character that is not a digit or a dot.', 'Replacing those with nothing leaves "1200", "350", "80", "".', '`errors="coerce"` turns the empty text into NaN.'],
          ask: [['What would .astype(float) do here?', ['The same', 'Stop with an error'], 1, 'Good when bad values must not exist. coerce is good when you want to count them.'], ['What should you check right after?', ['eur.isna().sum()', 'eur.head()', 'eur.dtype'], 0, 'How many did not survive, and why?']],
        }),
        idea('split, then explode', 'From one packed cell to one row per item.', {
          lang: 'py', scene: S.explode, code: 'df.assign(parts=df["parts"].str.split(";"))\ndf.assign(parts=df["parts"].str.split(";")).explode("parts")\n\n# two lists in step with each other\npairs = pd.DataFrame({"id": [["p1", "p2"]], "gene": [["A", "B"]]})\npairs.explode(["id", "gene"])', data: 'import pandas as pd\ndf = pd.DataFrame({"kit": ["k1", "k2"], "parts": ["a;b", "c"]})',
          why: 'Then groupby, value_counts and merge work again.', alt: 'tidyr: separate_longer_delim(parts, delim = ";").', hood: 'explode repeats the index. Add reset_index(drop=True) or ignore_index=True.',
        }),
        code('cleaning-c2', 'py', 'Which ingredient is used in the most dishes? Build `long` with one row per dish and part, trimmed. Then store `counts` (part → number of dishes, highest first).', {
          setup: 'import pandas as pd\nmenu = pd.DataFrame({"dish": ["soup", "pie", "salad"], "parts": ["leek; salt", "flour; salt; leek", "salt"]})', start: 'long = \ncounts = ', sol: 'long = (menu.assign(parts=menu["parts"].str.split(";"))\n        .explode("parts", ignore_index=True)\n        .assign(parts=lambda d: d["parts"].str.strip()))\ncounts = long["parts"].value_counts()', tests: ['long', 'counts'], must: ['explode'],
          hints: ['.str.split(";") gives lists, .explode("parts") gives rows.', 'Trim after exploding with .str.strip().'], why: 'A list inside a cell is not tidy. Explode first, count second.',
          walk: ['`str.split(";")` turns each text into a list.', '`explode` gives each list item its own row and repeats the dish.', '`str.strip()` removes the space after the semicolon.', '`value_counts()` counts and sorts.'],
          ask: [['Forgetting strip() would do what?', ['Nothing', '"salt" and " salt" count as two things'], 1, 'Spaces you cannot see are a classic reason for wrong counts.'], ['How many parts per dish, without exploding?', ['menu["parts"].str.split(";").str.len()', 'len(menu["parts"])', 'menu["parts"].count()'], 0, '.str.len() also works on lists.']],
        }),
        idea('Dates and gaps', 'Turn text into real dates, then ask for parts.', {
          lang: 'py', code: 'd = pd.to_datetime(df["day"], format="%d/%m/%Y")\nd.dt.month; d.dt.day_name()\ndf.set_index(d).resample("ME")["eur"].sum()   # per month\n\ndf["eur"].fillna(0)\ndf["eur"].ffill()          # carry the last value on\ndf["eur"].bfill()          # or take the next one\ndf["eur"].interpolate()    # a straight line between neighbours\ndf.dropna(subset=["eur"])', data: 'import pandas as pd\ndf = pd.DataFrame({"day": ["30/10/2026", "03/11/2026", "05/11/2026"], "eur": [5, None, 9]})',
          why: 'As text, "02/11" comes before "10/01". As dates, the order is right.', alt: 'R: as.Date(x, "%d/%m/%Y") or lubridate::dmy().', hood: 'Always give a format. Otherwise 03/04 could be March or April.',
        }),
        predict('cleaning-p1', 'py', 'A sensor reports only when the value changes. How do you fill the gaps?', 's = pd.Series([20, None, None, 21])', ['s.fillna(0)', 's.ffill()', 's.dropna()'], 1, 'No report means "same as before". Filling should always match why the value is missing.', { data: 'import pandas as pd' }),
        code('cleaning-c3', 'py', 'Total `eur` per month from `log` (day/month/year). Store in `monthly` a Series with the index 10, 11 (month numbers).', {
          setup: 'import pandas as pd\nlog = pd.DataFrame({"day": ["03/11/2026", "28/10/2026", "15/11/2026"], "eur": [10, 5, 7]})', start: 'monthly = ', sol: 'month = pd.to_datetime(log["day"], format="%d/%m/%Y").dt.month\nmonthly = log.groupby(month)["eur"].sum()', tests: ['monthly'], must: ['to_datetime'],
          hints: ['pd.to_datetime(log["day"], format="%d/%m/%Y").dt.month', 'groupby also accepts a Series of the same length.'], why: 'You can group by something you just computed. It does not have to be a column.',
          walk: ['`to_datetime` with a format reads day first.', '`.dt.month` pulls out 11, 10, 11.', '`groupby(month)` uses these as labels.', '`["eur"].sum()` adds up per month.'],
          ask: [['Data from two years: what goes wrong with .dt.month?', ['Nothing', 'November 2025 and 2026 are mixed together'], 1, 'Use .dt.to_period("M") or resample("ME").'], ['What does .dt stand for?', ['Date tools for a column', 'Data type'], 0, 'Like .str for text.']],
        }),
        code('cleaning-c4', 'py', 'Ids like "P12-1" are versions of "P12". Add `base` without the version, drop rows where the same team has the same base twice, then store in `hubs` the bases found in more than one team, sorted.', {
          setup: 'import pandas as pd\nt = pd.DataFrame({\n    "team": [1, 1, 1, 2, 2, 3],\n    "id": ["P12-1", "P12-2", "Q7", "P12", "R5-11", "Q7"],\n})', start: '', sol: 't = (t.assign(base=t["id"].str.replace(r"-\\d+$", "", regex=True))\n      .drop_duplicates(["team", "base"]))\nn = t["base"].value_counts()\nhubs = sorted(n[n > 1].index)', tests: ['t["base"].tolist()', 'hubs'],
          hints: ['Remove a dash and digits at the end: r"-\\d+$".', 'drop_duplicates(["team", "base"]), then value_counts().'], why: 'Clean the id, remove doubles, then count. In another order the numbers are wrong.', boss: true,
          walk: ['`-\\d+$` is a dash, digits, then the end of the text.', '`drop_duplicates(["team", "base"])` keeps one row per pair.', '`value_counts()` now counts teams, not versions.', '`n[n > 1].index` gives the names that appear more than once.'],
          ask: [['Why is the $ important?', ['It is faster', 'It only matches at the end, so "A-12-x" is left alone'], 1, 'Without it, dashes in the middle would be hit too.'], ['What share of teams has at least one hub?', ['t["base"].isin(hubs).groupby(t["team"]).any().mean()', 'len(hubs) / len(t)', 't["base"].isin(hubs).mean()'], 0, 'any per team gives True or False. The mean of that is the share.']],
        }),
      ],
      cards: [
        card('cleaning-k1', 'pandas: text to number, failures to NaN', 'pd.to_numeric(s, errors="coerce")'),
        card('cleaning-k2', 'pandas: "a;b" to two rows', 'df.assign(x=df["x"].str.split(";")).explode("x")'),
        card('cleaning-k3', 'pandas: carry the last known value forward', 's.ffill()'),
        card('cleaning-k4', 'pandas: rows whose text contains "lux", any case', 'df[df["x"].str.contains("lux", case=False, na=False)]'),
        oral('cleaning-k5', 'How do you decide what to do with missing values?', 'First ask why they are missing. "No change" suggests carrying forward, "nothing happened" suggests 0, "not measured" means leave it or drop it. Report how many there were.'),
        card('cleaning-k9', 'pandas: keep an id such as 007 as text', 'pd.read_csv(path, dtype={"id": str})'),
      ],
    },
  ],
}
