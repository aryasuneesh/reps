export default String.raw`
# np.array() ; np.array
Turns a list into a NumPy array. Then maths works on all values at once.
> x = [1, 2, 3]
> np.array(x) + 1
> x + [1]
= The array holds raw numbers of one type, side by side in memory. The loop runs in fast C code.
! On a list, + means "stick together". On an array, it means "add".

# np.array([1, 2.5])
Mixed whole and decimal numbers: all become decimals.
> np.array([1, 2.5])
> np.array([1, "a"]).dtype
= An array has exactly one dtype. NumPy takes the loosest type that fits everything.
! One text in the list turns all numbers into text.

# int8 ; int64
Whole numbers with a fixed size in bits. int8 goes from -128 to 127.
> np.array([1, 2], dtype="int8").nbytes, np.array([1, 2], dtype="int64").nbytes
> np.array([127], dtype="int8") + np.array([1], dtype="int8")
= 8 bits have 256 patterns. After the last one it starts again at the first one. This is called overflow.
! NumPy does not warn about this in arrays.

# np.empty
Reserves space for an array without filling it.
$ a = np.empty((2, 3))   # random leftovers
$ a[:] = 0               # now it is safe
= It skips the step of writing zeros. So you see whatever was in that memory before.
! Use np.zeros unless you fill every cell yourself.

# img[..., 0]
The first value along the last axis. Here: the red part of every pixel.
> img = np.zeros((2, 2, 3))
> img[0, 0] = [9, 5, 1]
> img[..., 0]
= The three dots mean "all axes before this one". Same as img[:, :, 0].

# np.add.reduce
Puts + between all values along an axis. That is a sum.
> np.add.reduce([1, 2, 3])
> np.multiply.reduce([2, 3, 4])
> np.add.accumulate([1, 2, 3])
= reduce folds an array down to one value. accumulate keeps every step on the way.

# np.sum
Adds up values, over everything or along one axis.
> a = np.array([[1, 2], [3, 4]])
> np.sum(a), a.sum(axis=0), a.sum(axis=1)
= axis names the length that disappears. No axis: all of them disappear.

# ufunc
A function that works on every value of an array, such as np.sqrt or np.add.
> np.sqrt([1, 4, 9])
> type(np.sqrt)
= Short for "universal function". The loop is in C, and it knows broadcasting. +, * and > on arrays are ufuncs too.

# reshape ~linalg
Same values, new number of rows and columns.
> a = np.arange(6)
> a.reshape(2, 3)
> a.reshape(3, -1).shape
= The numbers stay in one long row in memory. Only the note "how many per row" changes. -1 means: work it out for me.
! The total must fit. Six values never make a 4 by 2 table.

# view => new {{view}}
A second way to look at the same memory. No copy.
> a = np.arange(4)
> v = a.reshape(2, 2)
> v[0, 0] = 99
> a
= Slices and reshape give views. Picking with a list of positions or a mask gives a copy.
! Change the view and you change the original. Use .copy() to be safe.

# @ and * => {{@}} is matrix ; {{*}} is cell by cell
@ multiplies matrices: row times column, then add up. * multiplies cell by cell.
> A = np.array([[1, 2], [3, 4]])
> A @ A
> A * A
= The top left cell of A @ A is 1*1 + 2*3 = 7. The inner lengths must match: (n, k) @ (k, m) gives (n, m).

# eigenvector ; eigenvalue
A direction that a matrix only stretches. The eigenvalue is the stretch factor.
> A = np.array([[2, 0], [0, 3]])
> vals, vecs = np.linalg.eig(A)
> vals
> A @ vecs[:, 1]
= A @ v equals value * v. In PCA, the eigenvectors of the covariance are the directions in which the data spreads most.

# Slices => {{Slices}} when
A start and a stop: rows that lie next to each other.
> a = np.arange(10)
> a[2:5]
= The result is a view of the same memory, so it costs almost nothing.
! Writing to the slice writes to the original array.

# index arrays
Give a list of positions and get exactly those values, in that order.
> a = np.array([10, 20, 30])
> a[[2, 0, 0]]
> m = np.arange(9).reshape(3, 3)
> m[[0, 2], [1, 2]]
= Two lists are read as pairs: (0, 1) and (2, 2). This always makes a copy.
! Want the full block of rows 0, 2 and columns 1, 2? Use m[np.ix_([0, 2], [1, 2])].

# df.mean(axis=0)
The mean down the rows: one value per column.
> df = pd.DataFrame({"a": [1, 3], "b": [10, 20]})
> df.mean(axis=0)
> df.mean(axis=1)
= axis=0 makes the rows vanish. axis=1 makes the columns vanish.

# axis 0 ; axis 1
The numbers of the directions in an array. 0 is the first length in the shape, 1 the second.
> a = np.arange(12).reshape(3, 4)
> a.sum(axis=0).shape
> a.sum(axis=1).shape
= Shape (3, 4): axis=0 removes the 3, so 4 sums are left. axis=1 removes the 4, so 3 sums are left.

# Shape (3, 4) ; (5,) ; (5, 1)
The shape lists the length of each axis.
> np.zeros((3, 4)).shape
> np.zeros(5).shape
> np.zeros((5, 1)).shape
= (5,) is a plain row of five values with one axis. (5, 1) is a table with five rows and one column. For broadcasting this is a big difference.

# x[:, None] => {{None}} adds an axis
Inside the square brackets, None adds a new axis of length 1.
> x = np.array([1, 2, 3])
> x[:, None].shape
> x[:, None] + x
= (3, 1) and (3,) are stretched to (3, 3). So you get every value combined with every other one, without a loop. np.newaxis is the same thing.

# query()
Filters rows with a condition written as text.
> df = pd.DataFrame({"age": [25, 40], "city": ["Lux", "Trier"]})
> df.query("age > 30 and city == 'Trier'")
= pandas reads the text and looks up the column names. Here the normal words and / or work.
! For a variable from outside, put @ in front: df.query("age > @limit").

# head()
The first rows, five if you do not say how many.
> pd.DataFrame({"x": range(100)}).head(3)
= tail() gives the last ones. sample(3) gives random ones, often the better first look.

# loc
Picks by label: rows first, then columns. Also takes a mask.
> df = pd.DataFrame({"kg": [60, 80], "cm": [170, 180]}, index=["Ana", "Ben"])
> df.loc["Ana", "kg"]
> df.loc[df["kg"] > 70, ["cm"]]
= It finds row and column in one step, so assigning with df.loc[...] = value changes the real table.
! A slice such as "a":"c" includes the end here.

# iloc
Picks by position, counted from 0, like a list.
> df = pd.DataFrame({"kg": [60, 80, 70]}, index=["a", "b", "c"])
> df.iloc[0:2]
> df.loc["a":"b"]
= iloc does not care about labels. The end is left out, as in all Python slices.

# df.at["Ana", "kg"]
One single cell by its labels. Faster than loc.
> df = pd.DataFrame({"kg": [60, 80]}, index=["Ana", "Ben"])
> df.at["Ana", "kg"]
= It skips all the checks that loc needs for lists, slices and masks. iat does it by position.

# value_counts
How often each value appears in a column, largest first.
> s = pd.Series(["a", "b", "a"])
> s.value_counts()
> s.value_counts(normalize=True)
= It groups equal values with a hash table and counts them. normalize=True gives shares.
! Missing values are skipped. Use dropna=False to see them.

# Named agg ; agg
Reduces each group to one row. You choose name, column and function.
> df = pd.DataFrame({"shop": ["a", "a", "b"], "qty": [1, 3, 5]})
> df.groupby("shop").agg(total=("qty", "sum"), n=("qty", "size"))
= Each argument reads: new_name=(column, function). The function can be a name such as "sum" or your own.

# as_index=False
Keeps the group as a normal column, not as the index.
> df = pd.DataFrame({"shop": ["a", "a", "b"], "qty": [1, 3, 5]})
> df.groupby("shop", as_index=False)["qty"].sum()

# reset_index ; Reset the index
Turns the index back into a normal column and counts rows from 0 again.
> s = pd.Series([4, 5], index=pd.Index(["a", "b"], name="shop"), name="total")
> s.reset_index()
> s.reset_index(drop=True)
= With drop=True the old index is thrown away. Useful after filtering or sorting.

# groupby("team")["pts"].transform("mean") ; transform
Calculates per group, but gives one value for every original row.
> df = pd.DataFrame({"team": ["r", "b", "r"], "pts": [4, 6, 8]})
> df["avg"] = df.groupby("team")["pts"].transform("mean")
> df
= pandas makes one value per group, then spreads it back to the rows of that group. The index keeps everything in line.

# groupby([...]).sum().unstack() ; groupby
Splits the table into groups, calculates for each, puts the results together.
> df = pd.DataFrame({"shop": ["a", "a", "b"], "qty": [1, 3, 5]})
> df.groupby("shop")["qty"].sum()
> [(k, len(g)) for k, g in df.groupby("shop")]
= groupby alone calculates nothing. It only notes which row belongs to which group. The function after it does the work.
! Rows with a missing group are dropped. Use dropna=False to keep them.

# melt ; id_vars ~reshape
Wide to long: many columns become two, one for names and one for values.
> df = pd.DataFrame({"shop": ["a"], "2024": [5], "2025": [7]})
> df.melt(id_vars="shop", var_name="year", value_name="sales")
= id_vars are repeated for every row. Each other column becomes its own block of rows.
! Former column names are text. Convert the year with astype(int).

# pivot ~reshape
Long to wide: spreads one column out into new columns.
> df = pd.DataFrame({"shop": ["a", "a"], "year": [2024, 2025], "sales": [5, 7]})
> df.pivot(index="shop", columns="year", values="sales")
= Every pair of index and column names exactly one cell.
! Two values for one cell give a ValueError. Then use pivot_table.

# pivot_table ; aggfunc
Like pivot, but it combines values that land in the same cell.
> df = pd.DataFrame({"shop": ["a", "a"], "year": [2025, 2025], "sales": [5, 7]})
> df.pivot_table(index="shop", columns="year", values="sales", aggfunc="sum")
= Inside it is groupby, then agg, then unstack.
! The default aggfunc is the mean, not the sum. Always write it down.

# unstack
Moves the inner level of the index up into columns. Long to wide.
> df = pd.DataFrame({"shop": ["a", "a", "b"], "day": ["x", "y", "x"], "qty": [1, 2, 3]})
> s = df.groupby(["shop", "day"])["qty"].sum()
> s.unstack()
> s.unstack(fill_value=0)
= Each inner label becomes a column. Missing pairs become NaN.

# stack ~reshape,index
Moves the columns down into the index. Wide to long.
> df = pd.DataFrame({"x": [1, 2], "y": [3, 4]}, index=["a", "b"])
> df.stack()
= The reverse of unstack. The result is a Series with two index levels.

# df[cols]
A list in the brackets picks several columns and gives a table.
> df = pd.DataFrame({"a": [1], "b": [2], "c": [3]})
> cols = ["c", "a"]
> df[cols]
> type(df["a"]).__name__, type(df[["a"]]).__name__
= One name gives a Series, a list of names gives a DataFrame, even if the list has one name.

# df.filter(like="q_")
Picks columns by a piece of their name.
> df = pd.DataFrame({"id": [1], "q_1": [5], "q_2": [4]})
> df.filter(like="q_")
> df.filter(regex=r"1$")
! It filters names, not rows. For rows use a mask or query().

# df.rename
Gives columns new names.
> df = pd.DataFrame({"kg": [60], "cm": [170]})
> df.rename(columns={"kg": "weight"})
= The dict says old: new. Names that are not in the dict stay as they are.
! A typo in the old name is ignored without an error.

# nlargest
The n rows with the highest values in a column, largest first.
> df = pd.DataFrame({"p": ["a", "b", "c"], "eur": [5, 9, 7]})
> df.nlargest(2, "eur")
= Faster than sorting everything. keep="all" also returns the ties.

# rank(method="min")
The place of every value. Ties share the best place.
> s = pd.Series([10, 20, 20, 30])
> s.rank(method="min").tolist()
> s.rank(method="dense").tolist()
> s.rank().tolist()
= "min": 1, 2, 2, 4, as in sports. "dense": no gap after a tie. The default "average" gives 2.5 to both.

# query, [[...]], assign, sort_values ; assign()
The pandas verbs: filter rows, pick columns, add a column, sort.
> df = pd.DataFrame({"p": ["a", "b", "c"], "eur": [5, 9, 7]})
> df.query("eur > 5").assign(usd=lambda d: d["eur"] * 2).sort_values("eur")
= Each step returns a new table, so you can chain them. The lambda sees the table as it is at that point in the chain.

# pd.Categorical
Text with a fixed list of allowed values, in your order.
> x = ["high", "low", "high"]
> c = pd.Categorical(x, categories=["low", "high"], ordered=True)
> pd.Series(c).sort_values().tolist()
> c.codes
= It stores small numbers plus one list of names. Saves memory and sorts the way you want.
! A value that is not in categories becomes NaN.

# skiprows=, comment=, nrows=, names=, usecols=
Options of pd.read_csv for messy files.
> import io
> raw = "my export\na;b\n1;2\n# note\n3;4"
> pd.read_csv(io.StringIO(raw), sep=";", skiprows=1, comment="#")
= skiprows jumps over lines at the top. comment ignores the rest of a line after that sign. nrows reads only so many. names sets the header. usecols picks columns.

# pd.concat
Stacks several tables into one.
> a = pd.DataFrame({"x": [1]}).assign(file="jan")
> b = pd.DataFrame({"x": [2]}).assign(file="feb")
> pd.concat([a, b], ignore_index=True)
= It lines columns up by name. A column that one table does not have is filled with NaN.
! Collect the tables in a list and call concat once. Calling it inside a loop copies everything again and again.

# pd.read_csv
Reads a text table into a DataFrame.
> import io
> pd.read_csv(io.StringIO("a,b\n1,x\n2,"))
= It guesses a type for each column from its values. Empty cells become NaN.
! 007 becomes the number 7. Use dtype={"id": str} to keep the zeros.

# Index => An {{Index}}
The row labels of a table.
> ix = pd.Index(["a", "b", "c"])
> ix[1], "b" in ix, ix.get_loc("c")
> ix[0] = "z"
= Like an array you can slice it, like a dict it finds a label fast. Because it cannot change, many tables can share one.

# index with two levels
A MultiIndex: each row has two labels, an outer and an inner one.
> df = pd.DataFrame({"s": ["a", "a", "b"], "y": [1, 2, 1], "v": [5, 6, 7]})
> r = df.groupby(["s", "y"])["v"].sum()
> r
> r.loc["a"]
= You can pick by the outer label alone, or by both: r.loc[("a", 2)].

# axis=1 ~index
With axis=1, apply gives your function one row at a time.
> df = pd.DataFrame({"a": [1, 2], "b": [3, 4]})
> df.apply(lambda r: r["a"] * r["b"], axis=1)
= For every row pandas builds a new Series and calls your function. That is a slow Python loop.

# apply ~index,scope
Calls your function on every column, or every row.
> df = pd.DataFrame({"a": [1, 2], "b": [3, 5]})
> df.apply(lambda col: col.max() - col.min())
= By default the function gets a whole column. With axis=1 it gets a whole row.
! Look for a built-in version first, such as df.max() - df.min(). It is much faster.

# df["a"] * df["b"]
Multiplies two columns, row by row, in one go.
> df = pd.DataFrame({"a": [1, 2], "b": [3, 4]})
> df["a"] * df["b"]
= NumPy does the loop in C. pandas lines the rows up by index first.

# factorize
Gives every different value a number, in order of appearance.
> codes, names = pd.factorize(np.array(["b", "a", "b"]))
> codes
> names
= names[codes] gives the original back. Handy as row or column positions for a matrix.

# df.join
Adds columns from another table by matching the index.
> a = pd.DataFrame({"x": [1, 2]}, index=["p", "q"])
> b = pd.DataFrame({"y": [9]}, index=["p"])
> a.join(b)
= It is merge with the index as key. The default is how="left", so no row of a is lost.
! merge uses how="inner" by default. Not the same!

# how= ; how="outer", "right", "cross"
Says which rows stay when a key is missing on one side.
> a = pd.DataFrame({"k": [1, 2]})
> b = pd.DataFrame({"k": [2, 3], "v": ["x", "y"]})
> a.merge(b, on="k", how="inner")
> a.merge(b, on="k", how="left")
> a.merge(b, on="k", how="outer")
= inner: both sides have it. left: all from the left table. outer: everybody. cross: every row with every row, no key.

# how="inner" => {{inner}}, which drops rows
An inner join keeps only keys that appear in both tables.
> a = pd.DataFrame({"k": [1, 2]})
> b = pd.DataFrame({"k": [2], "v": ["x"]})
> len(a), len(a.merge(b, on="k"))
! Compare the row count before and after. That one line finds most join mistakes.

# indicator=True
Adds a column _merge: both, left_only or right_only.
> a = pd.DataFrame({"k": [1, 2]})
> b = pd.DataFrame({"k": [2, 3]})
> a.merge(b, on="k", how="outer", indicator=True)
= Filter on left_only and you have an anti join: rows without a partner.

# axis=0 underneath, axis=1 side by side
The two directions of pd.concat.
> a = pd.DataFrame({"x": [1, 2]})
> b = pd.DataFrame({"y": [3, 4]})
> pd.concat([a, b], axis=1)
> pd.concat([a, a], axis=0).shape
= axis=0 makes the table longer, axis=1 makes it wider.

# NaN
"Not a number". How pandas marks a missing value.
> x = float("nan")
> x == x
> pd.Series([1, None, 3]).isna().tolist()
> pd.Series([1, None, 3]).sum()
= It is a special float. By the official rules for floats, it is not equal to anything, not even to itself.
! Never test with ==. Use isna() or notna().

# .str
The door to all text methods, for a whole column.
> s = pd.Series([" Ana ", "BEN", None])
> s.str.strip().str.lower().tolist()
= Each method returns a new column, so you need .str again for the next one. Missing values stay missing.

# regex=True
Tells str.replace to read the pattern as a regex, not as plain text.
> s = pd.Series(["a1", "b22"])
> s.str.replace(r"\d+", "#", regex=True).tolist()
> s.str.replace(r"\d+", "#").tolist()
= The default is plain text. Without regex=True, pandas looks for a real backslash followed by d.

# explode
One row per list item. The other columns are repeated.
> df = pd.DataFrame({"id": [1, 2], "tags": ["a;b", "c"]})
> df.assign(tags=df["tags"].str.split(";")).explode("tags")
= First split makes a list in every cell. Then explode gives each item its own row.
! The index is repeated too, as you can see above.

# reset_index(drop=True) or ignore_index=True
Two ways to number the rows from 0 again.
> s = pd.Series([["a", "b"], ["c"]])
> s.explode().index.tolist()
> s.explode(ignore_index=True).index.tolist()
= drop=True throws the old index away. Without it, the old index becomes a column.

# pd.to_datetime() => give a {{format}} ; {{real dates}}
Tells pandas how the text is written, so it cannot guess wrong.
> pd.to_datetime("03/04/2026", format="%d/%m/%Y")
> pd.to_datetime("03/04/2026", format="%m/%d/%Y")
> pd.Series(pd.to_datetime(["2026-12-24"])).dt.day_name()[0]
= %d day, %m month, %Y year with four digits, %H hour, %M minute. As a real date you can use .dt to ask for parts.
! errors="coerce" turns bad dates into NaT. Count them afterwards.

# s.rolling(3).sum()
A sum over a window of 3 that slides along the column.
> s = pd.Series([1, 2, 3, 4])
> s.rolling(3).sum()
= Each step adds the new value and drops the oldest. The first two rows have no full window, so they are NaN.
! min_periods=1 gives a result from the first row on.

# matplotlib
The basic plotting package of Python. You draw piece by piece.
$ import matplotlib.pyplot as plt
$ fig, ax = plt.subplots()
$ ax.scatter(df["x"], df["y"])
$ ax.set_xlabel("weight")
$ plt.show()
= A figure holds one or more axes. Each call adds something to it. pandas and seaborn draw with it inside.

# seaborn and plotnine
seaborn: statistical plots in one call. plotnine: ggplot for Python.
$ import seaborn as sns
$ sns.scatterplot(data=df, x="kg", y="cm", hue="sex")
$
$ from plotnine import ggplot, aes, geom_point
$ ggplot(df, aes("kg", "cm", colour="sex")) + geom_point()
= Both take a tidy table plus column names, like ggplot2. seaborn calls colour "hue".

# merge => value_counts and {{merge}}
Joins two tables on a key column.
> a = pd.DataFrame({"id": [1, 2], "x": ["p", "q"]})
> b = pd.DataFrame({"id": [2, 2], "v": [5, 6]})
> a.merge(b, on="id", how="left")
= For every row on the left it looks up the rows with the same key on the right. Two partners give two rows.
! Say validate="one_to_one" if keys must be unique. Then pandas checks it for you.

# pipe => df.pipe(clean)
Calls your own function with the table, inside a chain.
> def clean(d): return d.dropna()
> df = pd.DataFrame({"x": [1, None, 3]})
> df.pipe(clean)
= df.pipe(clean) is the same as clean(df). But it reads from left to right.

# astype => df.astype({"id": str})
Converts columns to another type.
> df = pd.DataFrame({"id": [7, 8], "eur": ["1", "2"]})
> df.astype({"id": str, "eur": int}).dtypes
= You get a new table. The old one keeps its types.
! One value that does not fit raises an error. pd.to_numeric with errors="coerce" turns it into NaN.
`
