import { card, code, idea, oral, predict, type Chapter } from './types'

export const ch3: Chapter = {
  id: 'text', title: 'Text and patterns', tone: 'c', exam: true,
  lessons: [
    {
      id: 'regex', title: 'Regex by playing', blurb: 'patterns, greedy, groups in Python', lang: 'py',
      steps: [
        idea('A pattern describes a shape', 'Change the pattern and watch what lights up.', {
          lang: 'py', lab: 'regex', code: 'import re\ntext = "Mail ana@lux,  call 12 or 345"\nre.findall(r"\\d+", text)          # all matches, as text\nre.search(r"(\\w+)@(\\w+)", text)   # first match, with groups\nre.sub(r"\\s+", " ", text)         # replace\nre.split(r",\\s*", text)           # cut\nprint(re.match(r"\\d+", text))     # None: match only tries the start\n[(m.start(), m.group()) for m in re.finditer(r"\\d+", text)]',
          why: 'Use it when you know the shape of the text but not the text itself.', alt: 'For fixed text, "in", split() and replace() are easier to read.',
          hood: '\\d digit, \\w letter or digit, \\s space, . anything. + one or more, * any number, ? maybe. ^ start, $ end. r"..." keeps the backslashes as they are.',
        }),
        predict('regex-p1', 'py', 'What does this return?', 'import re\nre.findall(r"<.+>", "<b>hi</b>")', ["['<b>', '</b>']", "['<b>hi</b>']", "['b', '/b']"], 1, '+ is greedy: it grabs as much as it can and still ends on >. Add ? to make it lazy: <.+?> gives the two tags.'),
        code('regex-c1', 'py', 'Get all times like 8:45 or 14:05 from `text` into a list `times`.', {
          setup: 'text = "Tram at 8:45, bus at 14:05, gate 12, fare 2:1"', start: 'import re\ntimes = ', sol: 'import re\ntimes = re.findall(r"\\d{1,2}:\\d{2}", text)', tests: ['times'],
          hints: ['{2} means exactly two. {1,2} means one or two.', 'One or two digits, a colon, two digits.'], why: 'Exact counts keep "2:1" out.',
          walk: ['`\\d{1,2}` matches one or two digits: the hour.', '`:` matches itself.', '`\\d{2}` needs exactly two digits, so 2:1 does not fit.', '`findall` returns every match as a list of strings.'],
          ask: [['What would \\d+:\\d+ find as well?', ['gate 12', '2:1', 'Nothing more'], 1, '+ accepts one digit after the colon too.'], ['Why write r"..." ?', ['It runs faster', 'Python leaves backslashes alone', 'It ignores case'], 1, 'In a normal string, \\b means backspace. In a raw string it reaches regex as "word edge".']],
        }),
        idea('Groups: keep only a part', 'Brackets mark the bit you want. findall then returns only the groups.', {
          lang: 'py', code: 'import re\nm = re.search(r"(\\d+) (EUR|USD)", "Paid 30 EUR")\nm.group(0)   # the whole match\nm.group(1)   # "30"\nm.group(2)   # "EUR"\nre.findall(r"(\\w+)=(\\d+)", "a=1 b=22")  # [("a","1"), ("b","22")]',
          why: 'You match the context but take home only the part you need.', alt: '(?:...) groups without keeping. (?!x) means "not followed by x".', hood: 'search returns None when nothing fits. Calling .group on None is the classic crash.',
        }),
        code('regex-c2', 'py', 'Build a dict `pay` from each name to its weekly amount as a whole number.', {
          setup: 'text = "Holt: 40 EUR/week; Marsh: 125 EUR/week; Vey: 7 EUR/day"', start: 'import re\npay = ', sol: 'import re\npay = {n: int(a) for n, a in re.findall(r"(\\w+): (\\d+) EUR/week", text)}', tests: ['pay'],
          hints: ['Two groups: (\\w+) for the name, (\\d+) for the amount.', 'findall gives pairs. Put them in a dict comprehension with int().'], why: 'Regex gives text. Converting to numbers is always your job.',
          walk: ['`(\\w+): ` captures the name before the colon.', '`(\\d+) EUR/week` captures the amount, but only when /week follows.', 'findall returns [("Holt", "40"), ("Marsh", "125")].', 'The comprehension unpacks each pair and turns the amount into an int.'],
          ask: [['What does findall return when the pattern has no groups?', ['Tuples', 'The full matches as strings', 'Match objects'], 1, 'No groups: whole match. One group: that group. Several: tuples.'], ['How do you get the positions of matches?', ['re.finditer, then m.start()', 're.findall, then index', 're.split'], 0, 'finditer gives match objects, and those know their position.']],
        }),
        code('regex-c3', 'py', 'In `dna`, find every stretch that starts with ATG and ends at the **next** TAA. Store them in `genes`, and the longest in `longest`.', {
          setup: 'dna = "CCATGGGTAACATGCCCGGGTAATTATGTAA"', start: 'import re\n', sol: 'import re\ngenes = re.findall(r"ATG.*?TAA", dna)\nlongest = max(genes, key=len)', tests: ['genes', 'longest'],
          hints: ['"Next" means lazy: .*?', 'max(..., key=len) finds the longest.'], why: '.*? stops at the first chance, .* at the last one.',
          walk: ['`ATG` fixes the start.', '`.*?` takes as little as possible, until `TAA` fits.', 'findall then carries on after each match.', '`max(genes, key=len)` picks by length.'],
          ask: [['What would ATG.*TAA return?', ['The same three', 'One long match up to the last TAA', 'Nothing'], 1, 'Greedy runs to the end and steps back to the last TAA.'], ['Does .*? keep whole groups of three letters?', ['Yes', 'No'], 1, 'For real codons use ATG(?:...)*?TAA, which moves three letters at a time.']],
        }),
        code('regex-c4', 'py', 'Count the molecules in `formulas` that contain fluorine (F), but not just iron (Fe). Store in `n`.', {
          setup: 'formulas = ["C6H5F", "Fe2O3", "CF4", "FeF3", "H2O", None]', start: 'import re\nn = ', sol: 'import re\nn = sum(1 for f in formulas if f and re.search(r"F(?!e)", f))', tests: ['n'],
          hints: ['(?!e) means "not followed by e".', 'Skip None first: if f and re.search(...).'], why: 'A look-ahead checks what comes next without using it up.', boss: true,
          walk: ['`F(?!e)` is an F where the next letter is not e.', 'FeF3 counts, because its second F is followed by 3.', '`if f and ...` protects against None.', '`sum(1 for ...)` counts the hits.'],
          ask: [['Why not just check "F" in f?', ['It is slower', 'Fe would count as fluorine', 'It fails on numbers'], 1, 'Plain text search cannot look at the neighbour.'], ['What does [^e] do differently in F[^e]?', ['Nothing', 'It needs some character after F', 'It ignores case'], 1, 'F at the very end of the text would be missed. A look-ahead also works at the end.']],
        }),
      ],
      cards: [
        card('regex-k1', 'Regex: greedy vs lazy', '.* takes as much as possible. .*? takes as little as possible.'),
        card('regex-k2', 'Regex: word edge, start of text, end of text', '\\b, ^, $'),
        card('regex-k3', 'Python: replace every run of spaces with one space', 're.sub(r"\\s+", " ", s)'),
        card('regex-k4', 'Regex: F not followed by e', 'F(?!e)'),
        oral('regex-k5', 'Your regex finds one giant match instead of several small ones. What happened?', 'A greedy quantifier ran to the last possible end. Make it lazy with ?, or use a narrower class such as [^>]+ instead of .+'),
      ],
    },
    {
      id: 'strings', title: 'Text tools', blurb: 'strip, split, join, f-strings', lang: 'py',
      steps: [
        idea('Strings never change', 'Every method gives you a new string. Store it or lose it.', {
          lang: 'py', code: 's = "  Ana;Ben ;Cleo "\ns.strip()                        # cut spaces at the ends\ns                                # still the old text\n[p.strip() for p in s.split(";")]\n"a,b,c".split(",", maxsplit=1)   # cut once only\n", ".join(["a", "b"])           # "a, b"\n"plot.png".endswith(".png")      # True\ns[0] = "X"                       # TypeError',
          why: 'split and join are opposites: text to list, list to text.', alt: 'In R: str_trim, str_split, str_c(collapse = ", ").', hood: 'join is much faster than adding strings in a loop, because it builds the result once.',
        }),
        predict('strings-p1', 'py', 'What does this print?', 's = "reps"\ns.upper()\nprint(s)', ['REPS', 'reps', 'None'], 1, 'upper() returned a new string and nobody kept it. Write s = s.upper().'),
        code('strings-c1', 'py', 'Clean `raw` into `names`: trimmed, title case, no empty ones, in order.', {
          setup: 'raw = " ana ; BEN;; cleo  ;"', start: 'names = ', sol: 'names = [p.strip().title() for p in raw.split(";") if p.strip()]', tests: ['names'],
          hints: ['Split on ";", then strip each part.', 'An empty string counts as False: if p.strip().'], why: 'Split, clean, filter: the same comprehension shape again.',
          walk: ['`raw.split(";")` gives five parts, some empty or just spaces.', '`if p.strip()` keeps the ones that still have text.', '`.strip().title()` cleans each survivor.'],
          ask: [['What does "a  b".split() give, with no argument?', ["['a', '', 'b']", "['a', 'b']", "['a  b']"], 1, 'Without an argument it splits on any run of spaces. split(" ") would leave an empty part.'], ['And "a,b,c".split(",", 1)?', ["['a', 'b,c']", "['a', 'b', 'c']", "['a']"], 0, 'The second argument limits the number of cuts.']],
        }),
        idea('f-strings: values inside text', 'After the colon comes the format.', {
          lang: 'py', code: 'name, score, n, share, x = "Ana", 9.256, 12500, 0.42, 3\nf"{name}: {score:.1f}"     # one decimal\nf"{n:,}"                   # 12,500\nf"{share:.0%}"             # 42%\nf"{name:<8}|{score:>6}"    # left, right\nf"{x=}"                    # x=3, good for debugging',
          why: 'The value sits where it appears. No counting of placeholders.', alt: 'R: glue("{name}: {score}").',
        }),
        code('strings-c2', 'py', 'Make a list `lines` like `"Lux: 12.5% of 1,200"` for each (city, share, total).', {
          setup: 'rows = [("Lux", 0.125, 1200), ("Metz", 0.5, 98000)]', start: 'lines = ', sol: 'lines = [f"{c}: {s:.1%} of {t:,}" for c, s, t in rows]', tests: ['lines'],
          hints: ['{s:.1%} multiplies by 100 and adds the sign.', '{t:,} adds thousands separators.'], why: 'The format does the rounding. Your data stays exact.',
          walk: ['`for c, s, t in rows` unpacks each tuple into three names.', '`{s:.1%}` turns 0.125 into 12.5%.', '`{t:,}` turns 1200 into 1,200.'],
          ask: [['What is f"{2/3:.2f}"?', ['0.66', '0.67', '0.666'], 1, 'Formatting rounds. It does not cut.'], ['What type is f"{5}"?', ['int', 'str'], 1, 'Always text. Do the maths first, format last.']],
        }),
        code('strings-c3', 'py', 'Write `caesar(text, k)`: shift each lowercase letter by k places, wrapping from z to a. Leave everything else alone.', {
          start: 'def caesar(text, k):\n    ', sol: 'def caesar(text, k):\n    out = []\n    for ch in text:\n        if "a" <= ch <= "z":\n            out.append(chr((ord(ch) - 97 + k) % 26 + 97))\n        else:\n            out.append(ch)\n    return "".join(out)', tests: ['caesar("abc xyz!", 2)', 'caesar(caesar("hello", 5), -5)', 'caesar("Hi", 1)'],
          hints: ['ord("a") is 97. chr(97) is "a".', '(position + k) % 26 wraps around, also for negative k.'], why: 'Turn letters into numbers, do the maths, turn them back. % handles the wrap.', boss: true,
          walk: ['`ord(ch) - 97` gives the place in the alphabet, 0 to 25.', '`(... + k) % 26` moves and wraps around.', '`chr(... + 97)` turns the number back into a letter.', 'Collect the parts in a list, then join once at the end.'],
          ask: [['What is (0 - 5) % 26 in Python?', ['-5', '21', 'Error'], 1, 'Python\'s % follows the sign of the right side, so it wraps nicely. R\'s %% does too.'], ['Why collect in a list instead of out += ch?', ['Strings cannot be added', 'Each += may copy the whole string', 'It sorts the letters'], 1, 'For long texts that adds up. "".join builds it once.']],
        }),
      ],
      cards: [
        card('strings-k1', 'Python: list of strings to one comma-separated string', '", ".join(parts)'),
        card('strings-k2', 'Python: 0.4567 as "45.7%"', 'f"{x:.1%}"'),
        card('strings-k3', 'Python: letter to number and back', 'ord("a") is 97, chr(97) is "a"'),
        card('strings-k4', 'Why did s.replace("a", "b") not change s?', 'Strings cannot change. It returns a new one: s = s.replace("a", "b")'),
      ],
    },
    {
      id: 'stringr', title: 'stringr in R', blurb: 'str_detect, str_extract, str_replace', lang: 'r',
      steps: [
        idea('All start with str_', 'Text first, pattern second. Each one handles a whole vector.', {
          lang: 'r', code: 'library(stringr)\nx <- c("banana", "mango 12", "kiwi")\nstr_detect(x, "an")      # TRUE / FALSE\nstr_which(x, "an")       # positions\nstr_subset(x, "an")      # the matching ones\nstr_subset(x, "an", negate = TRUE)   # the others\nstr_extract(x, "\\\\d+")   # the matched part\nstr_replace_all(x, "a", "o")\nstr_count(x, "a")',
          why: 'One naming rule, so you can guess the function you need.', alt: 'Base R has grepl, sub and regmatches, with the pattern first. Easy to mix up.',
          hood: 'R has no shortcut for backslashes in normal strings, so \\d is written "\\\\d". Or use r"(\\d+)".',
        }),
        idea('The small alphabet of patterns', 'A pattern is made of characters, sets, counts and anchors.', {
          lang: 'r', code: 'x <- c("cat", "cut", "c.t", "42", "a b")\nstr_subset(x, "c.t")          # . is any character\nstr_subset(x, "c\\\\.t")        # a real dot\nstr_subset(x, "c[au]t")       # one of these\nstr_subset(x, "^[^a-z]+$")    # ^ start, $ end, [^ ] none of these\nstr_subset(x, "\\\\d{2,}")      # two digits or more\nstr_subset(x, "[[:digit:]]")  # the same idea, long name\nstr_subset(x, "\\\\s|u")        # a space, or a u\nstr_extract("<b>hi</b>", "<.+>")    # greedy: as much as it can\nstr_extract("<b>hi</b>", "<.+?>")   # lazy: as little as it can\nstr_detect("C:\\\\temp", "\\\\\\\\")      # one real backslash needs four', data: 'library(stringr)', why: 'Ten signs cover nearly every pattern you will write.', alt: 'Python has the same signs, with one backslash in raw text: r"\\d{2,}". [:digit:] is R only.', hood: 'R reads the text first and turns "\\\\d" into \\d. Only then does the pattern engine see it. So each backslash is written twice.',
        }),
        predict('stringr-p1', 'r', 'Which one returns only the words that end in "e"?', 'words <- c("tree", "leaf", "rose")', ['str_detect(words, "e$")', 'str_subset(words, "e$")', 'str_extract(words, "e$")'], 1, 'detect answers TRUE or FALSE. extract returns just the "e". subset keeps the words.'),
        code('stringr-c1', 'r', 'From `words`, keep those with "ch" inside: not at the start and not at the end. Store in `inner`.', {
          setup: 'library(stringr)\nwords <- c("chair", "teacher", "much", "kitchen", "achieve", "dog")', start: 'inner <- ', sol: 'inner <- str_subset(words, ".ch.")', tests: ['inner'],
          hints: ['A dot means any one character.', 'Ask for something before and after: ".ch."'], why: 'Requiring a neighbour on each side rules out both ends.',
          walk: ['`.` before ch: there must be a letter in front.', '`.` after ch: there must be a letter behind.', '`str_subset` returns the words themselves.'],
          ask: [['How do you get the positions instead?', ['str_which(words, ".ch.")', 'str_locate(words)', 'str_count(words, ".ch.")'], 0, 'str_which is which(str_detect(...)). str_locate says where inside each string.'], ['What does str_subset(words, "ch", negate = TRUE) give?', ['Words without ch', 'An error', 'Words with ch removed'], 0, 'negate flips the question.']],
        }),
        code('stringr-c2', 'r', '`labels` look like "S07_stress". Put the number in `id` (as a number) and the part after "_" in `group`.', {
          setup: 'library(stringr)\nlabels <- c("S07_stress", "S12_control", "S30_stress")', start: 'id <- \ngroup <- ', sol: 'id <- as.numeric(str_extract(labels, "\\\\d+"))\ngroup <- str_remove(labels, ".*_")', tests: ['id', 'group'],
          hints: ['str_extract(labels, "\\\\d+") finds the digits. Still text!', 'str_remove(labels, ".*_") deletes everything up to the underscore.'], why: 'extract keeps the match, remove throws it away. Choose the easier one to describe.',
          walk: ['`"\\\\d+"` is the regex \\d+ written inside an R string.', '`str_extract` returns "07", "12", "30" as text.', '`as.numeric` makes them 7, 12, 30.', '`str_remove(labels, ".*_")` deletes from the start up to and including _.'],
          ask: [['What does str_extract give when nothing matches?', ['""', 'NA', 'Error'], 1, 'NA keeps the result the same length as the input, so it fits in a column.'], ['When do you need str_extract_all?', ['For longer vectors', 'When one string can hold several matches', 'For numbers'], 1, 'It returns a list, because each string can have a different number of matches.']],
        }),
        code('stringr-c3', 'r', 'Count each base in `dna`. Return a named vector `n` with the counts of A, C, G and T, in that order.', {
          setup: 'library(stringr)\ndna <- "GATTACAGGT"', start: 'bases <- c(A = "A", C = "C", G = "G", T = "T")\nn <- ', sol: 'bases <- c(A = "A", C = "C", G = "G", T = "T")\nn <- sapply(bases, \\(b) str_count(dna, b))', tests: ['n', 'names(n)'],
          hints: ['str_count(dna, "A") counts one base.', 'It also takes a vector of patterns.'], why: 'str_count is vectorised over the pattern too, so str_count(dna, bases) gives the same numbers.',
          walk: ['`bases` holds the four patterns, with names.', '`sapply` runs str_count for each.', 'The names come along, so you can read n["A"].'],
          ask: [['Another way: table(str_split_1(dna, "")). What does it do?', ['Splits into letters and counts them', 'Counts words', 'Splits at spaces'], 0, 'Splitting on "" gives single letters. table counts them.'], ['What is missing from the table() version if dna has no T?', ['Nothing', 'T would not appear at all'], 1, 'table only shows what it sees. A factor with fixed levels would show T = 0.']],
        }),
        code('stringr-c4', 'r', 'With `glue` inside `mutate`, add a column `label` like "Ana (34)" to `people`. Then keep only people whose city contains "lux", in any case. Store in `out`.', {
          setup: 'library(dplyr)\nlibrary(stringr)\nlibrary(glue)\npeople <- tibble(name = c("Ana", "Ben", "Cleo"), age = c(34, 41, 25), city = c("Luxembourg", "Metz", "LUX"))', start: 'out <- people |>\n  ', sol: 'out <- people |>\n  mutate(label = glue("{name} ({age})")) |>\n  filter(str_detect(str_to_lower(city), "lux"))', tests: ['as.character(out$label)', 'out$name'], must: ['glue', 'str_detect'],
          hints: ['glue("{name} ({age})") fills in column values row by row.', 'Lower the case first, then detect. Or regex("lux", ignore_case = TRUE).'], why: 'str_detect answers TRUE or FALSE per row, which is what filter wants.', boss: true,
          walk: ['`glue("{name} ({age})")` works on the whole columns at once.', '`str_to_lower(city)` removes the case problem.', '`str_detect(..., "lux")` gives one TRUE or FALSE per row.', '`filter` keeps the TRUE rows.'],
          ask: [['Why does str_subset not work inside filter?', ['It is slower', 'It returns words, not TRUE/FALSE per row', 'It needs a list'], 1, 'filter needs one answer per row. str_detect gives that.'], ['What does str_detect(NA, "a") return?', ['FALSE', 'NA'], 1, 'Unknown text, unknown answer. filter drops NA rows.']],
        }),
      ],
      cards: [
        card('stringr-k1', 'stringr: TRUE/FALSE, the strings, the matched part', 'str_detect, str_subset, str_extract'),
        card('stringr-k2', 'R: write the regex \\d+ in a string', '"\\\\d+" or r"(\\d+)"'),
        card('stringr-k3', 'stringr: ignore case', 'regex("lux", ignore_case = TRUE)'),
        oral('stringr-k4', 'Compare how Python and R search text in many strings at once.', 'stringr is vectorised: str_detect(x, p) answers for every element. With re in Python you loop or use a comprehension, or use .str.contains on a pandas column.'),
        card('stringr-k9', 'R: print(x) or cat(x) for text?', 'print shows quotes and escapes such as \\n. cat shows the text itself, with real line breaks.'),
      ],
    },
  ],
}
