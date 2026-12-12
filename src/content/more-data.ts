// Lessons that close the gaps between the first draft and the full course programme: data in R and Python.
import { card, code, idea, oral, predict, type Lesson } from './types'
import * as S from './scenes'

export const files: Lesson = {
  id: 'files', title: 'Files from real life', blurb: 'skip lines, many files, Excel', lang: 'r',
  steps: [
    idea('Files rarely start at line 1', 'Look at the raw text first. Then tell readr what to ignore.', {
      lang: 'r', code: 'read_lines("a.csv", n_max = 5)     # look first\nread_csv("a.csv", skip = 2)        # ignore two lines\nread_csv("a.csv", comment = "#")\nread_csv("a.csv", comment = "#", n_max = 1)     # a first taste\nread_csv("b.csv", col_names = c("id", "kg"))    # no header line\ndf <- read_csv("a.csv", comment = "#", col_select = c(id, kg))\nspec(df)                            # what was guessed', data: 'library(readr)\noptions(readr.show_col_types = FALSE)\nwriteLines(c("# made by the lab", "# 2026", "id,kg,note", "1,30,ok", "2,4,ok"), "a.csv")\nwriteLines(c("1,30", "2,4"), "b.csv")',
      why: 'Without the right skip, a comment turns into your column names.', alt: 'pandas: skiprows=, comment=, nrows=, names=, usecols=.',
      hood: 'read_csv: comma. read_csv2: semicolon with decimal comma, common in Europe. read_tsv: tab. read_delim: you choose, or it guesses.',
    }),
    predict('files-p1', 'r', 'A German file looks like this. Which function?', 'id;kg\n1;5,4\n2;6,1', ['read_csv', 'read_csv2', 'read_tsv'], 1, 'Semicolon between columns and a comma as decimal sign: read_csv2. In pandas: sep=";", decimal=",".', { still: true }),
    code('files-c1', 'r', 'Read `txt`. It has one comment line and no header. Name the columns `id`, `town`, `temp`, all with the right type, and "-99" means missing. Store in `df`.', {
      setup: 'library(readr)\ntxt <- I("# exported 2026-11-03\\n1,Lux,12.5\\n2,Metz,-99\\n3,Trier,11\\n")', start: 'df <- read_csv(txt,\n  ', sol: 'df <- read_csv(txt,\n  comment = "#",\n  col_names = c("id", "town", "temp"),\n  col_types = "icd",\n  na = "-99")', tests: ['names(df)', 'df$temp', 'df$town', 'class(df$id)'],
      walk: ['`comment = "#"` ignores the first line. `skip = 1` also works here.', '`col_names = c(...)` says: there is no header, use these names.', '`"icd"` is short for integer, character, double.', '`na = "-99"` turns the code number into NA.'],
      ask: [['What happens if you forget col_names?', ['R invents names', 'The first data row becomes the header'], 1, 'You lose a row and get a column called "Lux".'], ['Why is -99 as "missing" dangerous?', ['It looks like a real number and spoils the mean', 'It is not'], 0, 'Always look at min and max after reading.']],
      hints: ['comment = "#" and col_names = c(...)', 'col_types = "icd", na = "-99"'], why: 'Four settings in the code replace cleaning by hand, every time.',
    }),
    idea('Many files, one table', 'Give read_csv a vector of paths. It stacks them.', {
      lang: 'r', code: 'paths <- list.files("raw", pattern = "\\\\.csv$", full.names = TRUE)\nread_csv(paths, id = "file")      # id: which file was it?\n\n# different columns? read one by one, then bind\nmap(paths, read_csv) |> list_rbind()\n\nlibrary(readxl)\nxl <- readxl_example("datasets.xlsx")\nexcel_sheets(xl)\nread_excel(xl, sheet = 2, range = "A1:B4")', data: 'library(readr)\nlibrary(purrr)\noptions(readr.show_col_types = FALSE)\ndir.create("raw", showWarnings = FALSE)\nwriteLines(c("id,kg", "1,30"), "raw/jan.csv")\nwriteLines(c("id,kg", "2,4"), "raw/feb.csv")',
      why: 'File names often hold facts, such as the month. id = keeps them.', alt: 'pandas: pd.concat([pd.read_csv(p).assign(file=p) for p in paths]).',
      hood: 'Zip files and web addresses work too: read_csv("https://..."). haven reads SPSS, SAS and Stata. data.table::fread is the fast one for very large files.',
    }),
    code('files-c2', 'r', 'The folder `dir` holds sales_2025.csv and sales_2026.csv. Read all csv files into `all`, with a column `year` (a number) taken from the file name. Columns: year, shop, eur.', {
      setup: 'library(dplyr)\nlibrary(readr)\nlibrary(stringr)\ndir <- file.path(tempdir(), "sales")\ndir.create(dir, showWarnings = FALSE)\nwriteLines(c("shop,eur", "Aldo,10", "Bix,20"), file.path(dir, "sales_2025.csv"))\nwriteLines(c("shop,eur", "Aldo,12"), file.path(dir, "sales_2026.csv"))', start: 'paths <- list.files(dir, pattern = "csv$", full.names = TRUE)\nall <- ', sol: 'paths <- list.files(dir, pattern = "csv$", full.names = TRUE)\nall <- read_csv(paths, id = "file", show_col_types = FALSE) |>\n  mutate(year = as.numeric(str_extract(basename(file), "\\\\d{4}"))) |>\n  select(year, shop, eur)', tests: ['all'],
      walk: ['`list.files` gives both paths, sorted by name.', '`read_csv(paths, id = "file")` stacks them and remembers the source.', '`basename` drops the folders, so digits there cannot get in the way.', '`str_extract(..., "\\\\d{4}")` finds the year, and as.numeric makes it a number.'],
      ask: [['One file has an extra column. What does read_csv(paths) do?', ['Fills with NA', 'Stops with an error'], 1, 'Read with map() and combine with list_rbind(). That fills the gaps with NA.'], ['Why full.names = TRUE?', ['Otherwise you only get file names, without the folder', 'It is faster'], 0, 'R would look in the project folder and find nothing.']],
      hints: ['read_csv(paths, id = "file")', 'mutate(year = as.numeric(str_extract(basename(file), "\\\\d{4}")))'], why: 'Next year\'s file is picked up without changing the code.', boss: true,
    }),
  ],
  cards: [
    card('files-k1', 'readr: read several files and keep the file name', 'read_csv(paths, id = "file")'),
    card('files-k2', 'readr: file without a header line', 'read_csv(path, col_names = c("a", "b"))'),
    card('files-k3', 'R: second sheet of an Excel file, cells B3 to F40', 'readxl::read_excel(path, sheet = 2, range = "B3:F40")'),
    card('files-k6', 'R: read SPSS, SAS and Stata files', 'haven: read_sav, read_sas, read_dta'),
    card('files-k7', 'readr: "1,200 EUR" as a number, and a date with time', 'col_number() drops the extra signs. col_datetime("%d/%m/%Y %H:%M")'),
    card('files-k4', 'readr: what do the letters in col_types = "icdlD-" mean?', 'integer, character, double, logical, Date, skip'),
    oral('files-k5', 'Why set column types in code instead of trusting the guess?', 'The guess depends on the data in the file. One odd value changes the type and breaks later steps. Fixed types fail loudly at the moment of reading.'),
  ],
}

const shop = `library(dplyr)
sales <- tibble(
  shop = c("Aldo", "Aldo", "Aldo", "Bix", "Bix", "Cora"),
  day = c(1, 2, 3, 1, 2, 1),
  eur = c(50, 80, 80, 20, 45, NA),
  cups_s = c(3, 5, 4, 2, 1, 0),
  cups_l = c(1, 2, 6, 0, 3, 1)
)`

