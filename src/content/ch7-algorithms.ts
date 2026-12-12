import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

export const ch7: Chapter = {
  id: 'algorithms', title: 'Algorithms, pattern by pattern', tone: 'c', exam: false,
  lessons: [
    {
      id: 'hashing', title: 'Big O and hash maps', blurb: 'the "have I seen this?" pattern', lang: 'py',
      steps: [
        idea('Big O: what if the input doubles?', 'O(n): twice the time. O(n²): four times. O(log n): one extra step.', {
          lang: 'py', code: 'from time import perf_counter\n\ndef seconds(box, looks=300):\n    start = perf_counter()\n    for i in range(looks):\n        -1 in box              # not there: the worst case\n    return round(perf_counter() - start, 4)\n\nfor n in [10_000, 20_000, 40_000]:\n    print(n, "list:", seconds(list(range(n))), " set:", seconds(set(range(n))))',
          why: 'For 100,000 items: 10 billion steps or 100,000. Hours or an instant.', alt: 'For 20 items nobody cares. Keep it simple then.', hood: 'A nested loop over the same data is the warning sign. Ask: can a set or a dict replace the inner loop?',
        }),
        predict('hashing-p1', 'py', 'How does the time grow?', 'def f(xs):\n    xs = sorted(xs)\n    for x in xs:\n        print(x)\n\nf([3, 1, 2])', ['O(n)', 'O(n log n)', 'O(n²)'], 1, 'Sorting costs n log n, the loop n. The bigger one wins.'),
        idea('Two sum: remember what you have seen', 'For each number, ask: is the missing part already in my notes?', {
          lang: 'py', scene: S.twoSum, code: 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        print("at", x, "need", target - x, "seen", seen)\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n\ntwo_sum([3, 8, 2, 7], 10)',
          why: 'Your quiz answer had the right idea. A dict makes the check instant.', alt: 'If the list is sorted, two pointers do it without extra memory.', hood: 'Check first, store after. So a number never pairs with itself.',
        }),
        code('hashing-c1', 'py', 'Write `two_sum(nums, target)`: the positions of the two numbers that add up to target, smaller position first. Return [] if there are none. One loop only.', {
          start: 'def two_sum(nums, target):\n    ', sol: 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n    return []', tests: ['two_sum([3, 8, 5, 2], 7)', 'two_sum([3, 3], 6)', 'two_sum([3, 1], 6)', 'two_sum(list(range(50000)), 99997)'],
          hints: ['Keep a dict: number → position.', 'For each x, look for target - x in the dict before you store x.'], why: 'Trade a little memory for a lot of time.',
          walk: ['`seen` maps each number to where you saw it.', 'For x you need a partner: `target - x`.', 'Partner already seen? Return both positions.', 'Otherwise write down x and go on.'],
          ask: [['What breaks if you store x before checking?', ['Nothing', 'For [3, 1] and target 6, 3 pairs with itself'], 1, 'Order matters: check, then store.'], ['How much extra memory does it need?', ['O(1)', 'O(n)'], 1, 'In the worst case every number ends up in the dict.']],
        }),
        code('hashing-c2', 'py', 'Write `first_unique(s)`: the position of the first character that appears only once, or -1.', {
          start: 'def first_unique(s):\n    ', sol: 'from collections import Counter\ndef first_unique(s):\n    n = Counter(s)\n    for i, ch in enumerate(s):\n        if n[ch] == 1:\n            return i\n    return -1', tests: ['first_unique("swiss")', 'first_unique("aabb")', 'first_unique("z")'],
          hints: ['Two passes: count first, then look.', 'Counter(s), then enumerate(s).'], why: 'Two passes one after another are still O(n). Only nested ones multiply.',
          walk: ['Pass one: `Counter(s)` counts every letter.', 'Pass two: go left to right and stop at the first with count 1.', 'If the loop ends, there is none: -1.'],
          ask: [['What is the cost of calling s.count(ch) inside the loop?', ['O(n)', 'O(n²)'], 1, 'Each count reads the whole string.'], ['n passes are 2n steps. Why do we write O(n)?', ['Rounding error', 'Constant factors do not change how it grows'], 1, 'Doubling the input still doubles the time.']],
        }),
        code('hashing-c3', 'py', 'Write `group_anagrams(words)`: group words that use the same letters. Keep the order of first appearance. Return a list of lists.', {
          start: 'def group_anagrams(words):\n    ', sol: 'from collections import defaultdict\ndef group_anagrams(words):\n    groups = defaultdict(list)\n    for w in words:\n        groups["".join(sorted(w))].append(w)\n    return list(groups.values())', tests: ['group_anagrams(["eat", "tan", "tea", "nat", "bat"])', 'group_anagrams([])'],
          hints: ['Find a key that is the same for all anagrams.', 'sorted("tea") and sorted("eat") are equal. Join them to a string.'], why: 'Finding the right key is the whole trick. The same key puts things in the same pile.', boss: true,
          walk: ['`sorted(w)` gives the letters in order: eat and tea both give a, e, t.', '`"".join(...)` makes a string, because a list cannot be a dict key.', '`defaultdict(list)` collects words per key.', 'Dicts remember insertion order, so groups come out in order.'],
          ask: [['Why can a list not be a dict key?', ['Too long', 'It can change, so its hash would change'], 1, 'Use a string or a tuple.'], ['Which other problem uses the same trick?', ['Grouping rows by column: groupby', 'Sorting numbers'], 0, 'groupby is a dict of lists inside.']],
        }),
      ],
      cards: [
        card('hashing-k1', 'Pattern: "have I seen it before?"', 'Use a set or dict. O(1) per look.'),
        card('hashing-k2', 'Big O of: sort, dict lookup, "in" on a list', 'O(n log n), O(1), O(n)'),
        card('hashing-k3', 'Two sum: check or store first?', 'Check first, then store. So a number never pairs with itself.'),
      ],
    },
    {
      id: 'pointers', title: 'Two pointers', blurb: 'two fingers on a sorted list', lang: 'py',
      steps: [
        idea('Two fingers moving towards each other', 'In a sorted list you always know which one to move.', {
          lang: 'py', scene: S.twoPointers, code: 'def pair(a, target):            # a is sorted\n    left, right = 0, len(a) - 1\n    while left < right:\n        s = a[left] + a[right]\n        print(a[left], "+", a[right], "=", s)\n        if s == target:\n            return left, right\n        if s < target:\n            left += 1           # too small: bigger left\n        else:\n            right -= 1          # too big: smaller right\n\npair([1, 3, 4, 8, 11], 11)',
          why: 'One pass and no extra memory.', alt: 'A hash map if the list is not sorted and you need the original positions.', hood: 'Sum too small? Only a bigger left number can help. So every pair with the old left is ruled out at once.',
        }),
        code('pointers-c1', 'py', 'Write `is_palindrome(s)`: True if it reads the same both ways, ignoring case and anything that is not a letter or digit. Use two pointers.', {
          start: 'def is_palindrome(s):\n    ', sol: 'def is_palindrome(s):\n    left, right = 0, len(s) - 1\n    while left < right:\n        if not s[left].isalnum():\n            left += 1\n        elif not s[right].isalnum():\n            right -= 1\n        elif s[left].lower() != s[right].lower():\n            return False\n        else:\n            left += 1\n            right -= 1\n    return True', tests: ['is_palindrome("Never odd or even")', 'is_palindrome("reps")', 'is_palindrome("A man, a plan, a canal: Panama")', 'is_palindrome("")'], must: ['while'],
          hints: ['Start at both ends. Skip characters where isalnum() is False.', 'Different letters: return False. Same: move both.'], why: 'Skip, compare, move. One action per round keeps the logic clean.',
          walk: ['Fingers at both ends, until they meet.', 'If the left one is on a space or a comma, move only that one. Same for the right.', 'If both are on letters and differ, you are done: False.', 'If they match, both move inwards.'],
          ask: [['What is the short version with a cleaned string t?', ['t == t[::-1]', 't == sorted(t)', 't in t[::-1]'], 0, 'Fine in practice. It just needs a copy.'], ['Why left < right and not left <= right?', ['It would crash', 'The middle letter does not need checking'], 1, 'Both work here. With < you save one useless comparison.']],
        }),
        predict('pointers-p1', 'py', 'Which condition makes two pointers from both ends work for "pair with sum"?', '', ['The list is sorted', 'The list has no duplicates', 'The list has even length'], 0, 'Only then does moving a finger change the sum in a known direction.'),
        code('pointers-c2', 'py', 'Write `squares(nums)`: nums is sorted and may hold negatives. Return the squares, sorted, in O(n), so without calling sort.', {
          start: 'def squares(nums):\n    ', sol: 'def squares(nums):\n    out = [0] * len(nums)\n    left, right = 0, len(nums) - 1\n    for i in range(len(nums) - 1, -1, -1):\n        if abs(nums[left]) > abs(nums[right]):\n            out[i] = nums[left] ** 2\n            left += 1\n        else:\n            out[i] = nums[right] ** 2\n            right -= 1\n    return out', tests: ['squares([-4, -1, 0, 3, 10])', 'squares([-3, -2])', 'squares([])'], ban: ['sort'],
          hints: ['The biggest square is at one of the two ends.', 'Fill the result from the back.'], why: 'The largest is always at an end. Take it, move that finger, repeat.',
          walk: ['Make a result of the right length.', 'Compare the two ends by size without sign.', 'The bigger one goes to the last free place.', 'Move only the finger you used.'],
          ask: [['Why fill from the back?', ['The ends give you the biggest first', 'It is faster'], 0, 'The smallest is somewhere in the middle, which you reach last.'], ['What would sorting the squares cost?', ['O(n)', 'O(n log n)'], 1, 'Good enough in real life. Interviewers like O(n).']],
        }),
        code('pointers-c3', 'py', 'Write `most_water(h)`: h holds wall heights, one step apart. Pick two walls that hold the most water: distance × the lower wall.', {
          start: 'def most_water(h):\n    ', sol: 'def most_water(h):\n    left, right, best = 0, len(h) - 1, 0\n    while left < right:\n        best = max(best, (right - left) * min(h[left], h[right]))\n        if h[left] < h[right]:\n            left += 1\n        else:\n            right -= 1\n    return best', tests: ['most_water([1, 8, 6, 2, 5, 4, 8, 3, 7])', 'most_water([1, 1])', 'most_water([4, 3, 2, 1, 4])'],
          hints: ['Start as wide as possible.', 'Always move the lower wall. Moving the higher one can never help.'], why: 'You only move the finger that limits you.', boss: true,
          walk: ['Start at both ends: the widest pair.', 'Area = distance × lower wall. Keep the best.', 'Moving inwards loses width. Only a higher lower wall can make up for it.', 'So move the lower one.'],
          ask: [['Why can you ignore all other pairs with the lower wall?', ['They were checked already', 'They are narrower and no higher than that wall'], 1, 'That is the proof. Being able to say it shows you understand it.'], ['What would trying all pairs cost?', ['O(n²)', 'O(n log n)'], 0, 'Two nested loops.']],
        }),
      ],
      cards: [
        card('pointers-k1', 'When do you think of two pointers?', 'Sorted list, pairs, palindromes, or comparing from both ends.'),
        card('pointers-k2', 'Pair sum is too small. Which finger moves?', 'The left one, to a bigger number.'),
      ],
    },
    {
      id: 'window', title: 'Sliding window', blurb: 'longest, shortest, best stretch', lang: 'py',
      steps: [
        idea('Do not recompute, adjust', 'Add what comes in, drop what goes out.', {
          lang: 'py', scene: S.slide, code: '# longest stretch with a sum of at most 8\nxs = [3, 1, 6, 2, 1, 4]\nleft = total = best = 0\nfor right, x in enumerate(xs):\n    total += x                  # take one in\n    while total > 8:            # too much: let go on the left\n        total -= xs[left]\n        left += 1\n    best = max(best, right - left + 1)\n    print(xs[left:right + 1], "sum", total, "best", best)',
          why: 'Each item enters once and leaves once. So it is O(n), even with a while inside.', alt: 'pandas: s.rolling(3).sum() for fixed windows.', hood: 'Trigger words: "longest", "shortest" or "best" together with "in a row" or "substring".',
        }),
        code('window-c1', 'py', 'Write `best_sum(xs, k)`: the highest sum of k neighbours. Do not add up each window from scratch.', {
          start: 'def best_sum(xs, k):\n    ', sol: 'def best_sum(xs, k):\n    total = best = sum(xs[:k])\n    for i in range(k, len(xs)):\n        total += xs[i] - xs[i - k]\n        best = max(best, total)\n    return best', tests: ['best_sum([2, 1, 5, 1, 3], 3)', 'best_sum([-1, -2, -3], 2)', 'best_sum([4], 1)', 'best_sum(list(range(100000)), 50000)'],
          hints: ['First window: sum(xs[:k]).', 'Then total += xs[i] - xs[i - k].'], why: 'One plus, one minus per step, no matter how wide the window is.',
          walk: ['`sum(xs[:k])` is the first window.', 'At each step xs[i] comes in and xs[i - k] goes out.', 'Compare with the best so far.'],
          ask: [['Why not start with best = 0?', ['It is slower', 'All-negative lists would give 0, which is wrong'], 1, 'Start with a real window, not a guess.'], ['What would sum(xs[i:i+k]) for every i cost?', ['O(n)', 'O(n × k)'], 1, 'With k = 50,000 you would feel it.']],
        }),
        code('window-c2', 'py', 'Write `longest_unique(s)`: length of the longest stretch without a repeated character.', {
          start: 'def longest_unique(s):\n    ', sol: 'def longest_unique(s):\n    seen = set()\n    left = best = 0\n    for right, ch in enumerate(s):\n        while ch in seen:\n            seen.remove(s[left])\n            left += 1\n        seen.add(ch)\n        best = max(best, right - left + 1)\n    return best', tests: ['longest_unique("abcabcbb")', 'longest_unique("bbbb")', 'longest_unique("pwwkew")', 'longest_unique("")'],
          hints: ['A set holds the letters in the window.', 'If the new letter is in it, drop letters from the left until it is gone.'], why: 'Grow on the right, repair on the left.',
          walk: ['`seen` is what is inside the window right now.', 'New letter already there? Remove from the left until it is not.', 'Then add it.', 'Window length is right - left + 1.'],
          ask: [['There is a while inside a for. Why is it still O(n)?', ['It is not', 'left only moves forward, at most n times in total'], 1, 'Count the total moves, not the nesting.'], ['Why + 1 in right - left + 1?', ['Both ends are included', 'Python starts at 0'], 0, 'From 2 to 2 is one item, not zero.']],
        }),
        predict('window-p1', 'py', 'Which problem fits a sliding window?', '', ['Longest run of days with at most 2 rainy ones', 'Shortest path in a maze', 'All ways to order 5 books'], 0, '"Longest" and "in a row" with a limit. The others are BFS and backtracking.'),
        code('window-c3', 'py', 'Write `longest_dry(days, k)`: days is a string of "s" (sun) and "r" (rain). Return the longest stretch with at most k rainy days.', {
          start: 'def longest_dry(days, k):\n    ', sol: 'def longest_dry(days, k):\n    left = rain = best = 0\n    for right, d in enumerate(days):\n        rain += d == "r"\n        while rain > k:\n            rain -= days[left] == "r"\n            left += 1\n        best = max(best, right - left + 1)\n    return best', tests: ['longest_dry("ssrsrrssss", 1)', 'longest_dry("rrr", 0)', 'longest_dry("ssss", 2)', 'longest_dry("rsrsr", 2)'],
          hints: ['Count the rain in the window.', 'While there is too much, move left and subtract if a rainy day drops out.'], why: 'Same skeleton, different rule. Learn the skeleton once.', boss: true,
          walk: ['`rain += d == "r"` adds 1 for a rainy day, because True counts as 1.', 'Too much rain: shrink from the left.', 'When the day that drops out was rainy, count one less.', 'The window is valid again, so measure it.'],
          ask: [['What changes for "shortest stretch with sum at least t"?', ['Measure inside the while, while it is valid', 'Nothing'], 0, 'For longest: shrink until valid, then measure. For shortest: measure, then shrink as long as it stays valid.'], ['Does "sum at least t" also work with negative numbers?', ['Yes', 'No, growing the window might lower the sum'], 1, 'The window needs a direction you can rely on. With negatives, use running sums and a dict.']],
        }),
      ],
      cards: [
        card('window-k1', 'Sliding window: the skeleton', 'for right: add. while invalid: remove left, left += 1. Update best.'),
        card('window-k2', 'Trigger words for a sliding window', 'Longest, shortest or best + in a row, substring, consecutive'),
      ],
    },
    {
      id: 'stacks', title: 'Stacks and queues', blurb: 'last in first out, and the other one', lang: 'py',
      steps: [
        idea('A stack: only the top matters', 'Like plates. Last one on, first one off.', {
          lang: 'py', scene: S.stack, code: 'stack = []\nstack.append("a")   # put on top\nstack.append("b")\nstack[-1]           # look at the top\nstack.pop()         # take from top\n\nfrom collections import deque\nq = deque(["a", "b"])\nq.append("c")\nq.popleft()         # a queue: first in, first out',
          why: 'Use it when the newest open thing must be closed first: brackets, undo, nested calls.', alt: 'A queue (deque) for "in order of arrival".', hood: 'list.pop(0) shifts every other item: O(n). deque.popleft() is O(1).',
        }),
        code('stacks-c1', 'py', 'Write `valid(s)`: True if all brackets ()[]{} are closed in the right order.', {
          start: 'def valid(s):\n    ', sol: 'def valid(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack', tests: ['valid("([])")', 'valid("([)]")', 'valid("((")', 'valid("]")', 'valid("")'],
          hints: ['Openers go on the stack.', 'A closer must match the top. At the end, the stack must be empty.'], why: 'Three ways to fail: nothing to close, wrong type, something left open.',
          walk: ['`pairs` says which opener belongs to each closer.', 'Opener: put it on the pile.', 'Closer: the pile must not be empty, and its top must match.', '`return not stack` is True only if nothing is left open.'],
          ask: [['Would counting openers and closers be enough?', ['Yes', 'No, "([)]" would pass'], 1, 'Counting forgets the order. The stack remembers it.'], ['What if you forget "not stack" in the check?', ['"]" crashes with IndexError', 'Nothing'], 0, 'pop from an empty list fails. Always check first.']],
        }),
        predict('stacks-p1', 'py', 'You process print jobs in the order they arrive. Which one?', '', ['Stack', 'Queue'], 1, 'First come, first served: deque with append and popleft.'),
        code('stacks-c2', 'py', 'Write `days_to_warmer(t)`: for each day, how many days until a warmer one? 0 if it never comes. Aim for O(n).', {
          start: 'def days_to_warmer(t):\n    ', sol: 'def days_to_warmer(t):\n    out = [0] * len(t)\n    waiting = []\n    for i, x in enumerate(t):\n        while waiting and t[waiting[-1]] < x:\n            j = waiting.pop()\n            out[j] = i - j\n        waiting.append(i)\n    return out', tests: ['days_to_warmer([13, 14, 15, 11, 9, 12, 16, 13])', 'days_to_warmer([3, 2, 1])', 'days_to_warmer([])', 'days_to_warmer([5, 5, 6])'],
          hints: ['Keep a stack of days that still wait for a warmer one.', 'A warm day answers everyone on top of the stack who is colder.'], why: 'This is a monotonic stack. Remember it for every "next bigger" question.', boss: true,
          walk: ['`waiting` holds positions of days without an answer yet.', 'Today is warmer than the day on top? That day has its answer: i - j.', 'Keep popping while that is true.', 'Then today joins the queue of waiting days.', 'Who is left at the end never gets warmer: 0.'],
          ask: [['Why is it O(n) with a while inside a for?', ['Each day goes on once and comes off once', 'The while runs only once'], 0, 'At most 2n moves in total.'], ['Why store positions and not temperatures?', ['To save memory', 'You need the distance, and t[i] gives the temperature anyway'], 1, 'The position contains more information.']],
        }),
      ],
      cards: [
        card('stacks-k1', 'Python: stack and queue', 'Stack: list with append and pop. Queue: deque with append and popleft.'),
        card('stacks-k2', 'Pattern for "next bigger element"', 'Monotonic stack of positions still waiting for an answer'),
      ],
    },
    {
      id: 'search', title: 'Binary search and heaps', blurb: 'halve it, or keep the top k', lang: 'py',
      steps: [
        idea('Throw away half each time', 'A sorted million takes 20 looks.', {
          lang: 'py', scene: S.binary, code: 'def where(a, x):\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        print("look at", a[mid], "in", a[lo:hi + 1])\n        if a[mid] == x:\n            return mid\n        if a[mid] < x:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1\n\nwhere([1, 3, 4, 8, 11, 15, 20], 11)',
          why: 'One look removes half the options.', alt: 'from bisect import bisect_left does it for you. For unsorted data use a set.', hood: 'The + 1 and - 1 matter. Without them lo and hi can stand still, and the loop never ends.',
        }),
        code('search-c1', 'py', 'Write `find(a, x)`: the position of x in the sorted list a, or -1. Binary search by hand.', {
          start: 'def find(a, x):\n    ', sol: 'def find(a, x):\n    lo, hi = 0, len(a) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if a[mid] == x:\n            return mid\n        if a[mid] < x:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return -1', tests: ['find([2, 5, 8, 12, 16, 23, 38], 23)', 'find([2, 5], 3)', 'find([], 1)', 'find([7], 7)'], ban: ['.index', ' in a'], must: ['while'],
          hints: ['lo and hi mark what is still possible.', 'lo = mid + 1 or hi = mid - 1. Never just mid.'], why: 'Worth knowing by heart. Write it until your fingers do it alone.',
          walk: ['`lo <= hi` means there is still something to search.', 'Look at the middle.', 'Too small? Everything up to mid is out: `lo = mid + 1`.', 'Too big? `hi = mid - 1`.', 'lo has passed hi? It is not there.'],
          ask: [['What goes wrong with while lo < hi here?', ['A list with one element is never checked', 'Endless loop'], 0, 'lo and hi are equal, and the loop ends before looking.'], ['How many looks for a billion items?', ['About 30', 'About 1,000'], 0, '2 to the power of 30 is about a billion.']],
        }),
        code('search-c2', 'py', 'Binary search on the answer. Write `min_speed(piles, hours)`: you eat `speed` pieces per hour, one pile at a time (a started hour counts in full). Find the lowest whole speed that finishes in time.', {
          start: 'def min_speed(piles, hours):\n    ', sol: 'def min_speed(piles, hours):\n    lo, hi = 1, max(piles)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        need = sum((p + mid - 1) // mid for p in piles)\n        if need <= hours:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo', tests: ['min_speed([3, 6, 7, 11], 8)', 'min_speed([30, 11, 23, 4, 20], 5)', 'min_speed([5], 5)'],
          hints: ['Fast enough at speed s means fast enough at s + 1. So the answers are sorted: no, no, yes, yes.', 'Hours for one pile: (p + s - 1) // s, which rounds up.'], why: 'Whenever the answers go "no, no, yes, yes", you can search for the first yes.',
          walk: ['The answer is between 1 and the biggest pile.', 'Try the middle speed and count the hours.', 'In time? Maybe slower works too: `hi = mid`, keeping mid.', 'Too slow? `lo = mid + 1`.', 'They meet at the first speed that works.'],
          ask: [['Why hi = mid and not mid - 1?', ['mid works and might be the answer', 'Habit'], 0, 'Do not throw away a working answer.'], ['What does (7 + 3) // 4 compute?', ['7 / 4 rounded up', '7 / 4 rounded down'], 0, '(p + s - 1) // s rounds up without floats. -(-p // s) does too.']],
        }),
        idea('A heap always knows the smallest', 'Not sorted, but the minimum is always at the front.', {
          lang: 'py', code: 'import heapq\nh = []\nfor n in [5, 2, 8, 1]:\n    heapq.heappush(h, n)\nh[0]                      # smallest, always in front\nheapq.heappop(h)          # take it out\nh\nheapq.nlargest(2, [4, 9, 1, 7])\nheapq.nlargest(1, ["tea", "coffee"], key=len)',
          why: 'For the top k of a huge stream you only keep k items.', alt: 'sorted(xs)[-k:] for small data.', hood: 'push and pop cost O(log n). For the largest first, push the negative.',
        }),
        predict('search-p1', 'py', 'Top 10 of 10 million numbers that arrive one by one. Best tool?', '', ['Sort everything at the end', 'A heap with 10 items', 'A dict'], 1, 'Memory for 10 items instead of 10 million.'),
        code('search-c3', 'py', 'Write `top_k(nums, k)`: the k largest, biggest first, using a heap that never holds more than k items.', {
          start: 'import heapq\n\ndef top_k(nums, k):\n    ', sol: 'import heapq\ndef top_k(nums, k):\n    h = []\n    for x in nums:\n        heapq.heappush(h, x)\n        if len(h) > k:\n            heapq.heappop(h)\n    return sorted(h, reverse=True)', tests: ['top_k([5, 1, 9, 3, 9, 7], 3)', 'top_k([2], 1)', 'top_k([4, 4, 4], 2)'], must: ['heappush', 'heappop'], ban: ['nlargest'],
          hints: ['Push each number. If the heap gets too big, pop the smallest.', 'What is left are the k largest.'], why: 'It sounds backwards: keep the largest by always removing the smallest.', boss: true,
          walk: ['Push every number.', 'More than k? Pop removes the smallest, the one that does not belong in the top k.', 'In the end k numbers are left.', 'A heap is not sorted, so sort the few that remain.'],
          ask: [['What does it cost?', ['O(n log k)', 'O(n²)', 'O(k)'], 0, 'n pushes into a heap of size k.'], ['How do you use heapq as "largest first"?', ['heapq.max()', 'Push -x and flip the sign when you pop'], 1, 'The classic trick, and it works in every Python version.']],
        }),
      ],
      cards: [
        card('search-k1', 'Binary search: loop condition and updates', 'while lo <= hi, lo = mid + 1, hi = mid - 1'),
        card('search-k2', 'When can you binary search on the answer?', 'When the checks go no, no, yes, yes: once it works, it keeps working.'),
        card('search-k3', 'Keep the k largest of a stream', 'A min-heap of size k. Pop the smallest when it is too full.'),
      ],
    },
    {
      id: 'recursion', title: 'Recursion and backtracking', blurb: 'solve a smaller one, try and undo', lang: 'py',
      steps: [
        idea('Trust the smaller call', 'Say what to do with the smallest case. Then use the answer for something smaller.', {
          lang: 'py', scene: S.recursion, code: 'def f(n):\n    print("  " * (4 - n) + f"f({n})")\n    if n <= 1:          # base case\n        return 1\n    return n * f(n - 1) # smaller problem\n\nf(4)',
          why: 'Perfect for things that contain themselves: folders, nested lists, trees.', alt: 'A loop for simple chains. Python stops at about 1,000 calls deep.', hood: 'Every open call waits on the call stack with its own variables.',
        }),
        predict('recursion-p1', 'py', 'What happens?', 'def f(n):\n    return n + f(n - 1)\n\nf(3)', ['6', '0', 'RecursionError'], 2, 'No base case, so it never stops: 3, 2, 1, 0, -1, ...'),
        code('recursion-c1', 'py', 'Write `flatten(x)`: turn a list nested to any depth into one flat list.', {
          start: 'def flatten(x):\n    ', sol: 'def flatten(x):\n    out = []\n    for item in x:\n        if isinstance(item, list):\n            out.extend(flatten(item))\n        else:\n            out.append(item)\n    return out', tests: ['flatten([1, [2, [3, 4]], [[5]]])', 'flatten([])', 'flatten([[], [1]])'],
          hints: ['For each item: is it a list? Then flatten it as well.', 'extend adds all items of a list, append adds one thing.'], why: 'You handle one level. The call handles everything below it.',
          walk: ['Go through the items of this level.', 'A list inside? Trust `flatten(item)` to return it flat, and extend with it.', 'Anything else: append it.', 'The base case is hidden: a list without lists inside makes no more calls.'],
          ask: [['What if you used append instead of extend?', ['Nothing changes', 'The inner lists stay nested'], 1, 'append puts the list in as one item.'], ['A folder with folders: which shape of code do you need?', ['The same one', 'Two nested loops'], 0, 'Files are the plain items, folders are the lists.']],
        }),
        idea('Backtracking: choose, go on, undo', 'Try every option, but stop early when it cannot work.', {
          lang: 'py', code: 'out = []\ndef go(path, rest):\n    if not rest:               # nothing left: one order is ready\n        out.append(path[:])    # copy!\n        return\n    for i, choice in enumerate(rest):\n        path.append(choice)                  # choose\n        go(path, rest[:i] + rest[i + 1:])    # go on\n        path.pop()                           # undo\n\ngo([], ["a", "b", "c"])',
          why: 'One list is reused for all paths. Undo brings it back to how it was.', alt: 'itertools.permutations and combinations when there is no extra rule.', hood: 'Without path[:] you store the same list many times, and it is empty at the end. That is lesson one: names and copies.',
        }),
        code('recursion-c2', 'py', 'Write `subsets(xs)`: all subsets of xs, sorted with `sorted()` at the end. Use backtracking, no itertools.', {
          start: 'def subsets(xs):\n    ', sol: 'def subsets(xs):\n    out = []\n    def go(i, path):\n        if i == len(xs):\n            out.append(path[:])\n            return\n        go(i + 1, path)\n        path.append(xs[i])\n        go(i + 1, path)\n        path.pop()\n    go(0, [])\n    return sorted(out)', tests: ['subsets([1, 2, 3])', 'subsets([])', 'len(subsets(list(range(8))))'], ban: ['itertools'],
          hints: ['For each item there are two choices: leave it or take it.', 'When i reaches the end, save a copy of path.'], why: 'Two choices per item gives 2 × 2 × 2 = 8 subsets.',
          walk: ['`i` is the item we decide about.', 'First go on without it.', 'Then take it, go on, and undo with `pop()`.', 'At the end, save `path[:]`, a copy.'],
          ask: [['How many subsets do 20 items have?', ['400', 'About a million'], 1, '2 to the power of 20. That is O(2ⁿ), so it only works for small n.'], ['What would out.append(path) without [:] give?', ['The right result', 'A list of empty lists'], 1, 'All entries are the same list, and it ends empty.']],
        }),
        code('recursion-c3', 'py', 'Write `combos(prices, total)`: all ways to reach total exactly, where each price can be used any number of times. prices is sorted, and so is each combination.', {
          start: 'def combos(prices, total):\n    ', sol: 'def combos(prices, total):\n    out = []\n    def go(start, left, path):\n        if left == 0:\n            out.append(path[:])\n            return\n        for i in range(start, len(prices)):\n            if prices[i] > left:\n                break\n            path.append(prices[i])\n            go(i, left - prices[i], path)\n            path.pop()\n    go(0, total, [])\n    return out', tests: ['sorted(combos([2, 3, 6, 7], 7))', 'sorted(combos([2, 3, 5], 8))', 'combos([5], 3)'],
          hints: ['Keep track of how much is left.', 'Pass on i, not 0. Then [2, 3] appears, but not also [3, 2].'], why: 'Two ideas: a start index against duplicates, and break as soon as the price is too high.', boss: true,
          walk: ['`left` is what still needs to be paid. 0 means found.', 'The loop begins at `start`, so prices never go down within a path.', 'Too expensive? All later ones are too, so `break`.', 'Choose, go on with the same i (reuse is allowed), undo.'],
          ask: [['What changes if each price can be used only once?', ['go(i + 1, ...) instead of go(i, ...)', 'Remove the break'], 0, 'Then the next choice starts after this one.'], ['What does the break save?', ['Nothing, only style', 'Whole branches that can never work'], 1, 'This is called pruning. It makes backtracking usable.']],
        }),
      ],
      cards: [
        card('recursion-k1', 'The two parts of every recursive function', 'A base case that stops, and a call on something smaller'),
        card('recursion-k2', 'Backtracking in three words', 'Choose, go on, undo'),
        card('recursion-k3', 'Why out.append(path[:])?', 'path keeps changing. You need a copy of how it looks now.'),
      ],
    },
    {
      id: 'graphs', title: 'Grids and graphs', blurb: 'BFS, DFS, shortest path', lang: 'py',
      steps: [
        idea('BFS spreads like water', 'Use a queue, and mark what you have visited.', {
          lang: 'py', scene: S.bfs, code: 'from collections import deque\nnear = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": ["F"], "E": ["F"], "F": []}\n\ndef steps(start, goal):\n    q = deque([(start, 0)])\n    seen = {start}\n    while q:\n        node, d = q.popleft()\n        print(node, "after", d, "steps")\n        if node == goal:\n            return d\n        for nb in near[node]:\n            if nb not in seen:\n                seen.add(nb)\n                q.append((nb, d + 1))\n\nsteps("A", "F")',
          why: 'Near things come first. So the first arrival is the shortest way.', alt: 'DFS (recursion or a stack) when you only need "is it connected?" or "how many groups?".', hood: 'Mark as seen when you add, not when you take out. Otherwise the same node joins the queue many times.',
        }),
        code('graphs-c1', 'py', 'Write `shortest(grid)`: the fewest steps from top left to bottom right. "." is free, "#" is a wall, moves go up, down, left, right. Return -1 if there is no way.', {
          start: 'from collections import deque\n\ndef shortest(grid):\n    ', sol: 'from collections import deque\ndef shortest(grid):\n    rows, cols = len(grid), len(grid[0])\n    if grid[0][0] == "#":\n        return -1\n    q = deque([(0, 0, 0)])\n    seen = {(0, 0)}\n    while q:\n        r, c, d = q.popleft()\n        if (r, c) == (rows - 1, cols - 1):\n            return d\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "." and (nr, nc) not in seen:\n                seen.add((nr, nc))\n                q.append((nr, nc, d + 1))\n    return -1', tests: ['shortest(["..#", ".#.", "..."])', 'shortest([".#", "#."])', 'shortest(["."])', 'shortest(["....", "###.", "...."])'], must: ['popleft'],
          hints: ['The queue holds (row, column, distance).', 'For each of 4 directions: inside the grid, free, and not seen.'], why: 'Border check, wall check, seen check. The same three lines in every grid problem.',
          walk: ['Start with one cell at distance 0.', 'Take the oldest cell from the queue.', 'Is it the goal? BFS guarantees that d is the minimum.', 'Otherwise add every free, new neighbour with d + 1.', 'Queue empty? There is no way.'],
          ask: [['What if you used pop() instead of popleft()?', ['Same result', 'It becomes DFS, and the first way found may not be the shortest'], 1, 'One word changes the whole algorithm.'], ['Roads have different lengths. Is BFS still right?', ['Yes', 'No, you need Dijkstra with a heap'], 1, 'BFS counts steps, not kilometres.']],
        }),
        code('graphs-c2', 'py', 'Write `islands(grid)`: how many separate groups of "x" are there? Neighbours are up, down, left, right.', {
          start: 'def islands(grid):\n    ', sol: 'def islands(grid):\n    rows, cols = len(grid), len(grid[0])\n    seen = set()\n    def flood(r, c):\n        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != "x" or (r, c) in seen:\n            return\n        seen.add((r, c))\n        flood(r + 1, c); flood(r - 1, c); flood(r, c + 1); flood(r, c - 1)\n    n = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == "x" and (r, c) not in seen:\n                n += 1\n                flood(r, c)\n    return n', tests: ['islands(["xx.", "..x", "x.x"])', 'islands(["..."])', 'islands(["xxx", "x.x", "xxx"])'],
          hints: ['Go over every cell. New land? Count one and mark the whole island.', 'Marking is a small recursive function.'], why: 'Count the starts, not the cells.',
          walk: ['`flood` marks one cell and then its neighbours.', 'It stops at the border, at water and at marked land.', 'The outer loop finds land nobody has marked yet: a new island.', 'After flooding, the rest of that island is no longer counted.'],
          ask: [['What is the running time?', ['O(rows × cols)', 'O((rows × cols)²)'], 0, 'Every cell is marked once.'], ['Friends of friends in a network: how many separate circles? Same idea?', ['Yes, nodes instead of cells', 'No'], 0, 'Only the neighbour function changes.']],
        }),
        predict('graphs-p1', 'py', 'Course A needs B, B needs C. In what order do you take them?', 'needs = {"A": ["B"], "B": ["C"]}', ['BFS from A', 'Topological sort', 'Binary search'], 1, 'Always take what has no open requirements left. If nothing is free and courses remain, there is a circle.'),
        code('graphs-c3', 'py', 'Write `order(needs)`: a valid order for all courses. needs maps a course to the list it requires. Pick the alphabetically first free course each time. Return [] if there is a circle.', {
          start: 'def order(needs):\n    ', sol: 'def order(needs):\n    courses = set(needs) | {b for bs in needs.values() for b in bs}\n    open_ = {c: set(needs.get(c, [])) for c in courses}\n    out = []\n    while open_:\n        free = sorted(c for c, bs in open_.items() if not bs)\n        if not free:\n            return []\n        c = free[0]\n        out.append(c)\n        del open_[c]\n        for bs in open_.values():\n            bs.discard(c)\n    return out', tests: ['order({"A": ["B"], "B": ["C"]})', 'order({"D": ["A", "B"], "A": [], "B": ["A"]})', 'order({"A": ["B"], "B": ["A"]})'],
          hints: ['Collect all courses, also those that are only required.', 'Free means: no open requirements. Take it, then cross it off everywhere.'], why: 'Package managers do exactly this when you install something.', boss: true,
          walk: ['`courses` holds everything that appears anywhere.', '`open_` keeps the missing requirements for each course.', 'Nothing free although courses remain? A circle.', 'Take the first free one and cross it off the others.'],
          ask: [['How do you make this faster for thousands of courses?', ['Count open requirements and keep a queue of free ones', 'Sort more often'], 0, 'Known as Kahn\'s algorithm. Here we search everything in each round.'], ['What does a circle mean in real life?', ['Two courses require each other, so neither can start', 'A course is taken twice'], 0, 'uv and pip report it as a dependency conflict.']],
        }),
      ],
      cards: [
        card('graphs-k1', 'Shortest path with equal steps', 'BFS with deque and a seen set'),
        card('graphs-k2', 'BFS vs DFS', 'BFS: queue, nearest first. DFS: stack or recursion, deep first.'),
        card('graphs-k3', 'The 3 checks before visiting a grid cell', 'Inside the grid, allowed, not seen yet'),
      ],
    },
    {
      id: 'dp', title: 'Dynamic programming', blurb: 'save answers, reuse them', lang: 'py',
      steps: [
        idea('Never solve the same thing twice', 'Big answer from small answers, saved in a table.', {
          lang: 'py', scene: S.dp, code: 'ways = [1, 1]\nfor i in range(2, 7):\n    ways.append(ways[i - 1] + ways[i - 2])\n    print(i, ways)\n\n# or top-down\nfrom functools import cache\n@cache\ndef climb(i):\n    return 1 if i <= 1 else climb(i - 1) + climb(i - 2)\n\nclimb(50)          # at once. Try it without @cache: n = 25 is already slow',
          why: 'Plain recursion needs over a trillion calls for n = 60. With saved answers it needs 60.', alt: 'Start with recursion plus @cache. It is the easiest way to find the rule.', hood: 'Three questions: What does dp[i] mean? How does it follow from earlier ones? What are the easy cases?',
        }),
        code('dp-c1', 'py', 'Write `climb(n)`: the number of ways to climb n stairs, taking 1, 2 or **3** at a time.', {
          start: 'def climb(n):\n    ', sol: 'def climb(n):\n    ways = [1, 1, 2]\n    for i in range(3, n + 1):\n        ways.append(ways[i - 1] + ways[i - 2] + ways[i - 3])\n    return ways[n]', tests: ['[climb(i) for i in range(7)]', 'climb(50)'],
          hints: ['The last step was 1, 2 or 3. So you came from i-1, i-2 or i-3.', 'Easy cases: 1, 1, 2 for n = 0, 1, 2.'], why: 'Ask about the last step. That gives you the rule.',
          walk: ['`ways[i]` is the number of ways to reach stair i.', 'The last move came from i-1, i-2 or i-3.', 'So add up those three answers.', 'The first three values are the easy cases.'],
          ask: [['Why is climb(0) = 1 and not 0?', ['Mistake', 'There is one way to do nothing'], 1, 'Otherwise the sums do not work out.'], ['Do you need the whole list?', ['Yes', 'No, the last three values are enough'], 1, 'That brings memory down to O(1).']],
        }),
        code('dp-c2', 'py', 'Write `coins(values, total)`: the fewest coins to pay total exactly, or -1. Each coin can be used any number of times.', {
          start: 'def coins(values, total):\n    ', sol: 'def coins(values, total):\n    best = [0] + [float("inf")] * total\n    for t in range(1, total + 1):\n        for v in values:\n            if v <= t:\n                best[t] = min(best[t], best[t - v] + 1)\n    return best[total] if best[total] < float("inf") else -1', tests: ['coins([1, 5, 10, 25], 63)', 'coins([1, 3, 4], 6)', 'coins([2], 3)', 'coins([5], 0)'],
          hints: ['best[t]: fewest coins for amount t.', 'Try each coin as the last one: best[t - v] + 1.'], why: 'Always taking the biggest coin fails: for 6 with 1, 3, 4 it gives 4+1+1, but 3+3 is better.',
          walk: ['`best[0] = 0`. Everything else starts as "impossible": infinity.', 'For each amount, try every coin as the last one.', '`best[t - v] + 1` is the best way to the rest, plus this coin.', 'Still infinity at the end? Not possible.'],
          ask: [['Why does "biggest first" sometimes fail?', ['It looks only at the next step, not at what is left', 'It is too slow'], 0, 'That is a greedy algorithm. DP checks all options, but each only once.'], ['What is the running time?', ['O(total × number of coins)', 'O(2 to the power of total)'], 0, 'Two nested loops.']],
        }),
        predict('dp-p1', 'py', 'Which sign points to dynamic programming?', '', ['Count ways or find the best, and subproblems repeat', 'The data is sorted', 'You need the order of arrival'], 0, 'Best or count, with choices at each step, and the same smaller question again and again.'),
        code('dp-c3', 'py', 'Write `rob(values)`: pick numbers with the highest sum, but never two neighbours.', {
          start: 'def rob(values):\n    ', sol: 'def rob(values):\n    take = skip = 0\n    for v in values:\n        take, skip = skip + v, max(take, skip)\n    return max(take, skip)', tests: ['rob([2, 7, 9, 3, 1])', 'rob([5, 1, 1, 5])', 'rob([])', 'rob([4])'],
          hints: ['Two states for each number: taken or skipped.', 'If you take it, the one before must have been skipped.'], why: 'Two variables are enough, because only the last position matters.',
          walk: ['`take`: best sum if the last one was taken. `skip`: best if it was not.', 'Take v now: the last one must be skipped, so `skip + v`.', 'Skip v: the better of both.', 'Both change at once, thanks to the tuple.'],
          ask: [['What goes wrong in two separate lines: take = skip + v, then skip = max(take, skip)?', ['Nothing', 'skip already sees the new take'], 1, 'Tuple assignment computes the right side first. Same reason a, b = b, a works.'], ['In a DP table, what is dp[i] here?', ['Best sum using the first i numbers', 'The i-th number'], 0, 'Saying clearly what dp[i] means is half the solution.']],
        }),
        code('dp-c4', 'py', 'Write `edit(a, b)`: the fewest single-letter changes (insert, delete, replace) to turn a into b. `@cache` is fine.', {
          start: 'from functools import cache\n\ndef edit(a, b):\n    ', sol: 'from functools import cache\ndef edit(a, b):\n    @cache\n    def go(i, j):\n        if i == 0 or j == 0:\n            return i + j\n        if a[i - 1] == b[j - 1]:\n            return go(i - 1, j - 1)\n        return 1 + min(go(i - 1, j), go(i, j - 1), go(i - 1, j - 1))\n    return go(len(a), len(b))', tests: ['edit("kitten", "sitting")', 'edit("", "abc")', 'edit("same", "same")', 'edit("horse", "ros")'],
          hints: ['go(i, j): cost for the first i letters of a and the first j of b.', 'Last letters equal? No cost. Otherwise 1 + the best of three options.'], why: 'Spell checkers and DNA comparison are built on this.', boss: true,
          walk: ['`go(i, j)` looks at the beginnings of both words.', 'One of them empty? Insert or delete the rest: i + j.', 'Last letters equal: carry on without them, for free.', 'Otherwise: delete, insert or replace. Take the cheapest, plus 1.', '`@cache` remembers every (i, j).'],
          ask: [['How many different (i, j) are there?', ['len(a) × len(b), roughly', '3 to the power of len(a)'], 0, 'So with cache it is O(n × m). Without it, it grows explosively.'], ['Which option is go(i - 1, j)?', ['Delete a letter from a', 'Replace', 'Insert a letter'], 0, 'One letter less in a, b stays the same.']],
        }),
      ],
      cards: [
        card('dp-k1', 'The three questions of DP', 'What does dp[i] mean? How does it follow from earlier ones? What are the easy cases?'),
        card('dp-k2', 'Python: save results of a recursive function', '@cache from functools'),
        card('dp-k3', 'Greedy vs DP', 'Greedy takes the best next step. DP compares all options, each solved once.'),
      ],
    },
  ],
}
