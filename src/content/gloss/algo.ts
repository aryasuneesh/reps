export default String.raw`
# O(n) ; O(n²) ; O(log n) ; O(1)
How the work grows when the data grows. n is the number of items.
> import math
> for n in (10, 1000, 100_000): print(n, round(math.log2(n)), n * n)
= It ignores constant factors and looks only at the growth. O(1) never grows, O(log n) grows by one step when n doubles, O(n) doubles, O(n²) becomes four times as much.
! For small n, the simple version is often just as fast.

# nested loop
A loop inside a loop. Over the same n items, that is n times n steps.
> xs = [4, 7, 4]
> [(i, j) for i in range(3) for j in range(i + 1, 3) if xs[i] == xs[j]]
= The inner loop searches through everything again for each item. A dict or set that remembers what you saw answers in one step.

# hash map
The general name for a dict: find a value by its key in one step.
> seen = {}
> for i, x in enumerate([2, 7, 11]): seen[x] = i
> seen[7]
= The key is turned into a number by hashing, and that number says where to look.

# two pointers
Two positions that move toward each other through a sorted list.
> xs, want = [1, 3, 4, 8], 11
> i, j = 0, 3
> while xs[i] + xs[j] != want:
>     if xs[i] + xs[j] < want: i += 1
>     else: j -= 1
> i, j
= Sum too small: move the left one up. Too large: move the right one down. Each step rules out one number, so n steps are enough.
! The list must be sorted. And stop when i meets j.

# deque
A list that is fast at both ends.
> from collections import deque
> q = deque([1, 2])
> q.append(3)
> q.popleft()
> q
= It is a chain of small blocks, so nothing has to move when you take from the front.
! Looking into the middle, q[i], is slow.

# deque.popleft()
Takes the first item out, in one step.
> from collections import deque
> q = deque(["a", "b"])
> q.popleft()
> q
= It only moves the start marker. list.pop(0) has to shift every other item one place.

# list.pop(0)
Takes out the first item of a list. Slow on long lists.
> xs = [1, 2, 3]
> xs.pop(0)
> xs
= A list is one block of memory without gaps. So all items behind it move one place to the left: O(n).
! pop() without a number takes the last one, and that is fast.

# from bisect import bisect_left ; bisect_left
Finds the place where a value belongs in a sorted list, by halving.
> from bisect import bisect_left
> xs = [10, 20, 20, 40]
> bisect_left(xs, 20), bisect_left(xs, 30)
= It gives the first position whose value is not smaller than yours. bisect_right gives the position behind the last equal one.
! It always gives a position, even if the value is not there. Check xs[i] == value.

# heapq => {{push and pop}} cost
heapq keeps the smallest item of a list always at the front.
> import heapq
> h = []
> for x in [5, 1, 4]: heapq.heappush(h, x)
> h[0]
> heapq.heappop(h), heapq.heappop(h)
= The list is seen as a tree in which every parent is smaller than its children. Adding or taking one only repairs a single path: O(log n).
! The list is not sorted. Only h[0] is sure to be the smallest.

# Largest first => push the {{negative}}
Turns the smallest-first heap into a largest-first one.
> import heapq
> h = []
> for x in [5, 9, 2]: heapq.heappush(h, -x)
> -heapq.heappop(h)
= The largest number has the smallest negative. Turn the sign around again when you take it out.

# call stack
The pile of functions that are waiting for an answer.
> def fact(n):
>     print("wait for", n)
>     return 1 if n == 0 else n * fact(n - 1)
> fact(2)
= Every call puts a frame with its own variables on the pile. When it returns, the frame goes away and the one below carries on.
! Python stops at about 1,000 frames with a RecursionError.

# itertools.permutations and combinations
permutations: all orders. combinations: all choices, where the order does not matter.
> from itertools import permutations, combinations
> list(permutations("abc", 2))
> list(combinations("abc", 2))
= Both are lazy and give one tuple at a time.
! 10 items already have 3,628,800 orders.

# DFS
Depth-first search: follow one path to its end, then go back and try the next.
> graph = {"a": ["b", "c"], "b": ["d"], "c": [], "d": []}
> def dfs(node, seen):
>     seen.append(node)
>     for n in graph[node]:
>         if n not in seen: dfs(n, seen)
>     return seen
> dfs("a", [])
= The call stack remembers the way back. BFS uses a queue and goes level by level instead.
! The first path it finds is not always the shortest one.

# @cache
Remembers every answer of a function. The same question is never worked out twice.
> from functools import cache
> @cache
> def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
> fib(60)
= It wraps your function in a dict from arguments to result. This is called memoisation.
! The arguments need a hash. So use a tuple, not a list.

# dp[i]
One cell in the table of saved answers: the answer to the small problem of size i.
> dp = [1, 1] + [0] * 4
> for i in range(2, 6): dp[i] = dp[i - 1] + dp[i - 2]
> dp
= Here dp[i] is the number of ways to climb i stairs with steps of 1 or 2. Each cell uses two cells that are already filled.

# git restore
Throws away changes in a file and puts the last version back.
$ git restore notes.R            # drop changes that are not staged
$ git restore --staged notes.R   # take it out of staging, keep the changes
= It copies the stored version over the one in your folder.
! Work that you never committed or staged is gone for good.

# fork => {{fork}} an exercise
Your own copy of a repository on the server.
$ # 1. press Fork on the website
$ git clone <address of your fork>
= It remembers where it came from, so you can offer your changes back with a merge request. Your pushes go to your copy, not to the original.

# git clone => {{clone}} your fork
Copies a whole repository with its history to your computer.
$ git clone git@server:me/exercise.git
$ cd exercise
$ git remote -v
= It also saves the address under the name origin. So git push and git pull know where to go.

# add, commit, push => commit and push ; add and commit
commit saves a snapshot on your computer. push sends the new commits to the server.
$ git add analysis.R
$ git commit -m "Add plot of sales"
$ git push
= add puts the file in the staging area. commit stores everything in there, with a message and a link to the commit before.
! A commit that you did not push exists only on your laptop.

# commit => A {{commit}} is a snapshot
The state of all files at one moment, with author, time and message.
$ git log --oneline
$ git show HEAD
= Its name is a hash of the content. Files that did not change are not stored twice.

# branch => A {{branch}} is just a name
A movable label on one commit.
$ git switch -c new-plot   # make it and go there
$ git switch main          # go back
$ git merge new-plot       # bring the work over
= When you commit, the label of the current branch moves to the new commit. That is why a branch costs almost nothing.

# SSH => {{SSH}} uses a key pair ; public half
A way to log in with keys instead of a password.
$ ssh-keygen -t ed25519
$ cat ~/.ssh/id_ed25519.pub   # paste this one into the website
= The server locks a question with your public key. Only your private key can answer it.
! Never share the file without .pub at the end.

# HTTPS and tokens => {{HTTPS}} works too ; token
The normal web address. It needs a token in place of your password.
$ git clone https://server/me/exercise.git
= A token is a long random password with limited rights and an end date. You can delete it without changing your real password.
! Never write a token into a file that you commit.

# Conflict markers => three {{marker lines}}
The lines that git puts around the two versions in a conflict.
$ <<<<<<< HEAD
$ size <- 10      # your version
$ =======
$ size <- 12      # the other version
$ >>>>>>> main
= Git can merge changes on different lines by itself. For the same line it asks you. Keep one, or mix them, and delete the three marker lines.
! Search the file for <<<< before you commit.

# breakpoint()
Stops the Python code at this line, so you can look around.
$ def mean(x):
$     total = sum(x)
$     breakpoint()      # type: total, then n (next) or c (continue)
$     return total / len(x)
= It starts pdb, the debugger. You can print variables and run one line at a time.
! Take it out again before you hand in.

# setwd() and os.chdir()
Change the working folder from inside a script. Better not.
$ setwd("C:/Users/me/Desktop/stuff")   # works only on your laptop
$ read_csv("data/sales.csv")           # works for everybody in the project
= Relative paths start in the project folder. Open the folder in your editor and you never need setwd().

# air for R, ruff for Python ; formatter
Programs that fix spaces and line breaks for you.
$ air format .
$ ruff format .
$ ruff check .     # also finds likely mistakes
= They read the code, then write it again by fixed rules. What the code does stays the same.

# snake_case
Small letters with underscores: total_sales.
$ total_sales      # variables and functions, R and Python
$ SalesReport      # CamelCase, for Python classes
$ TotalSales <- 1  # possible in R, but unusual
= It is only a habit, not a rule of the language. But everybody reads it faster.

# CamelCase
Words stuck together, each with a capital: DataFrame, SalesReport.
$ class SalesReport:
$     pass
= In Python it tells you "this is a class". That is why it is pd.DataFrame(), but pd.read_csv().

# reprex package ; reprex
Runs a small example in a clean session and gives you text to paste.
$ # copy your code, then:
$ reprex::reprex()
= The output is added as comments. If it runs there, it runs for others too. That is what makes a good question.

# Jupyter notebooks
Documents with cells of code and text, popular in Python.
$ pip install jupyterlab
$ jupyter lab
= All cells share one running session. The numbers [1], [2] show in which order they ran.
! Use "Restart and run all" before you share one.

# uv => uv sync ; {{uv}} writes
uv installs Python and packages, and writes down exact versions.
$ uv init
$ uv add pandas
$ uv run script.py
$ uv sync          # rebuild the same setup on another computer
= pyproject.toml holds what you asked for. uv.lock holds every exact version. .venv is the folder with the packages.
! Commit the first two, never .venv.

# pyproject.toml
The fact sheet of a Python project: name, version, needed packages.
$ [project]
$ name = "reps"
$ requires-python = ">=3.12"
$ dependencies = ["pandas>=2.2"]
= Tools such as uv and pip read it. You write the limits you need, the lock file stores the exact versions.

# uv.lock
The exact version of every package, also of the ones your packages need.
$ uv lock     # work it out again
$ uv sync     # install exactly this
= Same file, same setup, on any computer. Never edit it by hand, but do commit it.

# .venv
A folder with the packages for this one project.
$ uv sync            # builds it
$ uv run script.py   # uses it
= Each project has its own, so two projects can use different versions of pandas.
! Put .venv in .gitignore. It can always be built again.

# pixi and conda
Package managers for more than one language: R, Python and system tools.
$ pixi init
$ pixi add python r-base pandas
$ pixi run python script.py
= They download ready-built packages from a channel, usually conda-forge. So system libraries come along.

# import => An {{import}} runs the module
import runs the file, stores the result, and gives you its name.
> import math, sys
> "math" in sys.modules
> math.sqrt(16)
= The finished module is kept in sys.modules. A second import only looks it up there.
! Changed your own file? Restart the session, or Python keeps the old one.

# Module names => behind their {{module}}
The name before the dot says where a function comes from.
> import math
> import numpy as np
> math.sqrt(9), np.sqrt([4, 9])
= Each module is its own box of names. So math.sqrt and np.sqrt can live side by side.
! from math import * empties the box into your file. Then later names overwrite earlier ones.
`