export const verbs2: Lesson = {
  id: 'verbs2', title: 'More dplyr moves', blurb: 'rank, slice, choose columns, compare rows', lang: 'r',
  steps: [
    idea('Choosing columns the clever way', 'tidyselect works in select, across, pivot and more.', {
      lang: 'r', code: 'select(df, id, starts_with("q_"), where(is.numeric))\nselect(df, -note); select(df, last_col())\nselect(df, num_range("wk", 1:2))\ncols <- c("id", "age")\nselect(df, any_of(cols))      # takes what is there\nselect(df, all_of(cols))      # error: age is missing\nrename(df, weight = kg)       # new = old\nrename_with(df, toupper, starts_with("q_"))   # with a function\nrelocate(df, note, .before = id)\nglimpse(df)', data: 'library(dplyr)\ndf <- tibble(id = 1:2, note = c("x", "y"), q_1 = 3:4, wk1 = 5:6, wk2 = 7:8, kg = c(4, 30))',
      why: 'all_of protects you from typos. any_of is for "if it exists".', alt: 'pandas: df[cols], df.filter(like="q_"), df.rename(columns={"kg": "weight"}).', hood: 'The order in select is the order in the result.',
    }),
    predict('verbs2-p1', 'r', 'Which one renames kg to weight?', '', ['rename(df, kg = weight)', 'rename(df, weight = kg)'], 1, 'New name = old name, as in mutate: the new thing stands on the left.'),
    code('verbs2-c1', 'r', 'From `sales`, keep rows with eur between 40 and 80 (use `between()`), rename eur to `income`, and keep shop, income and all cups columns, in that order. Store in `out`.', {
      setup: shop, start: 'out <- sales |>\n  ', sol: 'out <- sales |>\n  filter(between(eur, 40, 80)) |>\n  select(shop, income = eur, starts_with("cups"))', tests: ['out'], must: ['between'],
      walk: ['`between(eur, 40, 80)` includes both ends. The row with NA is dropped.', '`select(income = eur)` picks and renames in one step.', '`starts_with("cups")` takes both cups columns.'],
      ask: [['What is between(x, 40, 80) written out?', ['x >= 40 & x <= 80', 'x > 40 & x < 80'], 0, 'Both ends count.'], ['What does Python let you write instead?', ['40 <= x <= 80, or s.between(40, 80) in pandas', '40 & x & 80'], 0, 'Chained comparisons work for single values. For columns use between.']],
      hints: ['filter(between(eur, 40, 80))', 'You can rename inside select: income = eur.'], why: 'select can pick, order and rename at once.',
    }),
    idea('Top rows and ranks', 'Ties are where these differ.', {
      lang: 'r', code: 'slice_max(df, eur, n = 1, by = shop)   # keeps ties\nslice_min(df, eur, n = 3); slice_head(df, n = 2); slice_sample(df, n = 2)\n\nx <- c(80, 80, 50)    # highest first\nrow_number(desc(x))   # 1 2 3\nmin_rank(desc(x))     # 1 1 3   like in sports\ndense_rank(desc(x))   # 1 1 2', data: 'library(dplyr)\ndf <- tibble(shop = c("A", "A", "A", "B"), eur = c(9, 9, 2, 5))',
      why: 'Think about ties before they surprise you.', alt: 'pandas: nlargest(3, "eur"), and rank(method="min").', hood: 'with_ties = FALSE gives exactly n rows.',
    }),
    predict('verbs2-p2', 'r', 'Aldo has 80 twice. How many Aldo rows come back?', 'sales |> slice_max(eur, n = 1, by = shop)', ['1', '2'], 1, 'Both share first place. Use with_ties = FALSE for just one.', { data: 'library(dplyr)\nsales <- tibble(shop = c("Aldo", "Aldo", "Bea"), eur = c(80, 80, 50))' }),
    code('verbs2-c2', 'r', 'Per shop, ordered by day: add `change` (eur minus the day before) and `so_far` (running total of cups_s). Store in `out`.', {
      setup: shop, start: 'out <- sales |>\n  ', sol: 'out <- sales |>\n  arrange(shop, day) |>\n  mutate(change = eur - lag(eur), so_far = cumsum(cups_s), .by = shop)', tests: ['out$change', 'out$so_far', 'out$shop'], must: ['lag', '.by'],
      walk: ['`arrange` first. lag looks at the row above, whatever it is.', '`eur - lag(eur)` is NA on the first day of each shop.', '`cumsum` adds up from the top.', '`.by = shop` makes both start again for each shop.'],
      ask: [['What goes wrong without .by?', ['Bix day 1 is compared with Aldo day 3', 'Nothing'], 0, 'A number appears where NA belongs. Nobody warns you.'], ['Which function looks one row ahead?', ['lead', 'next'], 0, 'lag is back, lead is forward.']],
      hints: ['arrange(shop, day) first.', 'mutate(change = eur - lag(eur), ..., .by = shop)'], why: 'Sort, group, compare. All three are needed.',
    }),
    idea('Replacing values', 'Choose by how many rules you have.', {
      lang: 'r', code: 'if_else(c(2, 9, NA) > 5, "hi", "lo", missing = "?")   # two cases, checks types\nx <- c("f", "m", "n/a")\nreplace_values(x, "n/a" ~ NA)                  # swap a few, keep the rest\nrecode_values(x, "f" ~ "female", "m" ~ "male") # no match: NA\ncoalesce(c(1, NA), c(9, 8))                    # first one that is not NA\ntidyr::replace_na(c(1, NA), 0)\nna_if(c(5, -99), -99)                          # the reverse: value to NA', data: 'library(dplyr)',
      why: 'The short tool tells the reader what you are doing.', alt: 'A lookup table and left_join when there are many pairs.', hood: 'recode_values and replace_values need dplyr 1.2 or newer. Older code uses case_match and recode.',
    }),
    code('verbs2-c3', 'r', 'For each row of `sales`, add `cups` (small plus large) with `rowSums()` and `pick()`. Then build `r`: one row per shop with more than one known eur, with `r` = correlation of `cups` and `eur`.', {
      setup: shop, start: 'r <- sales |>\n  ', sol: 'r <- sales |>\n  mutate(cups = rowSums(pick(starts_with("cups")))) |>\n  filter(sum(!is.na(eur)) > 1, .by = shop) |>\n  summarise(r = cor(cups, eur), .by = shop)', tests: ['r'], must: ['rowSums', 'cor'],
      walk: ['`pick(starts_with("cups"))` hands both columns to rowSums as a small table.', '`filter(..., .by = shop)` keeps or drops whole groups. Cora has no known value.', '`cor(cups, eur)` gives one number per shop.', 'With only two points the correlation is always 1 or -1. So it says nothing for Bix.'],
      ask: [['Why is rowSums better than rowwise() here?', ['It handles all rows at once, so it is much faster', 'It gives other results'], 0, 'Keep rowwise() for functions that have no row version.'], ['Same means, same correlation. Are the data sets alike?', ['Yes', 'Not at all, plot them'], 1, 'The Datasaurus set has a dinosaur and a star with the same statistics.']],
      hints: ['rowSums(pick(starts_with("cups")))', 'filter(sum(!is.na(eur)) > 1, .by = shop) works on whole groups.'], why: 'filter with .by can throw out whole groups.', boss: true,
    }),
    idea('The other joins', 'And ways to stack tables.', {
      lang: 'r', scene: S.joins, code: 'full_join(a, b, join_by(id))       # everything from both\nright_join(a, b, join_by(id))      # all of b\ncross_join(a, b)                   # every pair\nleft_join(a, b, join_by(id, year)) # two keys\nleft_join(a, b, join_by(id), suffix = c("_old", "_new"))\nbind_rows(jan = a, feb = b, .id = "month")   # stack\nbind_cols(a, b)                    # side by side, no check!', data: 'library(dplyr)\na <- tibble(id = 1:2, year = 2026, eur = c(5, 6))\nb <- tibble(id = 2:3, year = 2026, eur = c(7, 8))',
      why: 'full_join shows gaps on both sides, good for checking.', alt: 'pandas: how="outer", "right", "cross".', hood: 'bind_cols matches by position, not by key. One sorted table, and the data is scrambled. Prefer a join.',
    }),
    predict('verbs2-p3', 'r', 'a has ids 1, 2. b has ids 2, 3. How many rows does full_join give?', '', ['2', '3', '4'], 1, '1 (only a), 2 (both), 3 (only b).'),
  ],
  cards: [
    card('verbs2-k1', 'dplyr: select columns named in the vector cols', 'select(all_of(cols))'),
    card('verbs2-k2', 'dplyr: top 3 rows by x, no ties', 'slice_max(x, n = 3, with_ties = FALSE)'),
    card('verbs2-k3', 'dplyr: ranks 1 1 3 or 1 1 2?', 'min_rank gives 1 1 3, dense_rank gives 1 1 2'),
    card('verbs2-k6', 'dplyr: mean of several columns per row, second value per group', 'rowMeans(pick(a:c)); nth(x, 2) inside summarise'),
    card('verbs2-k4', 'dplyr: first value that is not missing, from a or b', 'coalesce(a, b)'),
    card('verbs2-k5', 'dplyr: keep everything from both tables', 'full_join'),
  ],
}

