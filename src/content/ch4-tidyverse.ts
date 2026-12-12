import { card, code, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

const cafe = `library(dplyr)
orders <- tibble(
  shop = c("Aldo", "Aldo", "Bix", "Bix", "Bix", "Cora"),
  item = c("tea", "bun", "tea", "tea", "jam", "bun"),
  qty = c(2, 1, 5, NA, 1, 4),
  price = c(3, 2.5, 3, 3, 6, 2.5)
)`
const study = `library(dplyr)
study <- tibble(
  id = 1:6,
  group = c("calm", "calm", "calm", "rush", "rush", "rush"),
  mood_pre = c(60, 72, 55, 80, 66, 70),
  mood_post = c(75, 70, NA, 52, 60, 50)
)`
const birds = `library(dplyr)
library(ggplot2)
birds <- tibble(
  kind = rep(c("Ada", "Bo", "Cy"), each = 4),
  isle = rep(c("North", "South"), 6),
  bill = c(36, 38, 39, 41, 45, 46, 48, 50, 44, 47, 49, 51),
  mass = c(3400, 3600, 3700, 3900, 3500, 3700, 3800, 4000, 4700, 5000, 5300, 5600)
)`

export const ch4: Chapter = {
  id: 'tidyverse', title: 'Wrangle and plot in R', tone: 'b', exam: true,
  lessons: [
    {
      id: 'tidy', title: 'Import and tidy', blurb: 'readr, column types, splitting columns', lang: 'r',
      steps: [
        idea('Tidy: one row per thing, one column per fact', 'Most cleaning is getting to that shape.', {
          lang: 'r', scene: S.separate, code: 'df <- tibble(code = c("LU_31", "FR_25"), tags = c("a;b", "c"))\ndf |> separate_wider_delim(code, delim = "_", names = c("land", "age"))\ndf |> separate_longer_delim(tags, delim = ";")  # one row per tag', data: 'library(tidyr)',
          why: 'Every tidyverse function expects this shape. Tidy once, then everything fits.', alt: 'wider makes new columns, longer makes new rows.',
          hood: 'New columns are still text. Convert with as.integer() or similar.',
        }),
        code('tidy-c1', 'r', 'Split `code` into `land` and `year`, and make `year` a whole number. Store in `out`.', {
          setup: 'library(dplyr)\nlibrary(tidyr)\nraw <- tibble(id = 1:3, code = c("LU-2024", "FR-2025", "BE-2024"))', start: 'out <- raw |>\n  ', sol: 'out <- raw |>\n  separate_wider_delim(code, delim = "-", names = c("land", "year")) |>\n  mutate(year = as.integer(year))', tests: ['out', 'class(out$year)'],
          hints: ['separate_wider_delim(column, delim = , names = c(...))', 'Then mutate(year = as.integer(year)).'], why: 'Split first, then fix the type. Pieces of text are always text.',
          walk: ['`separate_wider_delim` cuts at "-" and creates two columns.', 'The old `code` column is gone, because its facts now live in two places.', '`as.integer(year)` turns "2024" into 2024.'],
          ask: [['One row is "LU" without a dash. What happens?', ['You get NA', 'Error that tells you about it', 'The row is dropped'], 1, 'It stops on purpose. Add too_few = "align_start" to fill with NA instead.'], ['One cell holds "jazz;rock". You want one row per genre. Which one?', ['separate_wider_delim', 'separate_longer_delim'], 1, 'More rows means longer.']],
        }),
        idea('Tell readr the column types', 'It guesses from the data. Check the guess, then fix it in code.', {
          lang: 'r', code: 'df <- read_csv("fat.csv",\n  col_types = cols(\n    id = col_integer(),\n    start = col_date("%m/%d/%Y"),\n    weight = col_skip()),\n  na = c("", "NA", "-"))\n\nbad <- read_csv("fat.csv", col_types = "icd")   # i, c, d: one letter per column\nproblems(bad)   # what could not be read', data: 'library(readr)\nwriteLines(c("id,start,weight", "1,09/15/2026,70", "2,09/25/2026,-"), "fat.csv")',
          why: 'A wrong guess today becomes a strange bug next week.', alt: 'Shorthand: col_types = "iD-" for integer, date, skip. read_delim() guesses the separator. read_excel(path, sheet = 2) for Excel.',
          hood: '%d/%m/%Y is day first, %m/%d/%Y is month first. Both fit 03/04/2026, so R cannot warn you.',
        }),
        code('tidy-c2', 'r', 'Read `txt` so that `id` is an integer, `day` is a date (day/month/year) and "-" counts as missing. Skip `note`. Store in `df`.', {
          setup: 'library(readr)\ntxt <- I("id,day,kg,note\\n1,03/11/2026,5.5,ok\\n2,14/11/2026,-,late\\n")', start: 'df <- read_csv(txt,\n  ', sol: 'df <- read_csv(txt,\n  col_types = cols(\n    id = col_integer(),\n    day = col_date("%d/%m/%Y"),\n    kg = col_double(),\n    note = col_skip()),\n  na = c("", "NA", "-"))', tests: ['names(df)', 'format(df$day)', 'df$kg', 'class(df$id)'],
          hints: ['col_types = cols(id = col_integer(), ...)', 'col_date("%d/%m/%Y"), col_skip(), na = c("", "NA", "-")'], why: 'Types in code are a promise: the next run reads the file the same way.',
          walk: ['`I(...)` tells readr this is text, not a file name.', '`cols()` sets one type per column by name.', '`col_date("%d/%m/%Y")` explains the order of day and month.', '`na =` lists everything that means "missing". Without it, kg would be text.'],
          ask: [['kg came in as chr instead of dbl. Most likely reason?', ['The file is too big', 'At least one value is not a number', 'CSV only has text'], 1, 'One "-" or "n/a" is enough. readr then keeps the whole column as text.'], ['read_csv vs read.csv?', ['No difference', 'read_csv gives a tibble, is faster and reports types', 'read.csv is newer'], 1, 'The dot version is base R.']],
        }),
        predict('tidy-p1', 'r', 'Which table is tidy for "sales per shop and year"?', '', ['Columns: shop, 2025, 2026', 'Columns: shop, year, sales', 'One column: "Aldo 2025: 5"'], 1, 'Year is a fact, so it needs its own column. In the first table the years hide in the column names.'),
        code('tidy-c3', 'r', 'Clean the column names of `messy`: lower case, spaces to "_". Then drop rows where every measurement is missing. Store in `out`.', {
          setup: 'library(dplyr)\nlibrary(stringr)\nmessy <- tibble(`Shop Name` = c("Aldo", "Bix", "Cora"), `Max Temp` = c(21, NA, NA), `Min Temp` = c(12, NA, 9))', start: 'out <- messy |>\n  ', sol: 'out <- messy |>\n  rename_with(\\(n) str_replace_all(str_to_lower(n), " ", "_")) |>\n  filter(!if_all(ends_with("temp"), is.na))', tests: ['out'], must: ['rename_with'],
          hints: ['rename_with(function) runs on all column names.', 'if_all(ends_with("temp"), is.na) is TRUE when all of them are missing.'], why: 'Good names first. Everything after that is easier to type.', boss: true,
          walk: ['`rename_with` hands the column names to your function as a text vector.', '`str_to_lower`, then replace spaces.', '`if_all(columns, is.na)` is TRUE only if every chosen column is NA in that row.', '`!` flips it, so filter drops exactly those rows.'],
          ask: [['What would if_any drop here?', ['Only Bix', 'Bix and Cora', 'Nothing'], 1, 'if_any is TRUE as soon as one value is missing. Cora has one gap.'], ['What does tidyr\'s drop_na() do without arguments?', ['Drops rows with any NA', 'Drops rows with only NA', 'Drops columns'], 0, 'Quick, but it can throw away a lot of good data.']],
        }),
      ],
      cards: [
        card('tidy-k1', 'Tidy data in one sentence', 'Each row is one observation, each column one variable, each cell one value.'),
        card('tidy-k2', 'tidyr: "a;b" in one cell to two rows', 'separate_longer_delim(col, delim = ";")'),
        card('tidy-k3', 'readr: treat "-" as missing', 'read_csv(path, na = c("", "NA", "-"))'),
        oral('tidy-k4', 'You get a new CSV. Walk me through your first five minutes.', 'Read it, look at the column types and problems(). glimpse() it. Count rows, check the key is unique, count missing values. Fix types in col_types, clean names, then start.'),
      ],
    },
    {
      id: 'verbs', title: 'The five verbs', blurb: 'filter, select, mutate, arrange, summarise', lang: 'r',
      steps: [
        idea('One verb, one job', 'Data goes in, data comes out. So verbs chain with |>.', {
          lang: 'r', code: 'orders    # the data\norders |>\n  filter(qty > 1) |>             # rows\n  select(shop, qty, price) |>    # columns\n  mutate(total = qty * price) |> # new column\n  arrange(desc(total))           # order\norders    # unchanged: verbs return a new table', data: 'library(dplyr)\norders <- tibble(\n  shop = c("Aldo", "Bea", "Aldo", "Bea"),\n  item = c("tea", "tea", "mate", "oats"),\n  qty = c(1, 3, 2, 5),\n  price = c(4, 4, 6, 2))',
          why: 'You can read it aloud: take orders, keep, pick, add, sort.', alt: 'pandas: query, [[...]], assign, sort_values.',
          hood: 'Column names work without quotes inside verbs. The original data never changes. Store the result if you want it.',
        }),
        predict('verbs-p1', 'r', 'qty is 2, NA and 5. How many rows are left?', 'df |> filter(qty > 1)', ['3', '2', 'Error'], 1, 'filter keeps rows only when the answer is TRUE. NA > 1 is NA, so that row goes too. Silently.', { data: 'library(dplyr)\ndf <- tibble(qty = c(2, NA, 5))' }),
        code('verbs-c1', 'r', 'Keep orders with qty above 1, add `total` = qty × price, sort by total with the highest first, and keep only shop, item and total. Store in `out`.', {
          setup: cafe, start: 'out <- orders |>\n  ', sol: 'out <- orders |>\n  filter(qty > 1) |>\n  mutate(total = qty * price) |>\n  arrange(desc(total)) |>\n  select(shop, item, total)', tests: ['out'],
          hints: ['One verb per line: filter, mutate, arrange, select.', 'arrange(desc(total)) for highest first.'], why: 'select goes last, because earlier steps still need qty and price.',
          walk: ['`filter(qty > 1)` drops small orders and the missing one.', '`mutate` adds total, row by row.', '`arrange(desc(total))` sorts downwards.', '`select` keeps three columns, in the order you name them.'],
          ask: [['What if you put select(shop, item) before mutate?', ['Same result', 'Error: qty not found', 'total becomes NA'], 1, 'Once a column is dropped, later steps cannot use it.'], ['filter(qty > 1, price < 3) means?', ['and', 'or'], 0, 'A comma means "and". For "or" use |.']],
        }),
        idea('case_when: first match wins', 'Conditions are checked from top to bottom.', {
          lang: 'r', scene: S.caseWhen, code: 'tibble(score = c(NA, 40, 60, 90)) |>\n  mutate(level = case_when(\n    is.na(score) ~ NA,\n    score < 50 ~ "low",\n    score < 70 ~ "ok",\n    .default = "high"))', data: 'library(dplyr)',
          why: 'A ladder of rules, all in one place.', alt: 'if_else() for two cases. recode_values(x, "f" ~ "female") to swap fixed values. A join for long lists.',
          hood: 'Missing values match no rule and fall into .default. So handle NA first.',
        }),
        code('verbs-c2', 'r', 'Add `change` = mood_post - mood_pre and `trend`: below -10 "worse", above 10 "better", otherwise "same". Missing stays NA. Store in `out`.', {
          setup: study, start: 'out <- study |>\n  ', sol: 'out <- study |>\n  mutate(\n    change = mood_post - mood_pre,\n    trend = case_when(\n      is.na(change) ~ NA,\n      change < -10 ~ "worse",\n      change > 10 ~ "better",\n      .default = "same"))', tests: ['out$change', 'out$trend'], must: ['case_when'],
          hints: ['One mutate can use a column it just made.', 'is.na(change) ~ NA goes first.'], why: 'Without the NA line, person 3 would be called "same". That would be a made-up result.',
          walk: ['`change` is ready to use in the very next line of the same mutate.', 'The NA rule comes first, so missing values never reach .default.', 'Then the two clear cases, then everything else.'],
          ask: [['What does person 3 get without the is.na line?', ['NA', '"same"', 'Error'], 1, 'NA < -10 is NA, which is not TRUE. So no rule matches and .default takes over.'], ['What comes out if you leave out .default?', ['Unmatched rows get NA', 'Error', 'Unmatched rows are dropped'], 0, 'mutate never drops rows.']],
        }),
        idea('across: one action, many columns', 'Pick columns by name pattern, then say what to do.', {
          lang: 'r', code: 'quiz <- tibble(name = c("Ana", "Ben"), q_1 = c(5, 10), q_2 = c(20, 15))\nquiz |> mutate(across(starts_with("q_"), \\(x) x / 5))\nquiz |> summarise(across(where(is.numeric),\n  list(avg = mean, sd = sd)))   # q_1_avg, q_1_sd, ...', data: 'library(dplyr)',
          why: 'Forty columns, one line, no copy-paste mistakes.', alt: 'In filter, use if_any() or if_all() instead.', hood: 'Helpers: starts_with, ends_with, contains, where(is.numeric), a:c, -id.',
        }),
        code('verbs-c3', 'r', 'Divide both mood columns by 100 with `across()`. Then move `group` to the front. Store in `out`.', {
          setup: study, start: 'out <- study |>\n  ', sol: 'out <- study |>\n  mutate(across(starts_with("mood"), \\(x) x / 100)) |>\n  relocate(group)', tests: ['out'], must: ['across', 'relocate'],
          hints: ['across(starts_with("mood"), \\(x) x / 100)', 'relocate(group) moves it to the front.'], why: 'across keeps the column names, so it overwrites in place.',
          walk: ['`starts_with("mood")` picks mood_pre and mood_post.', '`\\(x) x / 100` runs on each whole column.', '`relocate(group)` moves the column without dropping others.'],
          ask: [['What do you get with across(everything(), as.character)?', ['All columns as text', 'Only text columns', 'Error'], 0, 'everything() picks all columns.'], ['How do you get new columns and keep the old?', ['across(..., .names = "{.col}_pct")', 'across(..., keep = TRUE)', 'Not possible'], 0, '.names sets a pattern for the new names.']],
        }),
        code('verbs-c4', 'r', 'Who lost more than 10 mood points? Use `filter_out()` to **remove** them. Then do the same with `filter()`, also without losing person 3. Store in `a` and `b`.', {
          setup: study, start: 'a <- study |> \nb <- study |> ', sol: 'a <- study |> filter_out(mood_pre - mood_post > 10)\nb <- study |> filter(!(mood_pre - mood_post > 10) | is.na(mood_post))', tests: ['a', 'b'], must: ['filter_out'],
          hints: ['filter_out drops rows where the answer is TRUE. NA rows stay.', 'filter keeps only TRUE. So add: | is.na(mood_post)'], why: 'filter drops NA rows, filter_out keeps them. Same idea, different treatment of "unknown".', boss: true,
          walk: ['`filter_out(cond)` removes rows only when cond is TRUE.', 'For person 3 the answer is NA, not TRUE, so they stay.', 'With `filter(!cond)`, NA stays NA and the row is dropped.', 'Adding `| is.na(mood_post)` brings that row back.'],
          ask: [['What is NA | TRUE?', ['NA', 'TRUE', 'FALSE'], 1, 'Whatever the unknown is, "or TRUE" is TRUE. That is why the fix works.'], ['And NA & FALSE?', ['NA', 'FALSE'], 1, 'One FALSE is enough to make "and" FALSE.']],
        }),
      ],
      cards: [
        card('verbs-k1', 'dplyr: what does filter() do with NA?', 'Drops the row. Only TRUE stays.'),
        card('verbs-k2', 'dplyr: apply a function to all columns starting with "q_"', 'mutate(across(starts_with("q_"), f))'),
        card('verbs-k3', 'dplyr: highest first', 'arrange(desc(x))'),
        card('verbs-k4', 'dplyr: get one column as a vector', 'pull(df, x) or df$x'),
        oral('verbs-k5', 'Why is the order of rules in case_when important?', 'The first TRUE wins. Put special cases such as NA and the narrowest rules first, and the general case last in .default.'),
      ],
    },
    {
      id: 'grouping', title: 'Group and summarise', blurb: '.by, count, group mutate', lang: 'r',
      steps: [
        idea('Split, apply, combine', 'summarise() gives one row per group.', {
          lang: 'r', scene: S.groupAgg, code: 'orders    # the data\norders |>\n  summarise(total = sum(qty), n = n(), .by = shop)\n\norders |> count(shop, item, sort = TRUE)', data: 'library(dplyr)\norders <- tibble(\n  shop = c("Aldo", "Bea", "Aldo", "Bea"),\n  item = c("tea", "tea", "tea", "oats"),\n  qty = c(1, 3, 2, 5))',
          why: 'Almost every question sounds like "what is the ... per ...?". The word after "per" goes in .by.', alt: 'group_by(shop) |> summarise(...) does the same, but the grouping can stick around. ungroup() ends it.',
          hood: 'n() counts rows, n_distinct(x) counts different values. With several group_by columns, summarise peels off one layer.',
        }),
        code('grouping-c1', 'r', 'Per shop: number of orders `n`, and total quantity `qty`, ignoring missing values. Highest qty first. Store in `out`.', {
          setup: cafe, start: 'out <- orders |>\n  ', sol: 'out <- orders |>\n  summarise(n = n(), qty = sum(qty, na.rm = TRUE), .by = shop) |>\n  arrange(desc(qty))', tests: ['out'],
          hints: ['summarise(name = function(column), .by = shop)', 'sum(qty, na.rm = TRUE)'], why: 'n() counts all rows, also those with a missing qty. Decide if that is what you want.',
          walk: ['`.by = shop` makes three groups.', '`n()` counts the rows in each.', '`sum(qty, na.rm = TRUE)` adds known values only.', '`arrange` sorts the finished small table.'],
          ask: [['How do you count only orders with a known qty?', ['n(qty)', 'sum(!is.na(qty))', 'length(qty)'], 1, 'n() takes no argument. Count the TRUEs instead.'], ['Inside one summarise you write qty = sum(qty), avg = mean(qty). What is avg?', ['The mean of the original qty', 'The mean of the new sum'], 1, 'The new qty replaces the old one right away. Use different names.']],
        }),
        idea('Groups stick around', 'group_by() puts an invisible label on the table. Most verbs obey it until you remove it.', {
          lang: 'r', code: 'orders |> group_by(shop, item) |> summarise(total = sum(qty))   # still grouped by shop\norders |> group_by(shop, item) |> summarise(total = sum(qty), .groups = "drop")\n\norders |> group_by(shop) |> arrange(desc(qty))                     # ignores the groups!\norders |> group_by(shop) |> arrange(desc(qty), .by_group = TRUE)   # shop by shop\norders |> group_by(shop) |> slice_head(n = 1)                      # first row of each shop\n\norders |> rowwise() |> mutate(most = max(qty, gift)) |> ungroup()  # each row is a group', data: 'library(dplyr)\norders <- tibble(\n  shop = c("Aldo", "Bea", "Aldo", "Bea"),\n  item = c("tea", "tea", "tea", "oats"),\n  qty = c(1, 3, 2, 5), gift = c(4, 0, 0, 6))', why: 'A forgotten group changes every later step, without an error.', alt: '.by = shop groups for one step only. Nothing to clean up.', hood: 'The line "# Groups:" at the top of a printed table tells you. summarise() removes the last group only, .groups = "drop" removes all.',
        }),
        idea('Group and keep every row', 'mutate() with .by writes the group value back to each row.', {
          lang: 'r', scene: S.groupTransform, code: 'scores |>\n  mutate(avg = mean(pts), diff = pts - avg, .by = team)', data: 'library(dplyr)\nscores <- tibble(team = c("a", "a", "b", "b"), pts = c(1, 3, 10, 20))',
          why: 'You need it to compare each row with its group.', alt: 'pandas: groupby("team")["pts"].transform("mean").', hood: 'Rule: summarise shrinks, mutate keeps.',
        }),
        predict('grouping-p1', 'r', 'df has 10 rows and 3 teams. How many rows come back?', 'df |> mutate(avg = mean(pts), .by = team)', ['3', '10', '30'], 1, 'mutate keeps every row. summarise would give 3.', { data: 'library(dplyr)\ndf <- tibble(team = rep(c("a", "b", "c"), c(4, 3, 3)), pts = 1:10)' }),
        code('grouping-c2', 'r', 'In each `group`, keep only people whose mood_pre is above their group average. Store in `out` (same columns as `study`).', {
          setup: study, start: 'out <- study |>\n  ', sol: 'out <- study |>\n  filter(mood_pre > mean(mood_pre), .by = group)', tests: ['out'], must: ['.by'],
          hints: ['filter also accepts .by.', 'Inside a group, mean(mood_pre) is the group mean.'], why: 'With .by, functions like mean() only see their own group.',
          walk: ['`.by = group` splits the rows in two.', 'For calm the mean is 62.3, for rush it is 72.', 'Each person is compared with their own group mean.'],
          ask: [['Without .by, what would the rows be compared with?', ['Their group mean', 'The overall mean'], 1, 'No grouping means one big group.'], ['How do you get the top row per group?', ['slice_max(mood_pre, n = 1, by = group)', 'max(mood_pre)', 'head(1)'], 0, 'Careful: slice functions spell it by, without the dot.']],
        }),
        code('grouping-c3', 'r', 'Mean and standard deviation of both mood columns per group, ignoring NA. Name them like mood_pre_avg and mood_pre_sd. Store in `out`.', {
          setup: study, start: 'out <- study |>\n  ', sol: 'out <- study |>\n  summarise(\n    across(starts_with("mood"),\n      list(avg = \\(x) mean(x, na.rm = TRUE), sd = \\(x) sd(x, na.rm = TRUE))),\n    .by = group)', tests: ['out'], must: ['across'],
          hints: ['across(columns, list(avg = ..., sd = ...))', 'Each function: \\(x) mean(x, na.rm = TRUE)'], why: 'The names in the list become endings: mood_pre + avg.',
          walk: ['`starts_with("mood")` picks two columns.', 'The named list holds two small functions.', 'Two columns times two functions gives four new columns.', '`.by = group` gives one row each for calm and rush.'],
          ask: [['5 columns, 3 functions, 2 groups. How big is the result, without the group column?', ['2 rows, 15 columns', '15 rows, 2 columns', '30 rows'], 0, 'Groups become rows. Column-function pairs become columns.'], ['What next, if you want one row per column and statistic?', ['pivot_longer', 'pivot_wider', 'arrange'], 0, 'The facts are hiding in column names, so go longer.']],
        }),
        code('grouping-c4', 'r', 'Add up mood_pre and mood_post per person as `both`, with `rowwise()` and `c_across()`. Ignore NA. Then give the 25%, 50% and 75% quantiles of `both` per group with `reframe()`. Store in `q`, columns group, p, value.', {
          setup: study, start: 'q <- study |>\n  ', sol: 'q <- study |>\n  rowwise() |>\n  mutate(both = sum(c_across(starts_with("mood")), na.rm = TRUE)) |>\n  ungroup() |>\n  reframe(p = c(0.25, 0.5, 0.75), value = quantile(both, p), .by = group)', tests: ['q'], must: ['rowwise', 'reframe'],
          hints: ['rowwise() makes each row its own group. End it with ungroup().', 'reframe may return several rows per group. summarise may not.'], why: 'summarise: one row per group. reframe: as many as you like.', boss: true,
          walk: ['`rowwise()` turns sum() into a sum across one row.', '`c_across()` collects the chosen columns of that row into a vector.', '`ungroup()` switches this mode off again.', '`reframe` returns three rows per group, one per quantile.'],
          ask: [['What is the fast way for simple row sums?', ['rowSums(pick(starts_with("mood")), na.rm = TRUE)', 'sum(mood)', 'rowwise is the only way'], 0, 'rowSums works on all rows at once. rowwise is slow on big tables.'], ['What happens if you forget ungroup()?', ['Nothing', 'Each row is still its own group in the next steps', 'Error right away'], 1, 'A hidden grouping is a common reason for strange results.']],
        }),
      ],
      cards: [
        card('grouping-k1', 'dplyr: mean of x per group, one row each', 'summarise(m = mean(x), .by = g)'),
        card('grouping-k2', 'dplyr: mean of x per group, keeping every row', 'mutate(m = mean(x), .by = g)'),
        card('grouping-k3', 'dplyr: several rows per group', 'reframe()'),
        card('grouping-k4', 'dplyr: n() vs n_distinct(x)', 'Number of rows vs number of different values'),
        oral('grouping-k5', '.by or group_by(): what is the difference?', '.by works for one call and leaves no grouping behind. group_by() stays until ungroup(), and summarise only peels off the last layer. I prefer .by, because nothing can be forgotten.'),
        card('grouping-k9', 'Why does arrange() seem to ignore group_by()?', 'It sorts the whole table. Use arrange(x, .by_group = TRUE) to sort inside the groups.'),
      ],
    },
    {
      id: 'joins', title: 'Joins', blurb: 'left, inner, anti, closest', lang: 'r',
      steps: [
        idea('Match rows by key', 'The type of join decides what happens to rows without a match.', {
          lang: 'r', scene: S.joins, code: 'people\norders\nleft_join(people, orders, join_by(id))   # keep all people\ninner_join(people, orders, join_by(id))  # only matches\nanti_join(people, orders, join_by(id))   # people without orders\nsemi_join(people, orders, join_by(id))   # people with orders', data: 'library(dplyr)\npeople <- tibble(id = 1:3, name = c("Ana", "Ben", "Cleo"))\norders <- tibble(id = c(1, 1, 2, 9), item = c("tea", "mate", "oats", "rice"))',
          why: 'left_join is the safe default: you never lose rows from your main table.', alt: 'Different names: join_by(id == person_id). full_join keeps everything from both sides.',
          hood: 'semi and anti only filter. They never add columns and never duplicate rows.',
        }),
        predict('joins-p1', 'r', 'people has ids 1, 2, 3. orders has ids 2, 2, 4. How many rows?', 'inner_join(people, orders, join_by(id))', ['1', '2', '3'], 1, 'Only id 2 is on both sides, and it matches twice. Two rows.', { data: 'library(dplyr)\npeople <- tibble(id = 1:3)\norders <- tibble(id = c(2, 2, 4), item = c("tea", "mate", "oats"))' }),
        code('joins-c1', 'r', 'Keep all `people` and add their `room`. Then store in `lost` how many people have no room.', {
          setup: 'library(dplyr)\npeople <- tibble(id = 1:4, name = c("Ana", "Ben", "Cleo", "Dan"))\nrooms <- tibble(person = c(2, 4, 9), room = c("A1", "B2", "C3"))', start: 'out <- \nlost <- ', sol: 'out <- left_join(people, rooms, join_by(id == person))\nlost <- sum(is.na(out$room))', tests: ['out', 'lost'],
          hints: ['The keys have different names: join_by(id == person).', 'No match gives NA in room.'], why: 'After a left join, count the NAs. It tells you how well the tables fit.',
          walk: ['`left_join(people, rooms, ...)` keeps all four people.', '`join_by(id == person)` links the two key columns.', 'Ana and Cleo find nothing, so room is NA.', 'Room C3 belongs to person 9, who is not in people. It is gone.'],
          ask: [['Which join shows room C3 and who is missing it?', ['anti_join(rooms, people, join_by(person == id))', 'left_join(people, rooms)', 'semi_join(rooms, people)'], 0, 'anti_join keeps rows of the first table without a match in the second.'], ['What does the result call the key column?', ['id', 'person', 'both'], 0, 'The name from the left table stays.']],
        }),
        code('joins-c2', 'r', 'Check the key: store in `dups` the ids that appear more than once in `visits`, with their count `n`. Then store in `clean` the table without fully duplicated rows.', {
          setup: 'library(dplyr)\nvisits <- tibble(id = c(1, 2, 2, 3, 3), day = c("Mon", "Tue", "Tue", "Mon", "Wed"))', start: 'dups <- visits |>\n  \nclean <- ', sol: 'dups <- visits |>\n  count(id) |>\n  filter(n > 1)\nclean <- distinct(visits)', tests: ['dups', 'clean'],
          hints: ['count(id), then filter(n > 1).', 'distinct() removes rows that are equal in every column.'], why: 'Do this before every join. A key that is not unique multiplies rows.',
          walk: ['`count(id)` gives one row per id with n.', '`filter(n > 1)` shows the suspicious ones: 2 and 3.', '`distinct(visits)` drops the exact copy for id 2.', 'id 3 still has two different days. That is real data, not a copy.'],
          ask: [['Is id a primary key of clean?', ['Yes', 'No, id 3 appears twice'], 1, 'A primary key is unique and never missing. Here you need id and day together.'], ['What does distinct(visits, id) return?', ['All columns', 'Only the id column, unique values'], 1, 'Add .keep_all = TRUE to keep the first full row for each id.']],
        }),
        idea('Keys, and what breaks them', 'Primary key: names each row here. Foreign key: points to a row in another table. Composite key: several columns together.', {
          lang: 'r', code: 'desks |> count(room, nr) |> filter(n > 1)   # no rows: room + nr is a key\ndesks |> count(room) |> filter(n > 1)       # room alone is not\n\nleft_join(a, b, join_by(id))     # NA finds NA!\nleft_join(a, b, join_by(id), na_matches = "never")\ninner_join(a, b, join_by(id), keep = TRUE)     # both id columns\nleft_join(twice, twice, join_by(id))     # warning: doubles on both sides\n\nmutate(a, nr = row_number())     # no key? make one\nas_tibble(mtcars[1:2, 1:2], rownames = "car")   # row names into a column', data: 'library(dplyr)\ndesks <- tibble(room = c("A", "A", "B"), nr = c(1, 2, 1), who = c("Ana", "Ben", "Cleo"))\na <- tibble(id = c(1, NA), x = c("a1", "a?"))\nb <- tibble(id = c(1, NA), y = c("b1", "b?"))\ntwice <- tibble(id = c(7, 7), v = 1:2)', why: 'Check the key before you join. Then the number of rows cannot surprise you.', alt: 'Base R: merge(). dbplyr runs the same verbs inside a database, dtplyr on data.table.', hood: 'Doubles on both sides multiply: 2 rows times 2 rows gives 4.',
        }),
        idea('Join to the closest lower value', 'A rolling join replaces a long ladder of ifs.', {
          lang: 'r', code: 'bands <- tribble(\n  ~from, ~band,\n  0,  "young",\n  20, "mid",\n  23, "old")\npeople <- tibble(name = c("Ana", "Ben", "Cleo"), age = c(19, 20, 40))\nleft_join(people, bands, join_by(closest(age >= from)))', data: 'library(dplyr)',
          why: 'The rules live in a table. Changing a limit means changing data, not code.', alt: 'case_when() for two or three fixed rules.', hood: 'age >= from matches several bands. closest() keeps the nearest one.',
        }),
        code('joins-c3', 'r', 'Give every score a grade with a rolling join on `scale`. Store in `out` with the columns name, score, grade.', {
          setup: 'library(dplyr)\nexam <- tibble(name = c("Ana", "Ben", "Cleo"), score = c(9, 16, 12))\nscale <- tribble(\n  ~min, ~grade,\n  0, "fail",\n  10, "pass",\n  15, "great")', start: 'out <- exam |>\n  ', sol: 'out <- exam |>\n  left_join(scale, join_by(closest(score >= min))) |>\n  select(name, score, grade)', tests: ['out'], must: ['closest'],
          hints: ['join_by(closest(score >= min))', 'Then select the three columns.'], why: 'For each score, the highest minimum that is still reached wins.', boss: true,
          walk: ['`score >= min` would match Ben with all three rows.', '`closest()` keeps only the nearest one: 15, "great".', 'Cleo has 12: nearest lower limit is 10, "pass".', '`select` hides the helper column min.'],
          ask: [['What is the drawback of a for loop with if/else here?', ['It gives wrong results', 'Slow, long, and the limits are buried in code'], 1, 'It also runs row by row, while a join works on the whole table.'], ['What happens with a score of -1?', ['"fail"', 'NA', 'Error'], 1, 'No limit is at or below -1, so there is no match.']],
        }),
      ],
      cards: [
        card('joins-k1', 'Which join keeps all rows of the left table?', 'left_join'),
        card('joins-k2', 'Find customers without an order', 'anti_join(customers, orders, join_by(id))'),
        card('joins-k3', 'Join on columns with different names', 'join_by(id == person_id)'),
        card('joins-k4', 'Your table has more rows after a left join. Why?', 'The key is not unique in the right table. Each match makes a row.'),
        oral('joins-k5', 'What is a primary key, and how do you check one?', 'A column, or a set of columns, that identifies each row: unique and never missing. Check with count(id) |> filter(n > 1) and sum(is.na(id)).'),
        card('joins-k9', 'dplyr: do two missing keys match each other?', 'Yes, NA matches NA by default. Use na_matches = "never" to stop that.'),
        card('joins-k10', 'Primary, foreign, composite key', 'Primary: identifies each row of its own table. Foreign: points to the primary key of another table. Composite: several columns together form the key.'),
      ],
    },
    {
      id: 'pivot', title: 'Pivots', blurb: 'pivot_longer, pivot_wider, lag', lang: 'r',
      steps: [
        idea('Longer: names become values', 'When column names hold data, bring them down into rows.', {
          lang: 'r', scene: S.longer, code: 'sales <- tibble(shop = c("A", "B"), `2025` = c(5, 3), `2026` = c(7, 4))\nsales |>\n  pivot_longer(\n    cols = c(`2025`, `2026`),   # or -shop\n    names_to = "year",\n    values_to = "sales")', data: 'library(tidyr)',
          why: 'ggplot and group_by need the year as a column.', alt: 'pandas: melt(id_vars=, var_name=, value_name=).', hood: 'names_prefix cuts a start such as "wk_". names_transform changes the type. names_pattern keeps the part in brackets.',
        }),
        code('pivot-c1', 'r', 'Bring `temps` into long form: columns city, month, temp. Remove the prefix "t_" from month. Store in `long`.', {
          setup: 'library(dplyr)\nlibrary(tidyr)\ntemps <- tibble(city = c("Lux", "Metz"), t_jan = c(1, 2), t_jul = c(18, 20))', start: 'long <- temps |>\n  ', sol: 'long <- temps |>\n  pivot_longer(-city, names_to = "month", values_to = "temp", names_prefix = "t_")', tests: ['long'], must: ['pivot_longer'],
          hints: ['cols = -city means "all except city".', 'names_prefix = "t_" cuts the prefix.'], why: 'names_to and values_to are new column names that you invent, so they need quotes.',
          walk: ['`-city` says: city stays, everything else folds.', 'The old column names go to `month`, the cells to `temp`.', '`names_prefix = "t_"` turns t_jan into jan.', '2 cities times 2 months gives 4 rows.'],
          ask: [['10 rows, 1 id column, 5 value columns. Rows after pivot_longer?', ['15', '50', '10'], 1, 'Each row turns into 5.'], ['Why are "month" and "temp" in quotes but city is not?', ['Style', 'They do not exist yet'], 1, 'Existing columns can be named directly. New ones are just text.']],
        }),
        idea('Wider: values become names', 'The way back. One value column spreads out.', {
          lang: 'r', scene: S.wider, code: 'long <- tibble(shop = c("A", "A", "B"), year = c(2025, 2026, 2025), sales = c(5, 7, 3))\nlong |>\n  pivot_wider(names_from = year, values_from = sales)   # no B 2026: NA', data: 'library(tidyr)',
          why: 'Good for a readable table, or to subtract one column from another.', hood: 'Every combination must appear once. Duplicates give list columns and a warning.',
        }),
        predict('pivot-p1', 'r', 'You want year on the x axis and one line per shop. Which shape do you need?', '', ['Wide: one column per year', 'Long: columns shop, year, sales'], 1, 'aes(x = year) needs a column called year.'),
        code('pivot-c2', 'r', 'From `long`, make one row per city with columns jan and jul, and add `gap` = jul - jan. Store in `out`.', {
          setup: 'library(dplyr)\nlibrary(tidyr)\nlong <- tibble(city = c("Lux", "Lux", "Metz", "Metz"), month = c("jan", "jul", "jan", "jul"), temp = c(1, 18, 2, 20))', start: 'out <- long |>\n  ', sol: 'out <- long |>\n  pivot_wider(names_from = month, values_from = temp) |>\n  mutate(gap = jul - jan)', tests: ['out'],
          hints: ['names_from = month, values_from = temp', 'Now jul and jan are columns, so mutate can use them.'], why: 'mutate works along a row. So bring the two values into one row first.',
          walk: ['`names_from = month` takes jan and jul as new names.', '`values_from = temp` fills the cells.', 'Now each city has both values side by side.', '`mutate(gap = jul - jan)` is simple.'],
          ask: [['Metz has no row for jul. What is in its cell?', ['0', 'NA', 'Error'], 1, 'Use values_fill = 0 only if missing really means zero.'], ['How to get the change from the previous row without pivoting?', ['temp - lag(temp)', 'temp - first(temp)', 'diff(city)'], 0, 'lag looks one row up. Sort first, and use .by = city so cities do not mix.']],
        }),
        code('pivot-c3', 'r', '`stats` has one wide row with names like dog_avg. Turn it into one row per animal with columns animal, avg, sd. Store in `out`.', {
          setup: 'library(dplyr)\nlibrary(tidyr)\nstats <- tibble(dog_avg = 7.3, dog_sd = 2.1, cat_avg = 5.5, cat_sd = 1.2)', start: 'out <- stats |>\n  ', sol: 'out <- stats |>\n  pivot_longer(everything(), names_to = "key", values_to = "value") |>\n  separate_wider_delim(key, delim = "_", names = c("animal", "stat")) |>\n  pivot_wider(names_from = stat, values_from = value)', tests: ['out'],
          hints: ['Longer, split the name, wider again.', 'pivot_longer(everything(), ...) folds all columns.'], why: 'Down, split, up again. This repairs most summary tables.', boss: true,
          walk: ['`pivot_longer(everything())` gives four rows: name and value.', '`separate_wider_delim` splits dog_avg into dog and avg.', '`pivot_wider` lifts avg and sd back to columns.', 'Shorter: names_to = c("animal", ".value"), names_sep = "_" does it all at once.'],
          ask: [['What does ".value" mean in names_to?', ['That part of the name stays a column', 'Delete this part', 'The cell value'], 0, 'It saves you the pivot_wider step.'], ['When is across() + summarise followed by this pattern?', ['When you want statistics as rows per variable', 'Never'], 0, 'across gives one very wide row. The pivot makes it readable.']],
        }),
      ],
      cards: [
        card('pivot-k1', 'tidyr: all columns except id into long form', 'pivot_longer(-id, names_to = "name", values_to = "value")'),
        card('pivot-k2', 'tidyr: the two arguments of pivot_wider', 'names_from and values_from'),
        card('pivot-k3', 'dplyr: value of the previous row', 'lag(x). Next row: lead(x).'),
        oral('pivot-k4', 'How do you decide between long and wide?', 'Long for plotting, grouping and filtering, since every fact is a column. Wide for reading, or for maths between columns.'),
      ],
    },
    {
      id: 'ggplot', title: 'Plots, layer by layer', blurb: 'aes, geoms, facets', lang: 'r',
      steps: [
        idea('A plot is a stack', 'Data, then mapping, then layers. Each + adds one.', {
          lang: 'r', scene: S.layers, code: 'ggplot(birds, aes(x = bill, y = mass))   # only the canvas\nggplot(birds, aes(x = bill, y = mass)) +\n  geom_point() +\n  geom_smooth(method = "lm")\nbirds |> ggplot(aes(bill, mass)) |> geom_point()   # error: layers need +', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))',
          why: 'You change one layer and the rest stays. No need to start over.', alt: 'matplotlib draws step by step. seaborn and plotnine come closer to this idea.',
          hood: 'A ggplot is an object. You can store it, add to it later, and it is drawn when printed.',
        }),
        idea('Mapped or fixed? And who forms a group?', 'Inside aes: a column controls the look. Outside aes: one value for everything.', {
          lang: 'r', code: 'p + geom_point(aes(colour = kind))    # mapped: a column decides\np + geom_point(colour = "blue")       # fixed: all the same\np + geom_point(aes(colour = "blue"))  # trap: a group named "blue", in red\n\nm + geom_line()                       # no line: each kind is its own group\nm + geom_line(aes(group = 1))         # one group for all', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))\np <- ggplot(birds, aes(bill, mass))\nm <- ggplot(aggregate(mass ~ kind, birds, mean), aes(kind, mass)) + geom_point()', why: 'Mixing these up is the most common ggplot mistake.', alt: 'Put a mapping in ggplot() and every layer inherits it. Put it in one geom and only that layer sees it.', hood: 'Every text or factor column you map splits the data into groups. Lines and trends are drawn per group. group = 1 turns that off.',
        }),
        idea('Where you put the colour matters', 'aes() in ggplot() counts for all layers. aes() in a geom counts for that layer only.', {
          lang: 'r', lab: 'ggplot', why: 'A mapped colour also makes groups. So the trend line splits up.', alt: 'Fixed look, not from data? Put it outside aes(): geom_point(colour = "red", size = 3).',
          hood: 'aes() links a column to something you can see. ggplot then picks a scale and draws the legend.',
        }),
        predict('ggplot-p1', 'r', 'What colour are the points?', 'ggplot(df, aes(x, y)) +\n  geom_point(aes(colour = "blue"))', ['Blue', 'Red-ish, with a legend called "blue"', 'Error'], 1, 'Inside aes(), "blue" is treated as data: one group, first default colour. For real blue, write geom_point(colour = "blue").', { data: 'library(ggplot2)\ndf <- data.frame(x = 1:5, y = c(2, 4, 3, 5, 4))' }),
        code('ggplot-c1', 'r', 'Plot mass against bill (x = bill) as points coloured by kind, plus **one straight trend line per kind**, without the grey band. Store in `p`, then print it.', {
          setup: birds, start: 'p <- ggplot(birds, aes()) +\n  \np', sol: 'p <- ggplot(birds, aes(x = bill, y = mass, colour = kind)) +\n  geom_point() +\n  geom_smooth(method = "lm", se = FALSE, formula = y ~ x)\np', tests: ['.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "y")', 'rlang::as_label(p$mapping$colour)', 'p$layers[[2]]$stat_params$method', 'p$layers[[2]]$stat_params$se'],
          hints: ['Both layers need the colour, so map it in ggplot().', 'geom_smooth(method = "lm", se = FALSE)'], why: 'Colour in ggplot() is inherited by both layers. So the line is fitted per kind.',
          walk: ['`aes(x = bill, y = mass, colour = kind)` in ggplot() counts for every layer.', '`geom_point()` draws the dots.', '`method = "lm"` asks for a straight line. The default is a wavy one.', '`se = FALSE` hides the band.'],
          ask: [['You also want shape by isle, but still three lines. Where does shape go?', ['In ggplot(aes())', 'In geom_point(aes(shape = isle))', 'In geom_smooth()'], 1, 'In ggplot() it would split the lines into 3 × 2 groups.'], ['All birds together show a weaker trend than each kind alone. What is this called?', ['Overfitting', 'Simpson\'s paradox', 'Recycling'], 1, 'Groups can hide or even flip a trend.']],
        }),
        idea('Pick the geom by the question', 'What do you want to compare?', {
          lang: 'r', code: 'p <- ggplot(birds, aes(kind, mass))\nggplot(birds, aes(bill, mass)) + geom_point()      # two numbers\nggplot(birds, aes(kind)) + geom_bar()              # counts rows for you\nggplot(data.frame(kind = c("Ada", "Bo"), n = c(8, 5)), aes(kind, n)) + geom_col()   # you give the height\nggplot(birds, aes(mass)) + geom_histogram(bins = 8)   # spread of one number\np + geom_boxplot()                                 # spread per category', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))',
          why: 'geom_bar counts raw rows. geom_col is for a table you already summarised.', alt: 'Show the raw data too: geom_jitter(width = 0.1) over a boxplot.', hood: 'Lines need to know what belongs together: aes(group = country).',
        }),
        code('ggplot-c2', 'r', 'First compute the mean mass per kind. Then draw it as bars. Store the plot in `p`, then print it.', {
          setup: birds, start: 'avg <- birds |>\n  \np <- ggplot(avg, aes()) +\n  \np', sol: 'avg <- birds |>\n  summarise(mass = mean(mass), .by = kind)\np <- ggplot(avg, aes(x = kind, y = mass)) +\n  geom_col()\np', tests: ['avg', '.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "y")', 'class(p$layers[[1]]$stat)[1]'],
          hints: ['summarise(mass = mean(mass), .by = kind)', 'The height is already in the data, so geom_col().'], why: 'geom_bar() would count rows and complain about y.',
          walk: ['`summarise` makes a table with three rows.', '`aes(x = kind, y = mass)` says what the bar stands on and how tall it is.', '`geom_col()` draws the value as it is.'],
          ask: [['Which geom draws the number of birds per kind straight from birds?', ['geom_bar()', 'geom_col()', 'geom_point()'], 0, 'geom_bar counts rows. Give it only x.'], ['Why is a boxplot often better than a bar of means?', ['It is prettier', 'It shows spread and outliers', 'It is faster'], 1, 'Very different data can have the same mean.']],
        }),
        code('ggplot-c3', 'r', 'A line plot of `life` over `year`, one line per country, and one panel per continent in a single row. Store in `p`, then print it.', {
          setup: 'library(dplyr)\nlibrary(ggplot2)\nworld <- tibble(\n  country = rep(c("Lux", "Portugal", "Peru", "Chile"), each = 3),\n  continent = rep(c("Europe", "Americas"), each = 6),\n  year = rep(c(1990, 2000, 2010), 4),\n  life = c(75, 78, 80, 74, 77, 79, 66, 70, 73, 74, 77, 79))', start: 'p <- ', sol: 'p <- ggplot(world, aes(x = year, y = life, group = country)) +\n  geom_line() +\n  facet_wrap(vars(continent), nrow = 1)\np', tests: ['.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "y")', 'any(c(.aes_of(p, "group"), .aes_of(p, "colour")) == "country")', 'names(p$facet$params$facets)', 'p$facet$params$nrow'],
          hints: ['Without group, ggplot connects everything in one zigzag.', 'facet_wrap(vars(continent), nrow = 1)'], why: 'group separates lines without adding a colour. Facets split the plot by a category.', boss: true,
          walk: ['`group = country` keeps each country\'s points together.', '`geom_line()` connects them in order of x.', '`facet_wrap(vars(continent))` makes one panel per continent with shared axes.'],
          ask: [['What does scales = "free_y" do, and what is the risk?', ['Removes axes', 'Each panel gets its own y axis, so panels are hard to compare'], 1, 'A small change can look huge in its own panel.'], ['colour = country would also split the lines. Why not always?', ['It is wrong', '140 countries give 140 legend entries'], 1, 'Colour is for a few categories. group works for any number.']],
        }),
      ],
      cards: [
        card('ggplot-k1', 'ggplot: make all points red', 'geom_point(colour = "red"), outside aes()'),
        card('ggplot-k2', 'ggplot: geom_bar vs geom_col', 'bar counts rows, col uses your y value'),
        card('ggplot-k3', 'ggplot: one line per country', 'aes(group = country)'),
        card('ggplot-k4', 'ggplot: straight trend line without band', 'geom_smooth(method = "lm", se = FALSE)'),
        oral('ggplot-k5', 'What is the difference between mapping and setting?', 'Mapping links a column to a look, inside aes(), and gives a legend. Setting fixes one look for all points, outside aes().'),
        card('ggplot-k9', 'aes(colour = "blue") draws red points. Why?', 'Inside aes, "blue" is read as data: one group with that name, in the first default colour. Put colour = "blue" outside aes.'),
      ],
    },
    {
      id: 'polish', title: 'Plots people understand', blurb: 'order, scales, labels, themes', lang: 'r',
      steps: [
        idea('Order the bars by value', 'Text is sorted A to Z. That is almost never what you want.', {
          lang: 'r', code: 'library(forcats)\nkind <- factor(c("Ada", "Bo", "Bo", "Cy", "Cy", "Cy"))\nmass <- c(5, 9, 8, 1, 2, 3)\nlevels(kind)                      # A to Z\nlevels(fct_infreq(kind))          # by count\nlevels(fct_reorder(kind, mass))   # by another column\nlevels(fct_rev(kind))             # flip\nlevels(fct_lump_n(kind, 1))       # rest becomes "Other"',
          why: 'Sorted bars answer "who is highest?" at a glance.', alt: 'factor(x, levels = ...) for a fixed order such as weekdays.', hood: 'These change the level order only. The data stays the same. fct_reorder uses the median if there are several values.',
        }),
        code('polish-c1', 'r', 'Horizontal bars of `sales` per shop, longest at the top. Shop goes on the y axis. Store in `p`, then print it.', {
          setup: 'library(ggplot2)\nlibrary(forcats)\nshops <- data.frame(shop = c("Aldo", "Bix", "Cora", "Duo"), sales = c(12, 30, 7, 21))', start: 'p <- ', sol: 'p <- ggplot(shops, aes(x = sales, y = fct_reorder(shop, sales))) +\n  geom_col()\np', tests: ['.geoms(p)', '.aes_of(p, "x")', 'levels(rlang::eval_tidy(if (is.null(p$mapping$y)) p$layers[[1]]$mapping$y else p$mapping$y, p$data))'], must: ['fct_reorder'],
          hints: ['fct_reorder(shop, sales) sorts shop by sales.', 'The y axis starts at the bottom, so the highest level ends up on top.'], why: 'Long names fit on the y axis, and the order tells the story.',
          walk: ['`x = sales` gives the length.', '`y = fct_reorder(shop, sales)` sets levels from lowest to highest.', 'ggplot draws the first level at the bottom, so the longest bar is on top.'],
          ask: [['Bars are vertical instead and you want the highest on the left. What do you add?', ['fct_reorder(shop, sales, .desc = TRUE)', 'sort(shop)', 'arrange(sales)'], 0, 'arrange changes rows, not levels. ggplot only looks at levels.'], ['Which one sorts geom_bar() by its counts?', ['fct_infreq', 'fct_reorder', 'fct_lump'], 0, 'in freq = in order of frequency.']],
        }),
        idea('Scales, labels, theme', 'Scale: how data turns into looks. Labs: words. Theme: everything that is not data.', {
          lang: 'r', code: 'p\np +\n  scale_y_continuous(labels = scales::label_comma()) +\n  scale_colour_viridis_d() +     # _d categories, _c numbers\n  labs(title = "Heavier birds have longer bills",\n       x = "Bill (mm)", y = NULL, colour = "Kind") +\n  theme_minimal() +\n  theme(legend.position = "bottom")', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))\np <- ggplot(birds, aes(bill, mass, colour = kind)) + geom_point(size = 3)',
          why: 'Viridis stays readable for colour-blind people and in grey print.', alt: 'scale_y_log10() when a few huge values squash the rest.', hood: 'The name is the recipe: scale_, then the aes, then the type. A complete theme resets everything, so your own theme() goes after it.',
        }),
        predict('polish-p1', 'r', 'You want to zoom in without changing the trend line. Which one?', '', ['scale_y_continuous(limits = c(0, 50))', 'coord_cartesian(ylim = c(0, 50))'], 1, 'Scale limits throw away the data outside before the line is fitted. coord_cartesian only moves the camera.'),
        code('polish-c2', 'r', 'Take `base` and add: the viridis colours for categories, title "Bill and mass", x label "Bill (mm)", legend title "Kind", `theme_bw()`, and the legend at the bottom. Store in `p`, then print it.', {
          setup: birds + '\nbase <- ggplot(birds, aes(bill, mass, colour = kind)) + geom_point()', start: 'p <- base +\n  ', sol: 'p <- base +\n  scale_colour_viridis_d() +\n  labs(title = "Bill and mass", x = "Bill (mm)", colour = "Kind") +\n  theme_bw() +\n  theme(legend.position = "bottom")\np', tests: ['p$labels$title', 'p$labels$x', 'p$labels$colour', 'class(p$scales$get_scales("colour"))[1]', 'p$theme$legend.position', 'is.null(p$theme$panel.background$fill) || p$theme$panel.background$fill == "white"'],
          hints: ['_d is for discrete, meaning categories.', 'theme_bw() first, your theme(...) after it.'], why: 'theme_bw() replaces the whole theme. Put it last and your legend position is lost.',
          walk: ['`scale_colour_viridis_d()` controls the colour aesthetic.', '`labs(colour = "Kind")` names the legend, because the legend belongs to colour.', '`theme_bw()` sets the overall look.', '`theme(legend.position = "bottom")` changes one detail on top.'],
          ask: [['What does labs(y = NULL) do?', ['Nothing', 'Removes the y label', 'Hides the axis'], 1, 'Useful when the title already says it.'], ['How do you save the last plot for a report?', ['ggsave("plot.png", width = 6, height = 4)', 'save(p)', 'print("plot.png")'], 0, 'Fix width and height, so text keeps its size.']],
        }),
        code('polish-c3', 'r', 'Show for each shop which **share** of orders is "paid" or "open": bars filled to 100%. Use `position = "fill"`. Store in `p`, then print it.', {
          setup: 'library(ggplot2)\norders <- data.frame(shop = c("Aldo", "Aldo", "Aldo", "Bix", "Bix", "Cora"), status = c("paid", "open", "paid", "open", "open", "paid"))', start: 'p <- ', sol: 'p <- ggplot(orders, aes(x = shop, fill = status)) +\n  geom_bar(position = "fill") +\n  scale_y_continuous(labels = scales::label_percent())\np', tests: ['.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "fill")', 'class(p$layers[[1]]$position)[1]'],
          hints: ['Bars have a fill. colour is only the outline.', 'geom_bar(position = "fill")'], why: 'fill stretches every bar to 1. You compare shares, but lose the totals.', boss: true,
          walk: ['`aes(fill = status)` splits each bar by status.', '`geom_bar()` counts rows, so no y is needed.', '`position = "fill"` scales each bar to 100%.', '`label_percent()` writes 0.5 as 50%.'],
          ask: [['Which position puts the bars side by side?', ['"stack"', '"dodge"', '"jitter"'], 1, 'stack is the default. dodge is best for comparing the parts.'], ['Cora has one order, Bix two. Can you see it in this plot?', ['Yes', 'No'], 1, 'Totals are gone. Add labels with n, or say it in the text.']],
        }),
      ],
      cards: [
        card('polish-k1', 'forcats: sort categories by a number', 'fct_reorder(cat, value)'),
        card('polish-k2', 'ggplot: zoom without dropping data', 'coord_cartesian(ylim = c(a, b))'),
        card('polish-k3', 'ggplot: theme_bw() and theme(): which comes first?', 'theme_bw() first. It resets everything.'),
        card('polish-k4', 'ggplot: colour vs fill', 'colour is points, lines and outlines. fill is the inside of bars and boxes.'),
        oral('polish-k5', 'How do you improve a messy bar chart?', 'Sort by value, put long names on the y axis, drop needless legend and colour, label the axes with units, and write the message in the title.'),
      ],
    },
    {
      id: 'models', title: 'Many models at once', blurb: 'nest, map, broom', lang: 'r',
      steps: [
        idea('A table inside a table', 'One row per country, with its data and its model side by side.', {
          lang: 'r', scene: S.nest, code: 'by_land <- world |>\n  nest(.by = land)\nby_land$data[[1]]      # each cell holds a whole table\nby_land |>\n  mutate(\n    model = map(data, \\(d) lm(life ~ year, data = d)),\n    r2 = map_dbl(model, \\(m) summary(m)$r.squared))', data: 'library(dplyr)\nlibrary(tidyr)\nlibrary(purrr)\nworld <- tibble(land = rep(c("A", "B"), each = 4), year = rep(c(1960, 1970, 1980, 1990), 2),\n  life = c(50, 55, 61, 64, 40, 52, 45, 47))',
          why: 'Data and model can never get mixed up. They sit in the same row.', alt: 'split() plus map() gives a list. Fine for a quick look.', hood: 'A list column can hold anything. unnest() opens it up again.',
        }),
        code('models-c1', 'r', 'Nest `world` by land. Add `n` with the number of rows of each small table, using `map_int()`. Store in `nested`.', {
          setup: 'library(dplyr)\nlibrary(tidyr)\nlibrary(purrr)\nworld <- tibble(land = c("LU", "LU", "LU", "PT", "PT"), year = c(0, 10, 20, 0, 10), life = c(75, 78, 81, 74, 79))', start: 'nested <- world |>\n  ', sol: 'nested <- world |>\n  nest(.by = land) |>\n  mutate(n = map_int(data, nrow))', tests: ['nested$land', 'nested$n', 'names(nested)'], must: ['nest', 'map_int'],
          hints: ['nest(.by = land) creates a column called data.', 'map_int(data, nrow)'], why: 'The list column is called data. map walks through it.',
          walk: ['`nest(.by = land)` leaves one row per land.', '`data` is a list of small tibbles.', '`map_int(data, nrow)` asks each one for its size.'],
          ask: [['What does nrow(data) give here, without map?', ['3 2', 'NULL', '5'], 1, 'data is a list, and a list has no rows. You have to go inside with map.'], ['How do you get the original table back?', ['unnest(data)', 'ungroup()', 'pivot_longer()'], 0, 'unnest is the reverse of nest.']],
        }),
        idea('broom: models as tables', 'A model is a messy list. broom makes it tidy.', {
          lang: 'r', code: 'model <- lm(life ~ year, data = world)\nmodel           # for people\ntidy(model)     # one row per coefficient\nglance(model)   # one row per model: r.squared, p.value\naugment(model)  # one row per data point: .fitted, .resid', data: 'library(broom)\nworld <- data.frame(year = c(1960, 1970, 1980, 1990), life = c(50, 55, 61, 64))',
          why: 'Then you can filter, join and plot results like any other data.', alt: 'coef(m) and summary(m) are fine for a single model.', hood: 'Remember: tidy for terms, glance for the whole model, augment for the points.',
        }),
        predict('models-p1', 'r', 'A line fitted to life ~ year starts in the year 0. What helps to read the intercept?', '', ['Use year - 1950 as x', 'Use more data', 'Remove the intercept'], 0, 'Then the intercept is the life expectancy in 1950, a real number instead of one from the Roman Empire.'),
        code('models-c2', 'r', 'Fit `life ~ year` per land and store in `slopes` a table with the columns land and slope (the estimate for year).', {
          setup: 'library(dplyr)\nlibrary(tidyr)\nlibrary(purrr)\nlibrary(broom)\nworld <- tibble(land = rep(c("LU", "PT"), each = 4), year = rep(c(0, 10, 20, 30), 2), life = c(75, 78, 80, 84, 70, 75, 81, 85))', start: 'slopes <- world |>\n  nest(.by = land) |>\n  ', sol: 'slopes <- world |>\n  nest(.by = land) |>\n  mutate(model = map(data, \\(d) lm(life ~ year, data = d)),\n         coefs = map(model, tidy)) |>\n  unnest(coefs) |>\n  filter(term == "year") |>\n  select(land, slope = estimate)', tests: ['slopes'], must: ['map', 'lm'],
          hints: ['map(data, \\(d) lm(life ~ year, data = d))', 'map(model, tidy), unnest, then filter(term == "year").'], why: 'Nest, map, tidy, unnest. Four steps, any number of models.', boss: true,
          walk: ['`map(data, \\(d) lm(...))` fits one model per row.', '`map(model, tidy)` turns each into a two-row table.', '`unnest(coefs)` spreads those rows out.', '`filter(term == "year")` keeps the slope. `select` renames it on the way.'],
          ask: [['R² is 0.17 for one country. What do you conclude?', ['Life expectancy did not change', 'A straight line describes it badly', 'The data is wrong'], 1, 'Maybe there was a war or an epidemic. Plot it before you judge.'], ['Which broom function gives you R²?', ['tidy', 'glance', 'augment'], 1, 'glance: one glance at the whole model.']],
        }),
      ],
      cards: [
        card('models-k1', 'broom: coefficients, whole model, data points', 'tidy, glance, augment'),
        card('models-k2', 'tidyr: one row per group with its data inside', 'nest(.by = group)'),
        card('models-k3', 'R: straight line of y on x', 'lm(y ~ x, data = df)'),
        oral('models-k4', 'Why keep models in a list column?', 'Each model stays in the same row as its data and its country. You can filter, sort and plot them together, with nothing to line up by hand.'),
      ],
    },
  ],
}
