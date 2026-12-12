import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

export const ch2: Chapter = {
  id: 'r', title: 'R from zero', tone: 'b', exam: true,
  lessons: [
    {
      id: 'vectors', title: 'Everything is a vector', blurb: 'c(), positions from 1, no loops', lang: 'r',
      steps: [
        idea('R works on whole rows of numbers', 'c() glues values into a vector. Maths hits every element at once.', {
          lang: 'r', scene: S.recycling, code: 'x <- c(10, 20, 30)\nx[1]         # 10, not 20\nx + 1        # 11 21 31\nlength(x)    # 3\nx + c(1, 2)  # recycled, with a warning: 3 is no multiple of 2',
          why: 'Data is columns. R was built so you can talk about a whole column.', alt: 'In Python you need a comprehension or NumPy: np.array(x) + 1.',
          hood: 'Even 5 is a vector, of length 1. It is repeated to match the longer one. That is called recycling.',
        }),
        predict('vectors-p1', 'r', 'What does this print?', 'x <- c("a", "b", "c")\nx[-1]', ['"c"', '"b" "c"', 'Error'], 1, 'In R, minus means "leave out". x[-1] is everything except the first. In Python it would be the last item. For the last item in R: tail(x, 1).'),
        code('vectors-c1', 'r', 'Convert the temperatures from Celsius to Fahrenheit: times 9/5, plus 32. Store in `f`.', {
          setup: 'celsius <- c(0, 12, 21, 30)', start: 'f <- ', sol: 'f <- celsius * 9 / 5 + 32', tests: ['f'], ban: ['for'],
          hints: ['No loop. Write it as if celsius were one number.'], why: 'The formula runs on every element by itself. This is called vectorised code.',
          walk: ['`celsius * 9 / 5` multiplies all four values in one go.', '`+ 32` adds 32 to each. The single 32 is recycled.', '`<-` stores the result. It is R\'s =.'],
          ask: [['What is c(1, 2, 3) * c(10, 100, 1000)?', ['10 200 3000', '1110', 'Error'], 0, 'Same length, so elements pair up by position.'], ['In plain Python, what does [1, 2] * 2 give?', ['[2, 4]', '[1, 2, 1, 2]', 'Error'], 1, 'Python lists repeat. Only NumPy arrays and R vectors do maths per element.']],
        }),
        idea('Filter with a question', 'Put a TRUE/FALSE question inside the square brackets.', {
          lang: 'r', scene: S.logical, code: 'x <- c(10, 20, 30)\nx > 15             # the question itself\nx[x > 15]          # values\nwhich(x > 15)      # positions\nsum(x > 15)        # how many\nmean(x > 15)       # what share',
          why: 'TRUE counts as 1 and FALSE as 0. So sum() counts and mean() gives a share.', hood: 'Combine questions with & (and), | (or), ! (not). %in% asks "is it one of these?".',
        }),
        code('vectors-c2', 'r', 'From `age`, store in `share` the share of people who are 18 or older.', {
          setup: 'age <- c(12, 34, 18, 9, 51)', start: 'share <- ', sol: 'share <- mean(age >= 18)', tests: ['share'],
          hints: ['First ask the question: age >= 18.', 'The mean of TRUE/FALSE is the share of TRUE.'], why: 'mean of a TRUE/FALSE vector is a share. You will use this all the time.',
          walk: ['`age >= 18` gives FALSE TRUE TRUE FALSE TRUE.', 'R treats those as 0 1 1 0 1.', '`mean()` adds them up (3) and divides by how many (5): 0.6.'],
          ask: [['How do you get the number of adults instead of the share?', ['sum(age >= 18)', 'length(age >= 18)', 'count(age)'], 0, 'sum adds the ones. length would give 5, because it counts every answer, TRUE or FALSE.'], ['And the ages themselves?', ['age >= 18', 'age[age >= 18]', 'which(age >= 18)'], 1, 'The question alone gives TRUE/FALSE. Inside [ ] it picks values. which() gives positions.']],
        }),
        code('vectors-c3', 'r', 'Build `x`: the even numbers from 2 to 20, then reversed. Use `seq()` and `rev()`.', {
          start: 'x <- ', sol: 'x <- rev(seq(2, 20, by = 2))', tests: ['x'], must: ['seq', 'rev'],
          hints: ['seq(from, to, by = step)', 'Wrap it in rev().'], why: 'seq includes both ends. Python\'s range leaves out the last one.',
          walk: ['`seq(2, 20, by = 2)` counts 2, 4, ... up to and including 20.', '`rev()` flips the order.', 'Read nested calls from the inside out.'],
          ask: [['How many numbers does 1:5 hold?', ['4', '5', '6'], 1, 'Both ends are included. range(1, 5) in Python has only 4.'], ['x is empty. What does 1:length(x) give?', ['Nothing', '1 0', 'Error'], 1, '1:0 counts backwards, which breaks loops. seq_along(x) is the safe version.']],
        }),
        code('vectors-c4', 'r', '`names` and `points` belong together. Store in `best` the names of everyone who scored above the average, sorted A to Z.', {
          setup: 'names <- c("Mia", "Leo", "Ana", "Tom")\npoints <- c(14, 9, 17, 8)', start: 'best <- ', sol: 'best <- sort(names[points > mean(points)])', tests: ['best'],
          hints: ['Ask the question about points, use the answer on names.', 'names[points > mean(points)], then sort().'], why: 'A question about one vector can pick from another one. They only need the same length.', boss: true,
          walk: ['`mean(points)` is 12.', '`points > 12` gives TRUE FALSE TRUE FALSE.', '`names[...]` keeps the names at the TRUE positions: Mia, Ana.', '`sort()` puts them in order.'],
          ask: [['What would order(points) give you?', ['The points, sorted', 'The positions that would sort points', 'The ranks as letters'], 1, 'order gives positions. names[order(points)] sorts names by points. sort(points) gives the values.'], ['Why can names[points > 12] mix two vectors?', ['R matches them by name', 'TRUE/FALSE only carries positions', 'It cannot'], 1, 'The TRUE/FALSE vector no longer knows where it came from. Only position counts, so the order must match.']],
        }),
      ],
      cards: [
        card('vectors-k1', 'R: the first and the last element of x', 'x[1] and tail(x, 1), or x[length(x)]'),
        card('vectors-k2', 'R: how many values of x are above 10?', 'sum(x > 10)'),
        card('vectors-k3', 'R: what does x[-1] do?', 'Drops the first element.'),
        oral('vectors-k4', 'What does "vectorised" mean, and why do you rarely need a for loop in R?', 'Functions and operators work on every element at once. The loop still happens, but inside fast C code. Shorter to write, quicker to run.'),
      ],
    },
    {
      id: 'missing', title: 'Types and missing values', blurb: 'NA, is.na, coercion', lang: 'r',
      steps: [
        idea('NA means "I do not know"', 'So any sum with an NA in it is also unknown.', {
          lang: 'r', code: 'x <- c(4, NA, 8)\nmean(x)                # NA\nmean(x, na.rm = TRUE)  # 6\nsum(is.na(x))          # 1',
          why: 'R is honest: it will not quietly skip missing data. You have to say so.', alt: 'pandas skips missing values by default. So the same data can give NA in R and a number in pandas.',
          hood: 'NA == NA is NA: are two unknowns equal? Nobody knows. That is why x == NA never works. Use is.na(x).',
        }),
        predict('missing-p1', 'r', 'What does this print?', 'x <- c(1, NA, 3)\nx == NA', ['FALSE TRUE FALSE', 'NA NA NA', 'Error'], 1, 'Comparing with an unknown gives an unknown. Always use is.na(x).'),
        code('missing-c1', 'r', 'In `ages`, replace the missing values with the average of the known ones. Store in `filled`.', {
          setup: 'ages <- c(20, NA, 30, 40, NA)', start: 'filled <- ages\n', sol: 'filled <- ages\nfilled[is.na(filled)] <- mean(ages, na.rm = TRUE)', tests: ['filled'],
          hints: ['You can assign into a selection: x[question] <- value', 'mean(ages, na.rm = TRUE) is the average of the known ones.'], why: 'x[is.na(x)] <- value reads as "where x is missing, put value".',
          walk: ['`filled <- ages` makes a copy, so ages stays as it was.', '`is.na(filled)` is TRUE at positions 2 and 5.', 'Assigning into `filled[...]` changes only those positions, to 30.'],
          ask: [['Does changing filled also change ages?', ['Yes', 'No'], 1, 'R copies when you modify. With Python lists, filled = ages would have shared one list.'], ['What is the risk of filling gaps with the mean?', ['None', 'The spread looks smaller than it is', 'R becomes slower'], 1, 'You add values right in the middle, so the standard deviation shrinks.']],
        }),
        idea('One vector, one type', 'Mix types and R converts everything to the loosest one.', {
          lang: 'r', code: 'c(1, TRUE)        # 1 1\nc(1, "a")         # "1" "a"\nas.numeric("3.5") # 3.5\nas.numeric("hi")  # NA, with a warning',
          why: 'One text value in a number column turns the whole column into text. A classic import problem.', hood: 'The order is: logical < integer < double < character.',
        }),
        predict('missing-p2', 'r', 'What is the result?', 'sum(c("1", "2"))', ['3', '"12"', 'Error'], 2, 'These are text. Convert first: sum(as.numeric(c("1", "2"))).'),
        code('missing-c2', 'r', '`raw` came from a messy form. Turn it into numbers and store in `bad` how many could not be converted.', {
          setup: 'raw <- c("12", "7.5", "n/a", "30", "??")', start: 'bad <- ', sol: 'bad <- sum(is.na(as.numeric(raw)))', tests: ['bad'],
          hints: ['as.numeric turns what it cannot read into NA.', 'Count the NAs with sum(is.na(...)).'], why: 'Convert, then count NA. This is how you check every import.',
          walk: ['`as.numeric(raw)` gives 12, 7.5, NA, 30, NA and a warning.', '`is.na()` asks which ones are missing.', '`sum()` counts the TRUEs: 2.'],
          ask: [['How would you see the original bad values?', ['raw[is.na(as.numeric(raw))]', 'is.na(raw)', 'raw[NA]'], 0, 'Use the question about the converted version to pick from the raw one.'], ['What is the pandas counterpart?', ['pd.to_numeric(raw, errors="coerce")', 'raw.astype(float)', 'float(raw)'], 0, 'errors="coerce" turns failures into NaN. astype(float) would stop with an error.']],
        }),
        code('missing-c3', 'r', 'Write `report(x)`. It returns a named list with `mean` (ignoring NA), `n` (known values) and `missing`.', {
          start: 'report <- function(x) {\n  \n}', sol: 'report <- function(x) {\n  list(\n    mean = mean(x, na.rm = TRUE),\n    n = sum(!is.na(x)),\n    missing = sum(is.na(x))\n  )\n}',
          tests: ['report(c(2, NA, 4))$mean', 'report(c(2, NA, 4))$n', 'report(c(2, NA, 4))$missing', 'names(report(1))'],
          hints: ['Return list(mean = ..., n = ..., missing = ...).', '!is.na(x) flips TRUE and FALSE.'], why: 'A named list is how R returns several things. Python would use a dict.', boss: true,
          walk: ['`list(a = ..., b = ...)` bundles values under names.', '`!is.na(x)` is TRUE for known values, so its sum is n.', 'The last value in a function is returned. No return() needed.'],
          ask: [['How do you read the mean from r <- report(x)?', ['r.mean', 'r$mean', 'r(mean)'], 1, '$ picks by name. A dot has no special meaning in R names.'], ['What do you get from r["mean"] with single brackets?', ['The number', 'A list with one element', 'Error'], 1, '[ ] keeps the list box. [[ ]] and $ open the box.']],
        }),
      ],
      cards: [
        card('missing-k1', 'R: average of x, ignoring missing values', 'mean(x, na.rm = TRUE)'),
        card('missing-k2', 'R: why does x == NA never work?', 'Comparing with an unknown is itself unknown (NA). Use is.na(x).'),
        card('missing-k3', 'R: what is c(1, "a")?', 'Text: "1" "a". One vector has one type.'),
        oral('missing-k4', 'R and pandas give a different mean for the same column. What do you check first?', 'Missing values. pandas skips them by default, R returns NA unless you set na.rm = TRUE. Then check whether the column was read as text.'),
      ],
    },
    {
      id: 'frames', title: 'Lists, frames, factors', blurb: '[ ], [[ ]], $ and categories', lang: 'r',
      steps: [
        idea('A list is a train of wagons', 'Each wagon can hold something different. [ ] gives you a shorter train. [[ ]] gives you what is inside.', {
          lang: 'r', code: 'kit <- list(n = 3, tags = c("a", "b"))\nkit["n"]     # a list with one wagon\nkit[["n"]]   # 3\nkit$tags[2]  # "b"',
          why: 'Models, plots and data frames are all lists inside. So this shows up everywhere.', alt: 'Python: a dict for named things, a list for ordered things. R\'s list does both.',
        }),
        predict('frames-p1', 'r', 'What is the result?', 'x <- list(a = 1:3)\nlength(x["a"])', ['3', '1', 'Error'], 1, 'x["a"] is still a list, with one wagon. length(x[["a"]]) is 3.'),
        idea('A data frame is a list of columns', 'All columns have the same length. Each has its own type.', {
          lang: 'r', code: 'pets <- data.frame(name = c("Rex", "Mio"), kg = c(30, 4))\npets$kg            # a column\npets[1, ]          # first row\npets[pets$kg > 10, "name"]  # rows, columns',
          why: 'It matches a table in your head: rows are things, columns are facts.', alt: 'tibble() prints nicer and surprises you less. The tidyverse returns tibbles.',
          hood: 'df[rows, columns]. Leave one side empty to say "all".',
        }),
        code('frames-c1', 'r', 'With base R only: store in `heavy` the rows of `pets` above 10 kg, with just the columns name and kg.', {
          setup: 'pets <- data.frame(name = c("Rex", "Mio", "Bo", "Kit"), kind = c("dog", "cat", "dog", "cat"), kg = c(30, 4, 12, 5))', start: 'heavy <- ', sol: 'heavy <- pets[pets$kg > 10, c("name", "kg")]', tests: ['heavy'], ban: ['filter', 'select'],
          hints: ['pets[rows, columns]', 'Rows: pets$kg > 10. Columns: c("name", "kg").'], why: 'Rows before the comma, columns after. dplyr wraps exactly this.',
          walk: ['`pets$kg > 10` asks each row: TRUE FALSE TRUE FALSE.', 'It goes before the comma, so it picks rows.', '`c("name", "kg")` after the comma picks columns by name.'],
          ask: [['What happens if you forget the comma: pets[pets$kg > 10]?', ['Same result', 'R tries to pick columns, and fails or surprises you', 'It picks the first row'], 1, 'A data frame is a list of columns. Without a comma you select from that list.'], ['What is pets[2, ]?', ['The second column', 'The second row, all columns', 'Error'], 1, 'Nothing after the comma means all columns.']],
        }),
        idea('Factors: text with a fixed set of choices', 'Levels have an order that you decide.', {
          lang: 'r', code: 'size <- factor(c("M", "S", "L"), levels = c("S", "M", "L"))\nlevels(size)       # "S" "M" "L"\nas.integer(size)   # 2 1 3\ntable(size)',
          why: 'Plots and tables follow the level order. Plain text is always sorted A to Z.', alt: 'pandas: pd.Categorical(x, categories=[...], ordered=True).',
          hood: 'R stores small integers plus a list of labels. A value that is not a level becomes NA.',
        }),
        code('frames-c2', 'r', 'Turn `days` into a factor `d` ordered Mon, Tue, Wed. Then store the counts per day in `n` with `table()`.', {
          setup: 'days <- c("Wed", "Mon", "Mon", "Tue", "Wed", "Wed")', start: 'd <- \nn <- ', sol: 'd <- factor(days, levels = c("Mon", "Tue", "Wed"))\nn <- table(d)', tests: ['levels(d)', 'as.integer(d)', 'as.vector(n)', 'names(n)'],
          hints: ['factor(x, levels = c(...)) sets the order.', 'table(d) counts per level.'], why: 'Set levels once, and every table and plot after that is in the right order.',
          walk: ['`levels = c("Mon", "Tue", "Wed")` fixes both the allowed values and their order.', '`table(d)` counts each level in that order: 2, 1, 3.'],
          ask: [['What happens to "Thu" if it is not in levels?', ['It is added at the end', 'It becomes NA', 'Error'], 1, 'Silently. So check sum(is.na(d)) after making a factor.'], ['f is factor(c("10", "20")). What does as.integer(f) give?', ['10 20', '1 2', 'Error'], 1, 'You get the hidden codes. Use as.integer(as.character(f)) for the real numbers.']],
        }),
        code('frames-c3', 'r', 'Split `pets` by kind and get the mean weight per kind as a named vector `avg`. Use `split()` and `sapply()`.', {
          setup: 'pets <- data.frame(name = c("Rex", "Mio", "Bo", "Kit"), kind = c("dog", "cat", "dog", "cat"), kg = c(30, 4, 12, 5))', start: 'avg <- ', sol: 'avg <- sapply(split(pets$kg, pets$kind), mean)', tests: ['avg', 'names(avg)'], must: ['split', 'sapply'],
          hints: ['split(values, groups) gives a list with one vector per group.', 'sapply(list, mean) runs mean on each.'], why: 'Split, apply, combine. summarise(.by = ) does the same with nicer words.', boss: true,
          walk: ['`split(pets$kg, pets$kind)` makes a list: cat = 4 5, dog = 30 12.', '`sapply(..., mean)` runs mean on each piece.', 'The result is a vector with names: cat 4.5, dog 21.'],
          ask: [['lapply or sapply: which one always returns a list?', ['lapply', 'sapply'], 0, 'l is for list. s is for simplify: it tries to return a vector.'], ['Which pandas line does the same?', ['pets.groupby("kind")["kg"].mean()', 'pets["kg"].mean("kind")', 'pets.split("kind").mean()'], 0, 'groupby splits, ["kg"] picks, mean applies, and pandas combines.']],
        }),
      ],
      cards: [
        card('frames-k1', 'R: difference between x["a"] and x[["a"]]', 'x["a"] is a smaller list. x[["a"]] is the thing inside. x$a equals x[["a"]].'),
        card('frames-k2', 'R: rows of df where kg > 10, base R', 'df[df$kg > 10, ]  (mind the comma)'),
        card('frames-k3', 'R: make a factor with your own order', 'factor(x, levels = c("low", "mid", "high"))'),
        oral('frames-k4', 'When do you use a factor instead of plain text?', 'When there is a fixed set of categories and their order matters, for example in plots, tables and models.'),
      ],
    },
    {
      id: 'rflow', title: 'Loops and functions in R', blurb: 'if, for, while, function', lang: 'r',
      steps: [
        idea('Same ideas, different brackets', 'You know these from Python. Only the clothes change.', {
          lang: 'r', code: 'grade <- function(x, pass = 10) {\n  if (is.na(x)) {\n    "unknown"\n  } else if (x >= pass) {\n    "pass"\n  } else {\n    "fail"\n  }\n}\ngrade(12)\ngrade(NA)\ngrade(c(12, 8))   # error: if () wants one TRUE or FALSE\nifelse(c(12, 8) >= 10, "pass", "fail")   # whole vector',
          why: 'Curly brackets mark blocks. Indentation is only for humans.', alt: 'ifelse(x >= 10, "pass", "fail") for a whole vector. if () looks at one value only.',
          hood: 'A function returns its last value. next skips a round (Python: continue), break leaves the loop.',
        }),
        predict('rflow-p1', 'r', 'What happens?', 'x <- c(5, 15)\nif (x > 10) "big" else "small"', ['"small" "big"', '"small"', 'Error'], 2, 'if needs exactly one TRUE or FALSE. For a vector use ifelse() or dplyr\'s case_when().'),
        code('rflow-c1', 'r', 'Write `fizz(n)`: "Fizz" for multiples of 3, "Buzz" for 5, "FizzBuzz" for both, otherwise the number as text.', {
          start: 'fizz <- function(n) {\n  \n}', sol: 'fizz <- function(n) {\n  if (n %% 15 == 0) {\n    "FizzBuzz"\n  } else if (n %% 3 == 0) {\n    "Fizz"\n  } else if (n %% 5 == 0) {\n    "Buzz"\n  } else {\n    as.character(n)\n  }\n}', tests: ['sapply(1:15, fizz)'],
          hints: ['%% is the remainder, like % in Python.', 'Check "both" first. Otherwise 15 stops at "Fizz".'], why: 'The narrowest condition goes first. Order is part of the logic.',
          walk: ['`n %% 15 == 0` catches multiples of both 3 and 5.', 'Only if that fails do we ask about 3, then 5.', '`as.character(n)` keeps the result type the same everywhere.', '`sapply(1:15, fizz)` runs it on many values.'],
          ask: [['What would fizz(15) give if the 3 check came first?', ['"Fizz"', '"FizzBuzz"', '"Buzz"'], 0, 'The first TRUE wins and the rest is skipped. case_when() works the same way.'], ['What is 7 %/% 2 in R?', ['3.5', '3', '1'], 1, '%/% is whole division, like // in Python.']],
        }),
        idea('switch: pick one by name', 'One text value decides which line runs. Shorter than a ladder of else if.', {
          lang: 'r', code: 'area <- function(shape, x) {\n  switch(shape,\n    square = x^2,\n    circle = pi * x^2,\n    stop("unknown shape: ", shape))   # no name: the default\n}\narea("square", 3)\narea("circle", 1)\narea("star", 1)               # error, from stop()\nswitch(2, "a", "b", "c")      # by position\nis.null(switch(9, "a", "b"))  # by position there is no default', why: 'Every case sits on its own line, so a missing one is easy to spot.', alt: 'Python: match and case, with case _ as the default. For a whole column: case_when() or a join.', hood: 'switch() looks at one value, like if. An empty case falls through to the next one: food = , book = 0.03.',
        }),
        code('rflow-c4', 'r', 'Write `rate(kind)` with `switch()`: food and book give 0.03, wine gives 0.14, everything else gives 0.17.', {
          start: 'rate <- function(kind) {\n  \n}', sol: 'rate <- function(kind) {\n  switch(kind,\n    food = ,\n    book = 0.03,\n    wine = 0.14,\n    0.17)\n}',
          tests: ['rate("food")', 'rate("book")', 'rate("wine")', 'rate("car")'], must: ['switch'],
          walk: ['`switch(kind, ...)` compares the text in `kind` with the names.', '`food = ,` is empty, so R falls through to the next case. Food and book share one line.', 'The last value has no name. It is used when nothing else fits.'],
          ask: [['What does switch give for an unknown name when there is no default?', ['An error', 'NULL, and nothing is printed'], 1, 'It stays silent. So add a default, or stop() with a clear message.'], ['Can you pass a whole column to switch?', ['Yes', 'No, only one value'], 1, 'For a column use case_when(), recode_values() or a join with a small table.']],
          hints: ['switch(kind, name = value, ..., default)', 'Leave a case empty to share the value of the next one: food = , book = 0.03'],
          why: 'Names on the left, results on the right. A value without a name at the end catches the rest.',
        }),
        code('rflow-c2', 'r', 'Add up `masses` in order. Skip NA. Stop once the total is above 100. Store the total in `total` and how many were added in `n`.', {
          setup: 'masses <- c(40, NA, 35, 30, 50)', start: 'total <- 0\nn <- 0\n', sol: 'total <- 0\nn <- 0\nfor (m in masses) {\n  if (is.na(m)) next\n  total <- total + m\n  n <- n + 1\n  if (total > 100) break\n}', tests: ['total', 'n'], must: ['for'],
          hints: ['for (m in masses) { ... }', 'if (is.na(m)) next, and later if (total > 100) break'], why: 'next and break keep the body flat. No deep nesting.',
          walk: ['`next` jumps to the following value when m is missing.', 'Add m and count it. R has no +=, so write the name twice.', 'After adding, check the limit. 40 + 35 + 30 = 105, so we stop.'],
          ask: [['Could cumsum(masses) replace this loop right away?', ['Yes, as it is', 'No, NA would spoil everything after it'], 1, 'cumsum keeps NA from the first missing value on. Drop NAs first.'], ['When is a loop the right choice in R?', ['Always', 'When each step depends on the one before', 'Never'], 1, 'If the steps are independent, vectorised code or map() is clearer.']],
        }),
        idea('Make the box first, then fill it', 'Growing a vector inside a loop copies it every single time.', {
          lang: 'r', code: 'x <- c(1, 2, 3)\nout <- numeric(length(x))      # empty box\nfor (i in seq_along(x)) {\n  out[i] <- x[i]^2\n}\nx^2                            # or simply this\nsapply(x, \\(v) v^2)\n1:length(NULL)                 # trap: 1 0\nseq_along(NULL)                # safe: nothing to loop over',
          why: 'For 100,000 steps that is many seconds instead of milliseconds.', alt: 'Python: append is fast. But x = x + [i] copies the whole list each time, just like c(x, i) in R.', hood: '\\(v) is short for function(v).',
        }),
        code('rflow-c3', 'r', 'Write `steps_to_one(n)`: halve n if even, else 3n + 1. Count steps until 1. Stop with an error if n is below 1.', {
          setup: 'fails <- function(e) inherits(try(e, silent = TRUE), "try-error")', start: 'steps_to_one <- function(n) {\n  \n}',
          sol: 'steps_to_one <- function(n) {\n  if (n < 1) stop("n must be at least 1")\n  steps <- 0\n  while (n != 1) {\n    n <- if (n %% 2 == 0) n / 2 else 3 * n + 1\n    steps <- steps + 1\n  }\n  steps\n}', tests: ['steps_to_one(6)', 'steps_to_one(1)', 'fails(steps_to_one(0))'], must: ['while', 'stop'],
          hints: ['if (n < 1) stop("...") goes first.', 'while (n != 1), and count inside.'], why: 'while fits because you only know the stopping rule, not the number of rounds.', boss: true,
          walk: ['The guard: `stop()` ends the function with a message.', '`while (n != 1)` repeats until we arrive.', '`if` gives back a value in R, so you can store it directly.', 'The last line, `steps`, is what you get back.'],
          ask: [['What would steps_to_one(0) do without the guard?', ['Return 0', 'Run forever', 'Return NA'], 1, '0 is even, 0 / 2 is 0, again and again. Guards are there for this.'], ['Does changing n inside the function change the n outside?', ['Yes', 'No'], 1, 'The function works on its own copy.']],
        }),
      ],
      cards: [
        card('rflow-k1', 'R words for Python\'s %, //, continue, elif', '%%, %/%, next, else if'),
        card('rflow-k2', 'R: if vs ifelse', 'if () takes one TRUE/FALSE. ifelse() works on a whole vector.'),
        card('rflow-k3', 'R: safe way to loop over positions', 'for (i in seq_along(x)). 1:length(x) breaks when x is empty.'),
        oral('rflow-k4', 'Why should you not grow a vector inside a loop in R?', 'Each c(out, new) copies everything so far, so time grows with the square of n. Create the full vector first, or use a vectorised function.'),
        card('rflow-k9', 'R and Python: choose between many fixed values', 'R: switch(x, a = 1, b = 2, default). Python: match x: with case "a": and case _: as the default.'),
      ],
    },
    {
      id: 'pipes', title: 'Pipes and map', blurb: '|>, anonymous functions, purrr', lang: 'r',
      steps: [
        idea('The pipe: say it in order', 'x |> f(y) means f(x, y). The left side becomes the first argument.', {
          lang: 'r', scene: S.pipe, code: 'nums <- c(4, 9, 16)\nround(sum(sqrt(nums)), 1)   # inside out\n\nnums |>                     # step by step\n  sqrt() |>\n  sum() |>\n  round(1)',
          why: 'You read what happens in the order it happens.', alt: '%>% is the older pipe from magrittr. pandas chains with dots: df.query(...).head().',
          hood: 'R rewrites the code before running it, so |> costs nothing. The brackets after the function name are required.',
        }),
        predict('pipes-p1', 'r', 'Careful. What does this give?', 'x <- c(2, 4)\nx / 2 |> mean()', ['1.5', '1 2', 'Error'], 1, 'The pipe binds tighter than /. So R reads x / mean(2), which is x / 2. Write (x / 2) |> mean() to get 1.5.'),
        code('pipes-c1', 'r', 'Rewrite with `|>`, one step per line: `round(mean(log(x + 1), na.rm = TRUE), 2)`. Store in `out`.', {
          setup: 'x <- c(3, NA, 10, 25)', start: 'out <- ', sol: 'out <- (x + 1) |>\n  log() |>\n  mean(na.rm = TRUE) |>\n  round(2)', tests: ['out'], must: ['|>'],
          hints: ['Start from the innermost part: x + 1.', 'Put x + 1 in brackets, because the pipe binds tighter than +.'], why: 'Innermost first. And brackets around maths before a pipe.',
          walk: ['`(x + 1)` is the start, so it needs brackets.', '`log()` receives it. The empty brackets are required.', '`mean(na.rm = TRUE)` gets the data first, then your extra setting.', '`round(2)` means round(result, 2).'],
          ask: [['What is 10 |> seq(20, by = 5)?', ['seq(10, 20, by = 5)', 'seq(20, 10, by = 5)', 'Error'], 0, 'The left side slides in as the first argument.'], ['The data must go into an argument called data = . How?', ['df |> lm(y ~ x, data = _)', 'df |> lm(y ~ x)', 'It is not possible'], 0, 'The underscore marks the spot. It only works with a named argument.']],
        }),
        idea('map: do this to each one', 'The ending tells you what comes back.', {
          lang: 'r', scene: S.mapList, code: 'library(purrr)\nscores <- list(ana = c(1, 2), ben = c(3, 4, 5))\nmap(scores, mean)           # list\nmap_dbl(scores, mean)       # numbers\nmap_int(scores, length)     # whole numbers\nmap_chr(scores, \\(s) class(s))\nmap_int(scores, mean)       # error: 1.5 is not a whole number',
          why: 'map_dbl fails loudly if one result is not a single number. You catch problems early.', alt: 'sapply() guesses the output type, which can surprise you. In Python: [mean(s) for s in scores].',
          hood: 'A name in quotes pulls that element out: map_dbl(tests, "p.value").',
        }),
        code('pipes-c2', 'r', 'For each vector in `scores`, get the gap between highest and lowest as a number vector `gap`.', {
          setup: 'library(purrr)\nscores <- list(ana = c(3, 9), ben = c(5, 6, 12), cleo = 7)', start: 'gap <- ', sol: 'gap <- map_dbl(scores, \\(s) max(s) - min(s))', tests: ['gap', 'names(gap)'], must: ['map_dbl'],
          hints: ['map_dbl(list, function)', 'Write the function in place: \\(s) max(s) - min(s)'], why: 'A small throwaway function keeps the logic where it is used.',
          walk: ['`map_dbl` visits ana, ben, cleo one by one.', 'Each time, `s` is that person\'s vector.', '`max(s) - min(s)` is one number, so map_dbl is happy.', 'Names travel along for free.'],
          ask: [['What does map_dbl(scores, range) do?', ['Returns 6 numbers', 'Error, since range gives 2 values', 'Returns a list'], 1, 'map_dbl wants exactly one number per element. Use map() for longer results.'], ['Which Python line is closest?', ['[max(s) - min(s) for s in scores.values()]', 'max(scores) - min(scores)', 'scores.map(max - min)'], 0, 'A comprehension is Python\'s map.']],
        }),
        code('pipes-c3', 'r', 'Each element of `runs` is a list with `name` and `time`. Get the names of all runs under 10, as a text vector `fast`. Use `keep()` and `map_chr()`.', {
          setup: 'library(purrr)\nruns <- list(list(name = "A", time = 9.8), list(name = "B", time = 11.2), list(name = "C", time = 9.1))', start: 'fast <- runs |>\n  ', sol: 'fast <- runs |>\n  keep(\\(r) r$time < 10) |>\n  map_chr("name")', tests: ['fast'], must: ['keep', 'map_chr'],
          hints: ['keep(list, question) keeps the elements where the answer is TRUE.', 'map_chr("name") pulls out one named field.'], why: 'keep filters a list, map transforms it. Same two moves as a comprehension.', boss: true,
          walk: ['`keep(\\(r) r$time < 10)` asks each run and keeps A and C.', '`map_chr("name")` pulls name out of each and gives text.', 'Data flows top to bottom. No index, no loop.'],
          ask: [['What is the opposite of keep()?', ['drop()', 'discard()', 'filter_out()'], 1, 'discard removes where TRUE. filter_out is the dplyr version for rows of a table.'], ['What does reduce(list(1, 2, 3), `+`) give?', ['6', 'c(1, 3, 6)', 'Error'], 0, 'reduce folds everything into one value, two at a time. accumulate() would show 1, 3, 6.']],
        }),
      ],
      cards: [
        card('pipes-k1', 'R: rewrite f(g(x), 2) with pipes', 'x |> g() |> f(2)'),
        card('pipes-k2', 'R: apply a function to each list element and get numbers', 'map_dbl(xs, f)'),
        card('pipes-k3', 'R: what is wrong with x / 2 |> mean()?', 'The pipe binds tighter than /. R computes x / mean(2). Use (x / 2) |> mean().'),
        oral('pipes-k4', 'map() vs map_dbl() vs sapply(): which do you pick and why?', 'map returns a list, always. map_dbl returns numbers or fails with an error. sapply guesses, so its output type can change with the data. I use map_dbl when I expect one number each.'),
      ],
    },
  ],
}