const pen = `library(dplyr)
library(ggplot2)
birds <- tibble(
  kind = rep(c("Ada", "Bo"), each = 8),
  sex = rep(c("f", "m"), 8),
  mass = c(3300, 3700, 3400, 3900, 3500, 3800, 3600, 4100, 4600, 5200, 4700, 5400, 4800, 5500, 4500, 5800)
)`

export const statplots: Lesson = {
  id: 'statplots', title: 'Show the spread', blurb: 'histogram, boxplot, stats, guides, themes', lang: 'r',
  steps: [
    idea('One number, many values', 'First see the shape, then talk about the mean.', {
      lang: 'r', code: 'p + geom_histogram(binwidth = 250)   # try several widths\np + geom_density()                   # smooth version\np + geom_histogram(aes(y = after_stat(density)), binwidth = 250) + geom_density()\n\nq + geom_boxplot()                   # median, middle half, outliers\nq + geom_violin()                    # shape per group\nq + geom_jitter(width = 0.1)         # the raw points', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8),\n  mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))\np <- ggplot(birds, aes(mass))\nq <- ggplot(birds, aes(kind, mass))',
      why: 'Two humps in a histogram usually mean two groups.', alt: 'A boxplot hides two humps. Add the points or use a violin.',
      hood: 'Every geom has a stat. geom_bar uses stat_count, geom_histogram uses stat_bin. after_stat() lets you use what the stat computed.',
    }),
    predict('statplots-p1', 'r', 'You put geom_density over a histogram, but the curve is a flat line at the bottom. Why?', '', ['The histogram shows counts, the curve shows density', 'Too little data', 'Wrong colour'], 0, 'Density adds up to 1, counts go into the hundreds. Put aes(y = after_stat(density)) in the histogram.'),
    code('statplots-c1', 'r', 'Boxplots of mass per kind, filled by sex, with the raw points on top. Boxes of both sexes side by side. No outlier dots from the boxplot (`outlier.shape = NA`), because the points are already there. Store in `p`, then print it.', {
      setup: pen, start: 'p <- ', sol: 'p <- ggplot(birds, aes(x = kind, y = mass, fill = sex)) +\n  geom_boxplot(outlier.shape = NA) +\n  geom_point(position = position_jitterdodge(jitter.width = 0.1))\np', tests: ['p$layers[[1]] |> (\\(l) class(l$geom)[1])()', '.aes_of(p, "x")', '.aes_of(p, "y")', '.aes_of(p, "fill")', 'length(p$layers)'], must: ['outlier.shape'],
      walk: ['`fill = sex` splits each kind into two boxes. They stand side by side by default.', '`outlier.shape = NA` hides the extra dots.', '`position_jitterdodge` moves the points onto their own box.', 'The order counts: later layers are drawn on top.'],
      ask: [['What is the line in the middle of the box?', ['Mean', 'Median'], 1, 'The box holds the middle half of the values.'], ['When is a boxplot misleading?', ['With very few points or two humps', 'With many points'], 0, 'Five points in a box look more certain than they are.']],
      hints: ['fill = sex inside aes().', 'geom_point(position = position_jitterdodge())'], why: 'Summary plus raw data: the honest combination.',
    }),
        idea('Bars: stacked, side by side, as shares', 'position decides what happens when bars want the same spot.', {
          lang: 'r', code: 'p + geom_bar()                                    # stacked\np + geom_bar(position = "dodge")                  # side by side, uneven widths\np + geom_bar(position = position_dodge2(preserve = "single"))   # same width\np + geom_bar(position = "fill")                   # each bar is 100%\n\nggplot(birds, aes(kind, after_stat(count / sum(count)))) +\n  geom_bar() +\n  scale_y_continuous(labels = scales::label_percent())   # share of all\n\nggplot(birds, aes(y = "", fill = kind)) + geom_bar() + coord_polar()   # a pie', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), c(8, 5, 3)), sex = c(rep(c("f", "m"), 6), "f", "f", "f", "f"))\np <- ggplot(birds, aes(kind, fill = sex))', why: 'Stacked shows totals, dodge compares groups, fill compares shares.', alt: 'geom_col() when you already counted. It is geom_bar() with stat = "identity".', hood: 'geom_bar() counts first. after_stat() lets you use those counts. Angles in a pie are hard to compare, so bars are the better default.',
        }),
    idea('Facets in a grid, and their own data', 'facet_wrap for one variable, facet_grid for two.', {
      lang: 'r', code: 'p + facet_wrap(vars(kind), ncol = 2, scales = "free_y")\np + facet_grid(rows = vars(sex), cols = vars(kind))   # or sex ~ kind\n\nbest <- birds[birds$mass > 5000, ]\nggplot(birds, aes(bill, mass)) +\n  geom_point(colour = "grey80") +\n  geom_point(data = best, colour = "red")   # this layer has its own data', data: 'library(ggplot2)\nbirds <- data.frame(kind = rep(c("Ada", "Bo", "Cy"), each = 8), sex = c("f", "m"),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))\np <- ggplot(birds, aes(bill, mass)) + geom_point()',
      why: 'Grey for all, colour for the ones you talk about.', alt: 'annotate("text", x = 3, y = 5, label = "here") for a single note.', hood: 'A layer takes data and aes from ggplot() unless it has its own. inherit.aes = FALSE cuts the link.',
    }),
    code('statplots-c2', 'r', 'Histogram of mass with a bin width of 250, one panel per kind in rows and sex in columns, using `facet_grid()`. Store in `p`, then print it.', {
      setup: pen, start: 'p <- ', sol: 'p <- ggplot(birds, aes(x = mass)) +\n  geom_histogram(binwidth = 250) +\n  facet_grid(rows = vars(kind), cols = vars(sex))\np', tests: ['.geoms(p)', '.aes_of(p, "x")', 'p$layers[[1]]$stat_params$binwidth', 'names(p$facet$params$rows)', 'names(p$facet$params$cols)'],
      walk: ['Only x is mapped. The histogram counts y itself.', '`binwidth = 250` is in grams, like the data.', '`rows` and `cols` each take `vars(...)`.', 'All panels share the same axes, so you can compare them.'],
      ask: [['What does the warning about bins = 30 want from you?', ['Choose a bin width on purpose', 'Install a package'], 0, 'Too wide hides the shape, too narrow shows noise.'], ['Short form of rows = vars(a), cols = vars(b)?', ['a ~ b', 'a + b'], 0, 'Rows on the left, columns on the right.']],
      hints: ['geom_histogram(binwidth = 250)', 'facet_grid(rows = vars(kind), cols = vars(sex))'], why: 'A histogram needs only x. The stat does the counting.',
    }),
    idea('Fine control', 'Scales for the data, guides for the legend, theme for the rest.', {
      lang: 'r', code: 'p + scale_y_log10()                           # few giants, many small\np + scale_x_continuous(breaks = c(40, 50), expand = expansion(0))\np + scale_colour_brewer(palette = "Dark2")    # categories\np + scale_colour_manual(values = c(f = "tomato", m = "navy"))\np + guides(colour = guide_legend(order = 1, override.aes = list(size = 5)))\np + labs(caption = "Made up data") +\n  theme(plot.caption = element_text(face = "italic"),\n        panel.grid.minor = element_blank())', data: 'library(ggplot2)\nbirds <- data.frame(sex = c("f", "m"),\n  bill = c(36:43, 44:51, 45:52), mass = c(34:41, 33:40, 46:53) * 100 + c(0, 150, -100, 200))\np <- ggplot(birds, aes(bill, mass, colour = sex)) + geom_point()',
      why: 'element_text, element_line, element_rect, and element_blank() to remove it.', alt: 'theme_set(theme_minimal()) once at the top for all plots.', hood: 'Pies are hard to read: we compare angles badly. Sorted bars nearly always win.',
    }),
    predict('statplots-p2', 'r', 'You want to remove the small grid lines. Which one?', '', ['theme(panel.grid.minor = NULL)', 'theme(panel.grid.minor = element_blank())', 'theme(panel.grid.minor = 0)'], 1, 'element_blank() means: draw nothing here.'),
    code('statplots-c3', 'r', 'Rebuild this look from `base`: own colours f = "orange", m = "purple"; y axis with a log scale; caption "Made up data" in italics; no legend title; `theme_classic()`. Store in `p`, then print it.', {
      setup: pen + '\nbase <- ggplot(birds, aes(kind, mass, colour = sex)) + geom_point()', start: 'p <- base +\n  ', sol: 'p <- base +\n  scale_colour_manual(values = c(f = "orange", m = "purple")) +\n  scale_y_log10() +\n  labs(caption = "Made up data", colour = NULL) +\n  theme_classic() +\n  theme(plot.caption = element_text(face = "italic"))\np', tests: ['p$labels$caption', 'sort(unique(layer_data(p, 1)$colour))', 'p$theme$plot.caption$face', 'round(diff(layer_data(p, 1)$y[1:2]), 4)', 'is.null(p$labels$colour) || inherits(p$labels$colour, "waiver")'],
      walk: ['`scale_colour_manual` with a named vector ties each colour to its value.', '`scale_y_log10()` changes the axis, the data stays.', '`labs(colour = NULL)` removes the legend title.', '`theme_classic()` first, then your own `theme()`.'],
      ask: [['What does equal distance mean on a log axis?', ['Equal difference', 'Equal factor'], 1, '10 to 100 is as far as 100 to 1000. Good for growth and money.'], ['Why a named vector for the colours?', ['Each value keeps its colour, even if the order changes', 'It is required'], 0, 'Without names, colours follow the order of the levels.']],
      hints: ['scale_colour_manual(values = c(f = "orange", m = "purple"))', 'theme(plot.caption = element_text(face = "italic")) comes last.'], why: 'To rebuild a plot: geoms, scales, labels, theme. Go through them in that order.', boss: true,
    }),
  ],
  cards: [
    card('statplots-k1', 'ggplot: histogram and density on the same scale', 'geom_histogram(aes(y = after_stat(density))) + geom_density()'),
    card('statplots-k2', 'ggplot: panels by two variables', 'facet_grid(rows = vars(a), cols = vars(b))'),
    card('statplots-k3', 'ggplot: remove a theme element', 'element_blank()'),
    card('statplots-k7', 'ggplot: draw only the data, no axes', 'theme_void()'),
    card('statplots-k8', 'ggplot: geom_line vs geom_path', 'geom_line connects in order of x. geom_path connects in order of the rows, good for a walk on a map.'),
    card('statplots-k4', 'ggplot: your own colours per category', 'scale_colour_manual(values = c(a = "red", b = "navy"))'),
    card('statplots-k5', 'What are the parts of a ggplot layer?', 'Data, mapping, geom, stat, position'),
    oral('statplots-k6', 'What does a boxplot show, and what does it hide?', 'Median, the middle half, the rough range, and outliers. It hides how many points there are and whether the data has two humps. So I add the points or use a violin.'),
  ],
}

