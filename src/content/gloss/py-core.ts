// Format: "# keys" (split by " ; ", "~lesson" limits a key to lessons), what it does, "> code", "= inside", "! trap".
// "$ code" is shown but not run. Outputs come from `npm run gloss`.
export default String.raw`
# b = a
Gives the same object a second name. Nothing is copied.
> a = [1, 2]
> b = a
> b.append(3)
> a
= A variable is a label on an object. = only moves labels. So a change made through b is visible through a.
! b = b + [3] builds a new list and moves the label b to it. Then a stays as it was.

# a[:] ; path[:] ; row[:]
A slice from start to end: a new list with the same items. The short way to copy a list.
> a = [1, 2, 3]
> b = a[:]
> b.append(4)
> a
> a is b
= Every list slice builds a new list. Leave out both ends and the slice covers everything. Only the outer list is new, the items are shared.
! On a NumPy array, a[:] is a view, not a copy. Use a.copy() there.

# list(a) ; list()
Walks over anything you can loop on and puts the items in a new list.
> a = [1, 2]
> b = list(a)
> b is a
> list("abc")
> list(range(4))
= It asks for the next item until there is none. That is why it works on strings, tuples, sets, ranges and generators. a[:] needs something you can slice.
! list({"x": 1}) gives the keys only. Use list(d.items()) for pairs.

# copy() ; copy ~names
Makes a new outer list. The things inside stay shared. This is called a shallow copy.
> a = [1, [2, 3]]
> b = a.copy()
> b[0] = 99
> b[1].append(4)
> a
= A list stores references, like addresses. copy() copies the addresses, not the objects they point to. So a[0] is safe, but a[1] is one list with two owners.
! For a list inside a list, use copy.deepcopy(a).

# copy.deepcopy ; deepcopy
Copies the object and everything inside it, on every level.
> import copy
> a = [1, [2, 3]]
> b = copy.deepcopy(a)
> b[1].append(4)
> a
> b
= It walks down through all the levels and rebuilds each list and dict. It remembers what it already copied, so an object that contains itself is no problem.
! Slower than copy(). For a simple grid, [row[:] for row in grid] is enough.

# a is b
True if both names point to the very same object in memory.
> a = [1, 2]
> b = a
> c = [1, 2]
> a is b
> a is c
= It compares the two addresses, id(a) and id(b). It never looks at the content, so it is fast.
! Use it for None: x is None. For numbers and text use a == b.

# a == b ; {{==}} for values
True if both have the same content. They may be two different objects.
> a = [1, 2]
> c = [1, 2]
> a == c
> a is c
> 1 == 1.0
= Python calls a.__eq__(b). For lists it compares length, then item by item. Each type decides for itself what "equal" means.
! On a NumPy array or a pandas column, == gives one True or False per item, not a single answer.

# id ~names ; id() ~names
The identity number of an object. No two living objects share one.
> a = [1]
> b = a
> id(a) == id(b)
= In normal Python (CPython) it is the memory address. a is b means id(a) == id(b).
! An id can be used again after its object is gone. So never store ids.

# [row[:] for row in grid]
Copies a grid: a new outer list with a new copy of each row.
> grid = [[0, 0], [0, 0]]
> safe = [row[:] for row in grid]
> safe[0][0] = 9
> grid
= The comprehension builds the outer list. row[:] copies each inner one. Two levels, so two copies.
! [[0] * 2] * 2 puts the same row in twice. Change one and both change.

# * / // %
Times, divide, whole division, rest. All on the same level, read from left to right.
> 7 / 2
> 7 // 2
> 7 % 2
> -7 // 2
= / always gives a float. // rounds down, so -3.5 becomes -4. The rest fits to that: 7 == 2 * (7 // 2) + 7 % 2.
! x % 2 == 0 is the classic test for "even".

# not, and, or ; "and" ~select
Combine True and False. not binds first, then and, then or.
> True or False and False
> (True or False) and False
> [] or "empty"
= and stops at the first false value, or stops at the first true one, and they return that value itself. This is called short-circuiting.
! For NumPy and pandas use & and | with brackets.

# 6 & 3
Compares two whole numbers bit by bit. Keeps a 1 where both have a 1.
> bin(6), bin(3)
> 6 & 3
> 6 | 3
= 6 is 110 and 3 is 011. Only the middle bit is 1 in both, so 010, which is 2.
! 6 and 3 is something else. It gives 3, because both are true and "and" returns the last one.

# & and | ; & ~select
In pandas and NumPy: "and" and "or" for each row.
> s = pd.Series([1, 5, 9])
> (s > 2) & (s < 8)
= & asks every item separately and gives back a whole column of answers. The normal "and" wants one single True or False.
! Always bracket the parts. & runs before >, so s > 2 & s < 8 is read as s > (2 & s) < 8.

# is only for {{None}} ; None
None means "nothing here". There is only one None, so you check it with is.
> x = None
> x is None
> print("hi") is None
= Every function without return gives None. A class can redefine ==, but it cannot change is.
! None is not 0, "" or False. But all of them count as false in an if.

# TypeError
"This type cannot do that." You mixed things that do not fit together.
> "3" + 4
> int("3") + 4
> None < 3500
= Python never converts for you, because it cannot know if you want 7 or "34".
! Read the last line of the message first. It names the types.

# pop ~collections
Takes an item out and gives it to you. With a second value, a missing key is no error.
> d = {"a": 1}
> d.pop("a")
> d.pop("a", 0)
> xs = [1, 2, 3]
> xs.pop()
> xs
= For a dict it needs a key. For a list, no argument means the last item.
! xs.pop(0) on a list is slow, because all other items have to move.

# hashing ; hash
Turns a value into a number, so Python can jump straight to its place.
> hash(42)
> hash("cat") == hash("cat")
> hash([1, 2])
= dict and set keep a table of slots. The hash picks the slot, == then confirms. So finding something takes the same short time in a tiny or a huge dict.
! Lists can change, so they have no hash. Use a tuple as a key instead.

# collections => {{collections}} module
A standard toolbox with special containers. The three to know: Counter, defaultdict, deque.
> from collections import Counter, defaultdict, deque
> Counter("banana")
= It comes with Python. No install needed, only the import.

# Counter ; Counters
A dict that counts for you. Keys are the items, values are how often they appear.
> from collections import Counter
> c = Counter(["red", "blue", "red"])
> c
> c["green"]
> Counter("listen") == Counter("silent")
= It loops once and adds 1 for every item it sees, in fast C code. A missing key gives 0, not an error.
! c["green"] does not add the key. It only answers 0.

# defaultdict
A dict that creates a start value when a key is new.
> from collections import defaultdict
> d = defaultdict(list)
> d["a"].append(1)
> d["a"].append(2)
> dict(d)
= You hand it a function. For a missing key it calls that function: int() gives 0, list() gives [].
! Just reading d["x"] already creates the key "x". Use d.get("x") if you only want to look.

# most_common
The items with the highest counts, as (item, count) pairs.
> from collections import Counter
> Counter("banana").most_common(2)
= It sorts by count, largest first. For a small number it uses a heap, so it does not have to sort everything.
! The result is a list of tuples. The winner's name is most_common(1)[0][0].

# s[a:b] ; s[:k] + s[k:]
Takes the part from position a up to, but not including, b.
> s = "python"
> s[1:4]
> s[:2] + s[2:]
> s[-2:]
> s[::-1]
= Think of the numbers as gaps between the letters. That is why the length is b - a, and why s[:k] and s[k:] fit together without overlap. A third number is the step.
! Slices never fail. s[10:20] on a short text gives "".

# reverse()
Turns the list around in place. It gives back None.
> xs = [1, 2, 3]
> print(xs.reverse())
> xs
= It swaps the items inside the same list, so no second list is needed. Methods that change the object usually return None as a warning.
! xs = xs.reverse() loses your list. It is now None.

# reversed
Walks from the end to the start, without changing or copying anything.
> xs = [1, 2, 3]
> for x in reversed(xs): print(x)
> list(reversed(xs))
= It gives an iterator that counts the positions down.
! Print it and you see an iterator, not the values. Wrap it in list() or use xs[::-1].

# enumerate
Gives position and item together while you loop.
> for i, x in enumerate(["a", "b"]): print(i, x)
> list(enumerate(["a", "b"], start=1))
= It keeps a counter and hands out (counter, item) pairs. You unpack them into i and x.
! The order is position first, then item.

# zip ~slices ; zip()
Walks over several lists side by side and gives one tuple per step.
> list(zip(["Ana", "Ben"], [90, 70]))
> dict(zip(["x", "y"], [1, 2]))
> list(zip([1, 2, 3], [4, 5]))
> list(zip([1, 2, 3], [4, 5], strict=True))
= Each step takes the next item from every list. Without strict it stops at the shortest list and says nothing.
! zip(*pairs) does the reverse: it pulls pairs apart again.

# range
Whole numbers from start up to, but not including, stop.
> list(range(4))
> list(range(2, 10, 3))
> xs = ["a", "b"]
> list(range(len(xs)))
= It only stores start, stop and step, and calculates each number when asked. So range(10**9) needs almost no memory.
! Need the item too? Use enumerate instead of range(len(xs)).

# lazy ~slices
Lazy means: make the next value only when somebody asks for it.
> z = zip([1, 2], [3, 4])
> next(z)
> list(z)
> list(z)
= The object remembers where it is. Each next() moves one step. At the end it is empty for good.
! Need the values twice? Store list(z).

# ["hi" if x else "lo" for x in xs] ; if ... else
Chooses one of two values for each item. No item is dropped.
> xs = [3, 12, 7]
> ["hi" if x > 5 else "lo" for x in xs]
> [x for x in xs if x > 5]
= In front you decide what comes out. At the end you decide who may enter. The first keeps the length, the second can make it shorter.
! An else after the final if is a SyntaxError. With else, it has to go in front.

# max and min ; max() ; min()
The highest or lowest item. With key you say how to score each item.
> words = ["fig", "banana", "kiwi"]
> max(words, key=len)
> min(words)
> max([], default=0)
= Python calls key on every item, compares only the scores, and returns the item itself.
! On a tie you get the first one. An empty list is an error unless you give default.

# key=lambda p: (-p["age"], p["name"])
Sorts by two rules: oldest first, then name from A to Z.
> people = [("Bo", 30), ("Al", 30), ("Cy", 41)]
> sorted(people, key=lambda p: (-p[1], p[0]))
= Tuples are compared from left to right. The second part only counts if the first is equal. The minus turns the order of a number around.
! Minus does not work on text. Sort twice instead: first by the second rule, then by the main rule.

# lambda x: x * k ; lambda
A small function without a name, written in one line.
> double = lambda x: x * 2
> double(5)
> sorted(["bb", "a", "ccc"], key=lambda w: -len(w))
= Same as def, but only one expression, and its value is returned by itself.
! Functions made in a loop all see the last value of the loop variable.

# Stable sorting => Sorting is {{stable}}
Items with the same score keep the order they had before.
> rows = [("b", 1), ("a", 2), ("c", 1)]
> sorted(rows, key=lambda r: r[1])
= Python's sort never swaps equal items. So you can sort by the less important rule first and by the main rule after that.

# sorted(xs)[-k:] ; sorted() ; sorted ~scope
A new sorted list. The original stays as it is.
> xs = [3, 1, 2]
> sorted(xs)
> xs
> sorted(xs)[-2:]
= It copies, then sorts in O(n log n). Data that is already partly sorted goes even faster.
! xs.sort() sorts the list itself and returns None.

# raise
Stops the function with an error that you describe.
> def half(n):
>     if n < 0:
>         raise ValueError("n must not be negative")
>     return n / 2
> half(5)
> half(-1)
= The error travels up through the calls until a try / except catches it. If nobody does, the program ends and shows the traceback.
! Pick a fitting type: ValueError for a bad value, TypeError for a wrong type.

# {{return}} a label ; Without {{return}} ; Forgetting {{return}}
return hands a value back and ends the function at once.
> def sign(x):
>     if x > 0: return "plus"
>     return "other"
> sign(3)
> def double(x): x * 2
> print(double(3))
= The call is replaced by the returned value. Code after return never runs.
! print shows a value, return gives it. Only return lets the caller keep working with it.

# yield ; generator
Hands out one value and pauses the function until the next one is asked for.
> def countdown(n):
>     while n:
>         yield n
>         n -= 1
> g = countdown(3)
> next(g)
> list(g)
= Calling the function runs nothing yet. It gives a generator that keeps its local variables between steps.
! After one pass it is empty. Call the function again for a second pass.

# *args => {{*}} collects ; *args
Collects all extra positional arguments in a tuple.
> def f(first, *rest): return first, rest
> f(1, 2, 3)
> print(*[1, 2, 3])
= In a definition the star packs. In a call it unpacks: f(*[1, 2]) is f(1, 2).

# **kwargs => {{**}} collects ; **kwargs
Collects all extra named arguments in a dict.
> def f(**opts): return opts
> f(size=3, colour="red")
> {**{"a": 1}, "b": 2}
= In a definition ** packs into a dict. In a call it unpacks one into named arguments.
! Order in a definition: normal, *args, keywords, **kwargs.

# Type hints ; x: list[float]
Notes that say which type you expect.
> def mean(x: list[float]) -> float: return sum(x) / len(x)
> mean([1, 2])
> mean.__annotations__
= Python stores them and goes on. Editors and tools like mypy read them and warn you.
! Nothing is checked when the code runs. A wrong type still gets in.

# docstring ; help()
A text right under def that explains the function. help() shows it.
> def area(r):
>     "Area of a circle with radius r."
>     return 3.14159 * r ** 2
> area.__doc__
= Python keeps the first string in the body as __doc__. Editors show it when you hover.

# closure
An inner function that remembers the variables around it.
> def times(k):
>     def f(x): return x * k
>     return f
> double = times(2)
> double(10)
= times has ended, but f still holds on to k. Each call of times makes a new f with its own k.
! It remembers the variable, not the value. If k changes later, f sees the new value.

# map and filter ; map ~scope
map applies a function to every item. filter keeps the items where the answer is true.
> list(map(len, ["hi", "you"]))
> list(filter(str.isdigit, ["1", "a", "2"]))
> [len(w) for w in ["hi", "you"]]
= Both are lazy. They give an iterator, and list() collects the results.

# nonlocal or global
Lets an inner function assign to a name from outside.
> def counter():
>     n = 0
>     def up():
>         nonlocal n
>         n += 1
>         return n
>     return up
> c = counter()
> c(), c()
= An assignment normally creates a new local name. nonlocal means "the one in the function around me", global means "the one at the top of the file".
! Hidden changes are hard to follow. Returning the new value is nearly always clearer.

# "in"
Is it inside? Works on text, lists, sets and dict keys.
> "ell" in "hello"
> 3 in [1, 2, 3]
> "a" in {"a": 1}
= For a list Python looks at each item: O(n). For a set or a dict it uses the hash: O(1).

# split() ; split ~strings
Cuts a text into a list of pieces.
> "a;b;c".split(";")
> "  two   words ".split()
> "a=b=c".split("=", 1)
= Without an argument it cuts at any run of spaces and drops the empty ends. With one it cuts at exactly that text.
! "a,,b".split(",") contains an empty text in the middle.

# replace() ~regex,strings
A new text with all matches swapped.
> s = "a-b-c"
> s.replace("-", " ")
> s
= Text cannot be changed in Python. So every text method gives a new one.
! s.replace(...) alone on a line does nothing useful. Store the result.

# \d => {{\d}} digit
Matches one digit. \D is the opposite.
> import re
> re.findall(r"\d+", "7 apples, 12 pears")
> re.findall(r"\d", "12")
= The backslash gives the letter d a special meaning. A + after it takes as many digits as possible.

# \w => {{\w}} letter
Matches one letter, digit or underscore. \W is the opposite.
> import re
> re.findall(r"\w+", "hi there_you, ok!")
= In Python it knows accents too: é and ü count as letters.

# \s => {{\s}} space
Matches any white space: space, tab, new line.
> import re
> re.split(r"\s+", "a  b\tc")

# . => {{.}} anything
Matches any one character, except a new line.
> import re
> re.findall(r"c.t", "cat cut c9t ct")
= It must be exactly one character, so "ct" does not fit.
! For a real dot, write \. in the pattern.

# + => {{+}} one or more
Repeats the part before it: at least once, as often as possible.
> import re
> re.findall(r"a+", "caaat a")
> re.findall(r"<.+>", "<b>x</b>")
> re.findall(r"<.+?>", "<b>x</b>")
= It is greedy: it takes as much as it can. A ? after it makes it take as little as it can.

# * => {{*}} any number
Repeats the part before it: zero times or more.
> import re
> re.findall(r"ab*", "a ab abbb")
! Because zero is fine, x* also finds an empty match between letters.

# ? => {{?}} maybe
The part before it may be there once, or not at all.
> import re
> re.findall(r"colou?r", "color colour")

# ^ => {{^}} start
Ties the pattern to the beginning of the text.
> import re
> bool(re.search(r"^ab", "abc")), bool(re.search(r"^ab", "xab"))
! Inside square brackets it means "not": [^0-9] is anything but a digit.

# $ => {{$}} end
Ties the pattern to the end of the text.
> import re
> bool(re.search(r"\.csv$", "data.csv")), bool(re.search(r"\.csv$", "data.csv.zip"))
= With ^ and $ together, the whole text has to fit. Handy for checking input.

# r"..."
A raw string: backslashes stay exactly as you type them.
> len("\n"), len(r"\n")
> print(r"C:\new")
= In a normal string, \n is turned into a new line before the regex engine ever sees it. The r turns that off.
! Use r for every pattern. Then you never have to think about it.

# findall
A list of all matches in the text.
> import re
> re.findall(r"\d+", "a1 b22")
> re.findall(r"(\w)(\d+)", "a1 b22")
= No brackets: whole matches. One pair: only that group. Several: one tuple per match.

# (?:...)
Groups parts of a pattern without keeping the match.
> import re
> re.findall(r"(?:ab)+", "ababab ab")
> re.findall(r"(ab)+", "ababab ab")
= You need it to repeat or choose between parts while findall still gives you the whole match.

# (?!x)
Looks ahead: match only if x does not come next.
> import re
> re.findall(r"\d+(?!\d|%)", "50% of 80")
= It checks the next characters, but does not use them up. (?=x) is the positive version.

# search ~regex ; re.search
Finds the first match anywhere in the text. Gives a match object, or None.
> import re
> m = re.search(r"(\d+) km", "ran 42 km")
> m.group(0), m.group(1)
> print(re.search(r"\d", "none here"))
= re.match only looks at the start. re.fullmatch wants the whole text to fit.
! Check for None first: if m: ...

# .group ; re.search(...).groups() ; .groups()
Gets the matched text out of a match. Number 0 is everything, 1 is the first bracket.
> import re
> m = re.search(r"(\w+)@(\w+)", "to ana@uni now")
> m.group(0)
> m.group(1)
> m.groups()
! If nothing matched, m is None. Then m.group() is an AttributeError.

# ", ".join(xs) ; join ~strings ; join()
Glues a list of texts together, with the first text in between.
> ", ".join(["a", "b", "c"])
> "".join(["x", "y"])
> ", ".join([1, 2])
= It adds up the final length, then fills one new text once. Adding with + in a loop copies everything again each time.
! All items must be text: ", ".join(map(str, nums)).

# f"{x:.2f}" => After the {{colon}}
Inside an f-string, the part after the colon says how to print the value.
> x = 1234.5678
> f"{x:.2f}"
> f"{x:,.0f}"
> f"{0.256:.1%}"
> f"{7:03d}|{'hi':>5}|"
= .2f is two decimals, a comma splits thousands, % multiplies by 100, 03d pads with zeros, > aligns right.

# s[:4]
The first four characters.
> s = "2026-12"
> s[:4]
> s[5:]
= No start means "from the beginning", no end means "to the end".

# "7".zfill(3)
Fills up with zeros on the left until the text has this length.
> "7".zfill(3)
> sorted(["10", "9"]), sorted(["10", "09"])
= Text is sorted letter by letter, so "10" comes before "9". With zeros the order is right.
! It works on text only. For a number use f"{n:03d}".

# re.sub
Replaces every match. \1 and \2 put the groups back where you want them.
> import re
> re.sub(r"(\d+)/(\d+)", r"\2-\1", "31/12 and 1/5")
> re.sub(r"\s+", " ", "a   b")
= The engine finds a match, fills the template with its groups, and goes on after it.

# type()
Tells you which type a value has.
> type(5), type("5"), type([5])
> isinstance(True, int)
= Every object carries a link to its type. The type decides which methods it has.
! For checks use isinstance(x, int). It also accepts subtypes.

# dict => a {{dict}} for named things ; {{dict keys}} ; {{dicts}} keep the order ; or a {{dict}} replace
A dict stores values under keys.
> d = {"name": "Ana", "age": 30}
> d["age"]
> d.get("city", "?")
> for k, v in d.items(): print(k, v)
= It is a hash table: the key is turned into a number that says where to look. Since Python 3.7 it also keeps the order in which you added things.
! d["city"] is a KeyError if the key is missing. d.get("city") is not.

# append
Adds one item at the end of a list.
> xs = [1]
> xs.append(2)
> xs.append([3, 4])
> xs
= Lists keep some spare room at the end, so adding is fast, O(1) on average.
! It returns None. And to add several items, use extend or +=.

# try / except / finally
Try something risky, handle the error, clean up in any case.
> def safe(x):
>     try: return float(x)
>     except ValueError: return None
>     finally: print("checked", x)
> safe("3.5")
> print(safe("abc"))
= At an error Python jumps to the first except that fits. finally always runs, even after a return.
! Name the error. A bare except also hides your typos.

# warnings.warn
raise stops with an error. warnings.warn shows a warning and carries on.
$ import warnings
$ if n_bad > 0:
$     warnings.warn(f"{n_bad} rows dropped")
$ if df.empty:
$     raise ValueError("no rows left")
= By default each warning is shown once per place in the code. Tests can turn warnings into errors.

# logging => {{logging}} module
Progress notes with a level, so you can turn them up or down.
$ import logging
$ logging.basicConfig(level=logging.INFO)
$ logging.info("file loaded")
$ logging.debug("only shown at level DEBUG")
= Levels: DEBUG, INFO, WARNING, ERROR. You set the level once, and everything below it stays quiet. No need to delete print lines later.

# [mean(s) for s in scores] ; Comprehensions ; comprehension
Builds a list by doing the same thing to every item.
> scores = [[1, 3], [4, 6]]
> [sum(s) / len(s) for s in scores]
> {w: len(w) for w in ["hi", "you"]}
= It is a for loop with append, in one line. Curly brackets give a set or a dict instead.

# RDKit
A Python package that understands molecules.
$ from rdkit import Chem
$ mol = Chem.MolFromSmiles("CCO")
$ mol.GetNumAtoms()        # 3, hydrogens are left out
$ Chem.MolToSmiles(mol)    # the canonical text
= It turns the text into a graph of atoms and bonds. Then it can count, compare and draw.
! An invalid SMILES gives None, not an error.

# InChI
A text code for a molecule with strict official rules: one molecule, one code.
$ CCO                                   SMILES for ethanol
$ InChI=1S/C2H6O/c1-2-3/h3H,2H2,1H3     InChI for ethanol
= It is written in layers: formula, then bonds, then hydrogens. Harder to read than SMILES, better for matching databases.

# SMILES
A molecule written as a line of text. Letters are atoms, brackets are branches, numbers close rings.
> import re
> re.findall(r"Cl|Br|[A-Z]", "CC(=O)Cl")
= C is carbon, O is oxygen, = is a double bond. Hydrogens are left out. Lower-case letters are atoms in an aromatic ring.
! Cl is one atom, not C and l. Match two-letter atoms first.

# canonical
The one standard spelling that a program picks out of many valid ones.
$ OCC, CCO, C(O)C    all ethanol
$ CCO                the canonical one in RDKit
= The program numbers the atoms by fixed rules and always starts at the same place. So equal molecules get equal text.
! Two programs can have two different standards. Compare only codes from the same tool.

# set => instead of a {{set}} ; use a {{set}} ; a {{set}} is instant ; can a {{set}}
A box of different values without order. Finding something in it takes one step.
> s = {3, 1, 3}
> len(s)
> 3 in s
> {1, 2} | {2, 3}, {1, 2} & {2, 3}, {1, 2} - {2, 3}
= It is a dict without values: each item is found by its hash. So doubles have no place.
! {} is an empty dict. An empty set is set().
`