const gap = `library(dplyr)
library(tidyr)
library(purrr)
library(broom)
library(ggplot2)
library(forcats)
world <- tibble(
  land = rep(c("Aro", "Bel", "Cis", "Dun"), each = 5),
  part = rep(c("North", "South"), each = 10),
  year = rep(seq(1960, 2000, 10), 4),
  life = c(60, 63, 66, 69, 72, 55, 58, 62, 64, 68, 45, 52, 49, 41, 47, 50, 54, 53, 58, 60),
  pop = rep(c(5, 60, 12, 30), each = 5)
)`

export const gapminder: Lesson = {
  id: 'gapminder', title: 'Case: one model per country', blurb: 'snake plot, worst fits, bubble plot', lang: 'r',
  steps: [
    idea('The whole route', 'From a long table to one picture of all models.', {
      lang: 'r', scene: S.nest, code: 'world |>\n  nest(.by = c(land, part)) |>\n  mutate(\n    model = map(data, \\(d) lm(life ~ I(year - 1960), data = d)),\n    glance = map(model, glance),\n    rsq = map_dbl(glance, "r.squared"))   # a name picks that element', data: 'library(dplyr)\nlibrary(tidyr)\nlibrary(purrr)\nlibrary(broom)\nworld <- tibble(land = rep(c("A", "B", "C"), each = 4), part = rep(c("North", "North", "South"), each = 4),\n  year = rep(c(1960, 1970, 1980, 1990), 3), life = c(50, 55, 61, 64, 40, 52, 45, 47, 60, 61, 64, 65))',
      why: 'One row per country. Data, model and result travel together.', alt: 'world |> split(~land) |> map(\\(d) lm(...)) gives a plain named list.',
      hood: 'map returns a list. map_dbl, map_int, map_chr, map_lgl return vectors and complain if something else comes out.',
    }),
    predict('gapminder-p1', 'r', 'What does map_dbl(glances, "r.squared") do?', '', ['Looks for a function called r.squared', 'Takes the element r.squared from each one', 'Error'], 1, 'A text instead of a function means: pull out the element with this name.'),
    code('gapminder-c1', 'r', 'Warm-up without nest: split `world` by land, then get for each the number of years in which `life` went down compared with the row before. Store in `drops` a named whole-number vector.', {
      setup: gap, start: 'drops <- world |>\n  split(~land) |>\n  ', sol: 'drops <- world |>\n  split(~land) |>\n  map_int(\\(d) sum(diff(d$life) < 0))', tests: ['drops', 'names(drops)'], must: ['map_int'],
      walk: ['`split(~land)` gives a list of four small tables, with names.', '`diff(d$life)` is the change from row to row.', '`< 0` marks the drops, `sum` counts them.', '`map_int` collects one whole number per country.'],
      ask: [['What does plain map() return here?', ['A list with 4 numbers', 'The same vector'], 0, 'You would need unlist. The typed version says what you expect.'], ['Where are the names from?', ['split takes them from land', 'map invents them'], 0, 'And map keeps the names of its input.']],
      hints: ['diff(x) gives the change between neighbours.', 'map_int(\\(d) sum(diff(d$life) < 0))'], why: 'split, then map: the quick way when you only need one number.',
    }),
    code('gapminder-c2', 'r', 'Fit `life ~ year` per land and build `fits` with the columns land, part and rsq (R²). Then store in `worst` the name of the land with the lowest R².', {
      setup: gap, start: 'fits <- world |>\n  \nworst <- ', sol: 'fits <- world |>\n  nest(.by = c(land, part)) |>\n  mutate(model = map(data, \\(d) lm(life ~ year, data = d)),\n         rsq = map_dbl(model, \\(m) glance(m)$r.squared)) |>\n  select(land, part, rsq)\nworst <- fits |> slice_min(rsq, n = 1) |> pull(land)', tests: ['fits', 'worst'], must: ['nest', 'slice_min'],
      walk: ['`nest(.by = c(land, part))` keeps both columns outside.', '`map` fits a line for each small table.', '`glance(m)$r.squared` is one number, so `map_dbl`.', '`slice_min` finds the lowest, `pull` takes the name out.'],
      ask: [['What does R² = 0.95 mean?', ['The line explains 95% of the variation', '95% of points are on the line'], 0, 'It says how well a line describes the data. Not whether the cause is right.'], ['summary(m)$r.squared or glance(m)$r.squared?', ['Same number', 'Different numbers'], 0, 'glance is handy when you want several values as a table.']],
      hints: ['nest(.by = c(land, part)), then map and map_dbl.', 'slice_min(rsq, n = 1) |> pull(land)'], why: 'Keep part outside the nest, because you need it for the colour later.',
    }),
    idea('The snake plot', 'Sort by value, plot as points, colour by group.', {
      lang: 'r', code: 'fits |>\n  ggplot(aes(x = rsq, y = fct_reorder(land, rsq), colour = part)) +\n  geom_point(size = 3)\n\n# then look at the worst ones\nworld |>\n  semi_join(slice_min(fits, rsq, n = 1), join_by(land)) |>\n  ggplot(aes(year, life)) + geom_line() + facet_wrap(vars(land))', data: 'library(dplyr)\nlibrary(forcats)\nlibrary(ggplot2)\nworld <- tibble(land = rep(c("A", "B", "C"), each = 4), year = rep(c(1960, 1970, 1980, 1990), 3),\n  life = c(50, 55, 61, 64, 40, 52, 45, 47, 60, 61, 64, 65))\nfits <- tibble(land = c("A", "B", "C"), part = c("North", "North", "South"), rsq = c(0.985, 0.132, 0.953))',
      why: 'You see at once where a straight line fails, and in which region.', alt: 'A histogram of R² if names do not matter.', hood: 'A bad fit is a lead, not a mistake. In real data, wars and epidemics show up here.',
    }),
    code('gapminder-c3', 'r', 'From `fits`, draw the snake plot: rsq on x, land on y sorted by rsq, coloured by part, points. Store in `p`, then print it.', {
      setup: gap + '\nfits <- tibble(land = c("Aro", "Bel", "Cis", "Dun"), part = c("North", "North", "South", "South"), rsq = c(0.99, 0.98, 0.03, 0.88))', start: 'p <- fits |>\n  ', sol: 'p <- fits |>\n  ggplot(aes(x = rsq, y = fct_reorder(land, rsq), colour = part)) +\n  geom_point()\np', tests: ['.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "colour")', 'levels(rlang::eval_tidy(p$mapping$y, p$data))'], must: ['fct_reorder'],
      walk: ['The pipe brings the data into ggplot. From there on it is +.', '`fct_reorder(land, rsq)` sorts the names by their R².', '`colour = part` shows whether bad fits come from one region.'],
      ask: [['What happens if you use |> instead of + after ggplot()?', ['The same', 'An error with a hint'], 1, 'A classic. Pipes move data, + adds layers.'], ['142 countries on the y axis. What do you do with the names?', ['theme(axis.text.y = element_blank())', 'Smaller screen'], 0, 'The shape of the snake is the message. Label only the few that matter.']],
      hints: ['y = fct_reorder(land, rsq)', 'colour = part inside aes()'], why: 'Order turns a cloud into a line you can read.',
    }),
    code('gapminder-c4', 'r', 'One picture of all models. Build `coefs` with one row per land: `start` (life in 1960) and `slope` (per year). Then plot slope against start as points, with size = pop and `scale_size_area()`. Store the plot in `p`, then print it.', {
      setup: gap, start: 'coefs <- world |>\n  nest(.by = c(land, part, pop)) |>\n  \np <- ', sol: 'coefs <- world |>\n  nest(.by = c(land, part, pop)) |>\n  mutate(coef = map(data, \\(d) tidy(lm(life ~ I(year - 1960), data = d)))) |>\n  unnest(coef) |>\n  select(land, part, pop, term, estimate) |>\n  pivot_wider(names_from = term, values_from = estimate) |>\n  rename(start = `(Intercept)`, slope = `I(year - 1960)`)\np <- ggplot(coefs, aes(x = start, y = slope, size = pop, colour = part)) +\n  geom_point() +\n  scale_size_area()\np', tests: ['coefs$start', 'coefs$slope', '.geoms(p)', '.aes_of(p, "x")', '.aes_of(p, "y")', '.aes_of(p, "size")'], must: ['scale_size_area'],
      walk: ['`I(year - 1960)` makes 1960 the zero point, so the intercept has a meaning.', '`tidy` gives two rows per land: intercept and slope.', '`pivot_wider` puts them side by side.', '`scale_size_area()` makes the area fit the number, and 0 gets size 0.'],
      ask: [['Why the I() around year - 1960?', ['In a formula, minus means "leave out a term"', 'For speed'], 0, 'I() says: calculate this, do not read it as a formula.'], ['High start, small slope. What does it tell you?', ['Was already doing well, so there was less to gain', 'Bad data'], 0, 'Points often fall from top left to bottom right: the others catch up.']],
      hints: ['lm(life ~ I(year - 1960)), then tidy, unnest, pivot_wider.', 'The new columns are called `(Intercept)` and `I(year - 1960)`. Rename them with backticks.'], why: 'Twenty rows became four points. That is what a good summary does.', boss: true,
    }),
  ],
  cards: [
    card('gapminder-k1', 'purrr: take element "p.value" from each item as a number', 'map_dbl(xs, "p.value")'),
    card('gapminder-k2', 'R: split a table by land and run a function on each', 'df |> split(~land) |> map(f)'),
    card('gapminder-k3', 'ggplot: bubble size that fits the value', 'aes(size = pop) + scale_size_area()'),
    card('gapminder-k4', 'R formula: use year minus 1960 as x', 'y ~ I(year - 1960)'),
    card('gapminder-k5', 'How do you animate a ggplot over the years?', 'library(gganimate): add transition_time(year), then animate() and anim_save()'),
    oral('gapminder-k6', 'Explain the route from raw data to the snake plot.', 'Nest per country, fit a line to each with map, take R² with glance and map_dbl, then plot R² against countries sorted with fct_reorder. Then I look at the raw lines of the worst ones.'),
  ],
}

export const linalg: Lesson = {
  id: 'linalg', title: 'Build arrays, do matrix maths', blurb: 'dtype, random, stack, @, inverse, eigen', lang: 'py',
  steps: [
    idea('Arrays from nothing', 'You choose the shape, the content and the number type.', {
      lang: 'py', code: 'np.zeros((2, 3)); np.ones(4); np.full((2, 2), 7); np.eye(3)\nnp.arange(0, 10, 2)          # step 2, end not included\nnp.linspace(0, 1, 5)         # 5 points, end included\nnp.zeros_like(np.eye(2))     # same shape as another array\n\nrng = np.random.default_rng(42)      # seed: same numbers each time\nrng.integers(1, 7, size=10)          # 7 is not included\nrng.normal(0, 1, size=(3, 2)); rng.random(3); rng.choice([10, 20, 30])', data: 'import numpy as np',
      why: 'Big data: int8 needs an eighth of the memory of int64.', alt: 'np.empty is fastest, but holds rubbish until you fill it.',
      hood: 'An array has one type. np.array([1, 2.5]) makes both floats. An int8 that goes over 127 starts again at -128.',
    }),
        idea('The type decides what fits', 'One array has one type. NumPy picks the widest, or the one you name.', {
          lang: 'py', code: 'np.array([1, 2.5]).dtype       # float64: the whole array follows the widest type\nnp.array([1, True]); np.array([1, "a"])\n\nnp.iinfo(np.int8).max          # 127\na = np.array([100, 127], dtype=np.int8)\na + a                          # rolls over. No error!\na.astype(np.int16) + a         # upcast: wide enough\na.nbytes, a.astype(np.int64).nbytes   # 8 times the memory\n\nx = np.array([1, 2, 3])\nx[0] = 9.7                     # cut to 9 without a word', data: 'import numpy as np', why: 'Small types save memory, but numbers that do not fit turn into nonsense.', alt: 'pandas gives each column its own type. Python\'s own whole numbers never overflow.', hood: 'int8 has 8 bits, so 256 different values: -128 to 127. uint8 goes from 0 to 255, which is how pictures are stored.',
        }),
    predict('linalg-p1', 'py', 'What does this print?', 'a = np.array([120, 10], dtype=np.int8)\nprint(a + a)', ['[240 20]', '[-16 20]', 'Error'], 1, '240 does not fit into int8, so it wraps around: 240 - 256 = -16. Inside arrays you get no warning.', { data: 'import numpy as np' }),
    code('linalg-c1', 'py', 'Simulate 1,000 rolls of two dice with `rng`: shape (1000, 2), in one call. Then store in `counts` how often each sum appears, from 2 to 12, with `np.unique(..., return_counts=True)`. Keep only the counts.', {
      setup: 'import numpy as np', start: 'rng = np.random.default_rng(1)\nrolls = \ncounts = ', sol: 'rng = np.random.default_rng(1)\nrolls = rng.integers(1, 7, size=(1000, 2))\ncounts = np.unique(rolls.sum(axis=1), return_counts=True)[1]', tests: ['rolls.shape', 'counts'], ban: ['for '],
      walk: ['`integers(1, 7)`: the 7 is never drawn.', '`size=(1000, 2)` gives both dice at once.', '`sum(axis=1)` adds up each pair.', '`np.unique(..., return_counts=True)` returns values and counts. `[1]` takes the counts.'],
      ask: [['Is rng.integers(2, 13, size=1000) the same thing?', ['Yes', 'No, then 2 and 7 are equally likely'], 1, 'With two dice, 7 comes up most. Same range, different distribution.'], ['Why set a seed?', ['So others get exactly your numbers', 'For better randomness'], 0, 'Random, but repeatable.']],
      hints: ['rng.integers(1, 7, size=(1000, 2))', 'Sum along axis=1, then np.unique with return_counts=True.'], why: 'A thousand experiments in one line.',
    }),
    idea('Reshape and stack', 'Same numbers, new shape.', {
      lang: 'py', code: 'a = np.arange(6).reshape(2, -1)   # -1: work it out yourself\nb = a * 10\na.ravel(); a.T\na[..., 0]                # ... stands for all the other axes\nnp.vstack([a, b])        # one above the other\nnp.hstack([a, b])        # side by side\nnp.concatenate([a, b], axis=0)\nnp.column_stack([[1, 2], [3, 4]])  # two 1D arrays to two columns\nnp.cumsum(a, axis=0); np.add.reduce(a, axis=0)', data: 'import numpy as np',
      why: 'Images are arrays too: (height, width, colours). img[..., 0] is the red part.', alt: 'np.add.reduce is what np.sum does inside. Every ufunc has it.', hood: 'reshape does not copy. It is a new view of the same memory.',
    }),
    code('linalg-c2', 'py', '`img` is a small image, 0 is white and 1 is ink. Find the first and last **column** with ink, and cut the image there. Store in `crop`.', {
      setup: 'import numpy as np\nimg = np.array([[0, 0, 1, 0, 0, 0],\n                [0, 0, 1, 1, 0, 0],\n                [0, 0, 0, 0, 1, 0]])', start: 'ink = \ncrop = ', sol: 'ink = np.flatnonzero(img.sum(axis=0) > 0)\ncrop = img[:, ink[0]:ink[-1] + 1]', tests: ['crop'], ban: ['for '],
      walk: ['`img.sum(axis=0)` is the ink per column.', '`> 0` asks: is there any?', '`np.flatnonzero` gives the positions of True: 2, 3, 4.', 'The slice needs + 1, because its end is not included.'],
      ask: [['Why not simply img[:, ink]?', ['An empty column between two letters would be lost', 'Error'], 0, 'Here it gives the same result. With a gap, the picture would be squeezed.'], ['How do you get empty rows instead?', ['axis=1', 'axis=0 and .T twice'], 0, 'Then the columns vanish, and one value per row is left.']],
      hints: ['Ink per column: sum along axis=0.', 'np.flatnonzero(mask) gives positions. Do not forget + 1.'], why: 'Squash one axis, find the borders, slice.',
    }),
    idea('Linear algebra', '@ is matrix multiplication. * is cell by cell.', {
      lang: 'py', code: 'A = np.array([[2.0, 1.0], [1.0, 3.0]])\nb = np.array([3.0, 5.0])\nA @ A                    # (n, k) @ (k, m) gives (n, m)\nA * A                    # cell by cell, something else\nnp.linalg.det(A)         # 0 means: no inverse\nnp.linalg.inv(A)\nnp.linalg.solve(A, b)    # solves A x = b, better than inv(A) @ b\nvals, vecs = np.linalg.eig(A)\nnp.outer([1, 2], [3, 4]) # every pair multiplied\nnp.diag(A); np.fill_diagonal(A, 0)', data: 'import numpy as np',
      why: 'Regression, PCA and neural networks are mostly this.', alt: 'R: %*%, t(A), solve(A), det(A), eigen(A).', hood: 'An eigenvector only gets longer or shorter under A, never turned. The eigenvalue says by how much.',
    }),
    predict('linalg-p2', 'py', 'A has shape (3, 2), B has shape (2, 4). What is the shape of A @ B?', '', ['(3, 4)', '(2, 2)', 'Error'], 0, 'The inner numbers must match (2 and 2) and disappear. The outer ones stay.'),
    code('linalg-c3', 'py', 'Two teas and one bun cost 8. One tea and three buns cost 9. Find the prices with `np.linalg.solve`. Store them in `price` as [tea, bun].', {
      setup: 'import numpy as np', start: 'A = \nb = \nprice = ', sol: 'A = np.array([[2, 1], [1, 3]])\nb = np.array([8, 9])\nprice = np.linalg.solve(A, b)', tests: ['price'], must: ['solve'],
      walk: ['Each row of A is one shopping trip: numbers of tea and bun.', 'b holds what was paid.', '`solve(A, b)` finds x with A @ x = b.', 'Check: A @ price gives 8 and 9 again.'],
      ask: [['When is there no unique solution?', ['When det(A) is 0', 'When b holds 0'], 0, 'For example if the second trip is just double the first. You learn nothing new.'], ['Why not inv(A) @ b?', ['It is slower and less exact', 'It is wrong'], 0, 'solve avoids computing the whole inverse.']],
      hints: ['One row per purchase: [[2, 1], [1, 3]].', 'np.linalg.solve(A, b)'], why: 'Rows are equations, columns are unknowns.',
    }),
    code('linalg-c4', 'py', '`S` holds how similar 4 songs are. Without the diagonal, and counting each pair once, store in `top` the positions (row, column) of the most similar pair as a tuple, and in `avg` the mean over all pairs.', {
      setup: 'import numpy as np\nS = np.array([[1, .2, .9, .1], [.2, 1, .3, .4], [.9, .3, 1, .5], [.1, .4, .5, 1]])', start: 'i, j = np.triu_indices(4, k=1)\n', sol: 'i, j = np.triu_indices(4, k=1)\npairs = S[i, j]\nbest = pairs.argmax()\ntop = (int(i[best]), int(j[best]))\navg = pairs.mean()', tests: ['tuple(int(v) for v in top)', 'avg'], ban: ['for '],
      walk: ['`triu_indices(4, k=1)` gives the cells above the diagonal: 6 pairs.', '`S[i, j]` picks these six values with fancy indexing.', '`argmax` finds the place within the six.', '`i[best], j[best]` translates it back to row and column.'],
      ask: [['What does k=1 change?', ['The diagonal is left out', 'It starts in row 1'], 0, 'With k=0, each song would be compared with itself.'], ['S.argmax() on the whole matrix gives 0. How do you turn a flat position into row and column?', ['np.unravel_index(pos, S.shape)', 'divmod is wrong here'], 0, 'divmod(pos, number of columns) does the same for 2D.']],
      hints: ['S[i, j] gives one value per pair.', 'argmax gives the place in pairs. Use it on i and j.'], why: 'The matrix is symmetric, so half of it is enough.', boss: true,
    }),
  ],
  cards: [
    card('linalg-k1', 'NumPy: * vs @', '* multiplies cell by cell, @ is matrix multiplication'),
    card('linalg-k2', 'R: matrix product, transpose, inverse', 'A %*% B, t(A), solve(A)'),
    card('linalg-k3', 'NumPy: arange vs linspace', 'arange(start, stop, step) leaves out the end. linspace(start, stop, count) includes it.'),
    card('linalg-k7', 'NumPy: are two float arrays equal?', 'np.allclose(a, b). Use np.array_equal only for exact values.'),
    card('linalg-k8', 'Python: read an image as an array and show it', 'img = plt.imread("a.png"); plt.imshow(img, cmap="gray")'),
    card('linalg-k4', 'NumPy: reproducible random numbers', 'rng = np.random.default_rng(42), then rng.integers(...), rng.normal(...)'),
    card('linalg-k5', 'NumPy: each pair of a symmetric matrix once', 'i, j = np.triu_indices(n, k=1); S[i, j]'),
    oral('linalg-k6', 'Why does the dtype matter?', 'It decides memory, range and precision. Small types save space, but wrap around without warning when a value is too large. Text in an array makes everything text.'),
        card('linalg-k9', 'NumPy: np.int8(127) plus 1', '-128. The type is full and rolls over. Use a wider type, such as int16.'),
      ],
}

export const index: Lesson = {
  id: 'index', title: 'The index', blurb: 'alignment, MultiIndex, stack, apply', lang: 'py',
  steps: [
    idea('A Series is values with labels', 'Like an array and a dict in one.', {
      lang: 'py', code: 's = pd.Series([3, 5], index=["a", "b"], name="qty")\ns["a"]; s.iloc[0]\n"a" in s, 3 in s           # in looks at labels!\ns.index; s.to_numpy()\ns.index.is_unique\n\ndf.set_index("name")\ndf.rename(columns={"kg": "weight"}); df.drop(columns=["note"])\ns.reindex(["a", "b", "z"])         # new label z gets NaN', data: 'import pandas as pd\ndf = pd.DataFrame({"name": ["Rex", "Mio"], "kg": [30, 4], "note": ["ok", "ok"]})',
      why: 'Labels travel with the values when you sort or filter.', alt: 'dplyr has no index. There, a key is a normal column.', hood: 'An Index cannot be changed in place, so it can be shared safely.',
    }),
        idea('Maths lines up by label', 'pandas adds what has the same label, not what has the same position.', {
          lang: 'py', code: 'a = pd.Series({"x": 1, "y": 2})\nb = pd.Series({"y": 10, "z": 20})\na + b                      # only y is in both. The rest: NaN\na.add(b, fill_value=0)     # missing counts as 0\na.to_numpy() + b.to_numpy()   # by position, labels ignored\na.rdiv(1)                  # 1 / a\n\ndf - df.iloc[0]            # each row minus the first one\ndf.sub(df["tea"], axis=0)  # each column minus the tea column', data: 'import pandas as pd\ndf = pd.DataFrame({"tea": [1, 2], "oats": [5, 9]}, index=["jan", "feb"])', why: 'Tables in a different order still add up correctly. But unexpected NaN often means: the labels differ.', alt: 'add, sub, mul and div are methods for + - * /. They take fill_value and axis.', hood: 'R works by position and recycles. Here the result holds every label from both sides.',
        }),
    predict('index-p1', 'py', 'What is the result?', 'a = pd.Series([1, 2], index=["x", "y"])\nb = pd.Series([10, 20], index=["y", "z"])\nprint(a + b)', ['x 11, y 22', 'x NaN, y 12, z NaN', 'Error'], 1, 'pandas matches labels, not positions. Only y is on both sides. Use a.add(b, fill_value=0) to keep the others.', { data: 'import pandas as pd' }),
    code('index-c1', 'py', 'Add the stock of two shops. An item that only one shop has should keep its number. Store in `total` as whole numbers, highest first.', {
      setup: 'import pandas as pd\nnorth = pd.Series({"tea": 4, "bun": 7})\nsouth = pd.Series({"bun": 2, "jam": 5})', start: 'total = ', sol: 'total = north.add(south, fill_value=0).astype(int).sort_values(ascending=False)', tests: ['total'],
      walk: ['`north + south` would give NaN for tea and jam.', '`.add(south, fill_value=0)` treats a missing side as 0.', 'The result is float, because pandas had to prepare for NaN. `astype(int)` turns it back.', '`sort_values` keeps the labels attached.'],
      ask: [['Why does a whole-number column become 4.0 after a merge?', ['NaN is a float, so the column changes type', 'Rounding'], 0, 'Use the dtype "Int64", with a capital I, for whole numbers with gaps.'], ['df - df.mean() subtracts what?', ['Each column\'s own mean', 'One overall mean'], 0, 'The labels of the means match the column names.']],
      hints: ['There is a method for + with an option: .add(...)', 'fill_value=0'], why: 'Alignment protects you from mixing up rows, and fill_value decides about gaps.',
    }),
    idea('Two levels', 'Grouping by two columns gives an index with two levels.', {
      lang: 'py', scene: S.wider, code: 'g = df.groupby(["shop", "year"])["eur"].sum()\ng.loc["Aldo"]              # all years of Aldo\ng.loc[("Aldo", 2026)]      # one value\ng.unstack()                # inner level to columns\ng.unstack(level=0)         # outer level instead\ng.unstack().stack()        # back again\ng.swaplevel().sort_index()\ng.reset_index()', data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["Aldo", "Aldo", "Bea", "Bea"], "year": [2025, 2026, 2025, 2026], "eur": [5, 7, 3, 4]})',
      why: 'unstack turns a long result into a readable table.', alt: 'pivot_table does group and unstack in one go.', hood: 'stack moves columns down into the index, unstack moves the index up into columns.',
    }),
    code('index-c2', 'py', 'Mean tip per `day` and `time`, with day as rows and time as columns, 0 where there is no data. Use groupby and `unstack`. Store in `tab`. Then store in `fri` the value for Fri at Dinner.', {
      setup: 'import pandas as pd\ntips = pd.DataFrame({"day": ["Fri", "Fri", "Sat", "Sat", "Fri"], "time": ["Lunch", "Dinner", "Dinner", "Dinner", "Dinner"], "tip": [2.0, 3.0, 4.0, 2.0, 5.0]})', start: 'tab = \nfri = ', sol: 'tab = tips.groupby(["day", "time"])["tip"].mean().unstack(fill_value=0)\nfri = tab.loc["Fri", "Dinner"]', tests: ['tab', 'float(fri)'], must: ['unstack'],
      walk: ['`groupby([...]).mean()` gives a Series with two index levels.', '`unstack()` lifts the inner level, time, to the columns.', '`fill_value=0` fills Sat Lunch.', '`tab.loc[row, column]` reads one cell.'],
      ask: [['Is 0 honest for "no lunch on Saturday"?', ['Yes', 'No, NaN would say "no data"'], 1, 'A mean of nothing is not 0. For counts and sums, 0 is right.'], ['How do you flatten the result for plotting?', ['tab.stack().reset_index()', 'tab.ravel()'], 0, 'Or never unstack it. Long is what plots want.']],
      hints: ['groupby(["day", "time"])["tip"].mean()', '.unstack(fill_value=0)'], why: 'The last group key becomes the columns.',
    }),
    idea('apply, and quick looks', 'apply runs your function per column, or per row.', {
      lang: 'py', code: 'df[["a", "b"]].apply(lambda c: c.max() - c.min())   # per column\ndf.apply(lambda r: r["a"] * r["b"], axis=1)    # per row, slow\ndf["a"] * df["b"]                              # the same, fast\ndf.describe(); df["a"].nunique(); df["a"].unique()\ndf.isna().sum(); df.nsmallest(2, "a")\ncodes, names = pd.factorize(df["shop"])         # text to 0, 1, 2\ndf.to_csv("out.csv", index=False)\nprint(open("out.csv").read())', data: 'import pandas as pd\ndf = pd.DataFrame({"shop": ["x", "y", "x"], "a": [1, 2, 5], "b": [10, 20, 30]})',
      why: 'Only use apply with axis=1 when there is no column version.', alt: 'df["a"] * df["b"] is much faster than the second line.', hood: 'factorize numbers the values in order of appearance. Useful to build a matrix.',
    }),
    predict('index-p2', 'py', 'What does df.apply(f, axis=1) hand to f?', '', ['One column at a time', 'One row at a time'], 1, 'Like in NumPy, axis=1 runs along the columns, so you get one row at a time.'),
    code('index-c3', 'py', 'Lowest and highest mark per student are dropped, then the mean of the rest counts. `marks` has one row per student. Store the Series in `final`, rounded to 1 digit.', {
      setup: 'import pandas as pd\nmarks = pd.DataFrame({"t1": [12, 18], "t2": [15, 9], "t3": [20, 14], "t4": [11, 16]}, index=["Ana", "Ben"])', start: 'final = ', sol: 'final = ((marks.sum(axis=1) - marks.max(axis=1) - marks.min(axis=1)) / (marks.shape[1] - 2)).round(1)', tests: ['final'],
      walk: ['Sum, max and min with `axis=1` each give one value per student.', 'Subtract the two extremes from the sum.', 'Divide by the number of marks that are left.', 'All three Series share the index Ana, Ben, so they line up.'],
      ask: [['Which version with apply gives the same?', ['marks.apply(lambda r: r.sort_values().iloc[1:-1].mean(), axis=1)', 'marks.apply(sorted)'], 0, 'Easier to read, slower on big tables. Both are fine in an exam.'], ['What does marks.mean() give, without axis?', ['One per student', 'One per test'], 1, 'The default is axis=0: the rows vanish.']],
      hints: ['sum - max - min, all with axis=1.', 'Or apply with axis=1: sort the row and cut off both ends.'], why: 'Think in whole columns first, use apply second.',
    }),
    code('index-c4', 'py', 'Build a True/False matrix `M`: one row per team, one column per person, True when the person is in the team. Use `pd.factorize` for both. Then store in `shared` how many people teams "red" and "blue" share.', {
      setup: 'import numpy as np\nimport pandas as pd\nt = pd.DataFrame({"team": ["red", "red", "blue", "blue", "green"], "who": ["Ana", "Ben", "Ben", "Cleo", "Ana"]})', start: 'r, teams = pd.factorize(t["team"])\nc, people = pd.factorize(t["who"])\nM = \n', sol: 'r, teams = pd.factorize(t["team"])\nc, people = pd.factorize(t["who"])\nM = np.zeros((len(teams), len(people)), dtype=bool)\nM[r, c] = True\nshared = int((M[0] & M[1]).sum())', tests: ['M', 'int(shared)'], must: ['factorize'],
      walk: ['`factorize` gives a number for each row, and the list of names.', 'Start with all False.', '`M[r, c] = True` sets one cell per row of the table, without a loop.', '`M[0] & M[1]` is True where both teams have the person.'],
      ask: [['How do you get the shared count for all pairs of teams?', ['M.astype(int) @ M.astype(int).T', 'M & M'], 0, 'One matrix product instead of two loops.'], ['What does M.sum(axis=0) tell you?', ['Teams per person', 'People per team'], 0, 'The teams vanish, one number per person is left.']],
      hints: ['np.zeros((len(teams), len(people)), dtype=bool)', 'M[r, c] = True, then compare rows 0 and 1 with &.'], why: 'Long table to matrix: the bridge from pandas to NumPy.', boss: true,
    }),
  ],
  cards: [
    card('index-k1', 'pandas: add two Series, missing labels count as 0', 'a.add(b, fill_value=0)'),
    card('index-k2', 'pandas: stack vs unstack', 'unstack: index level up to columns. stack: columns down to the index.'),
    card('index-k3', 'pandas: function per row', 'df.apply(f, axis=1)'),
    card('index-k7', 'pandas: number the rows inside each group', 'df.groupby("g").cumcount(), starts at 0. dplyr: row_number() with .by'),
    card('index-k4', 'pandas: how many different values in x?', 'df["x"].nunique()'),
    card('index-k5', 'pandas: text labels to whole numbers', 'codes, names = pd.factorize(s)'),
    oral('index-k6', 'What does "data alignment" mean in pandas?', 'Operations between two objects match labels, not positions. Labels on only one side give NaN. That avoids mixing up rows, but it surprises you when the indexes differ.'),
        card('index-k9', 'pandas: a + b gives NaN. Why?', 'The labels differ. pandas adds by label. Use a.add(b, fill_value=0), or check the index.'),
      ],
}
