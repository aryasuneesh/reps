export default String.raw`
# pivot_wider() => wider ~tidy ; pivot_wider
Long to wide: spreads values out into new columns.
> df <- tibble(shop = c("a", "a"), what = c("kg", "eur"), n = c(5, 9))
> df |> pivot_wider(names_from = what, values_from = n)
= The function is pivot_wider(). names_from gives the column names, values_from fills the cells.

# pivot_longer ; longer ~tidy
Wide to long: names_to holds the old column names, values_to the old cells.
> df <- tibble(shop = "a", "2024" = 5, "2025" = 7)
> df |> pivot_longer(-shop, names_to = "year", values_to = "sales")
= The kept columns are repeated for each new row. -shop means "all columns but shop".
! The new year column is text. Add names_transform = as.integer.

# as.integer()
Converts to whole numbers.
> as.integer("12") + 1L
> as.integer(3.9)
= Decimals are cut off, not rounded.
! Text that is no number becomes NA, with a warning.

# col_types = "iD-" ; col_types
Tells read_csv the type of each column, one letter per column.
> read_csv(I("id,day,note\n1,2026-12-24,x"), col_types = "iD-")
= i integer, d double, c character, l logical, D date, - skip, ? guess.
! Values that do not fit become NA. problems(df) lists them.

# read_delim
Reads a text table with any separator.
> read_delim(I("a|b\n1|2"), delim = "|", show_col_types = FALSE)
= Without delim it looks at the first lines and guesses.

# read_excel
Reads one sheet of an Excel file.
$ library(readxl)
$ excel_sheets("sales.xlsx")
$ read_excel("sales.xlsx", sheet = 2, range = "B3:F20")
= It reads the values, not the formulas. It needs no Excel on the computer.
! It is in the package readxl, which library(tidyverse) does not load.

# read_csv
Reads a comma-separated file into a tibble.
> read_csv(I("name,age\nAna,30\nBen,"), show_col_types = FALSE)
= It looks at up to 1,000 rows to guess the type of each column. Empty cells become NA.
! Not read.csv() with a dot. That is the older base R version.

# read_csv("https://...")
A web address instead of a file name.
$ read_csv("https://example.org/data.csv")
$ read_csv("data.csv.zip")
= It downloads to a temporary file first, then reads it as usual. Zip files are unpacked on the way.

# read_csv2
For files with semicolons and a decimal comma, common in Europe.
> read_csv2(I("name;kg\nAna;61,5"), show_col_types = FALSE)
= 1.234,5 is read as 1234.5.
! With read_csv() you would get one single column with everything in it.

# read_tsv
For files in which tabs separate the columns.
> read_tsv(I("a\tb\n1\t2"), show_col_types = FALSE)

# id = "file" => {{id =}} keeps
Adds a column with the file name when you read several files.
$ paths <- list.files("data", pattern = "csv$", full.names = TRUE)
$ read_csv(paths, id = "file")
= All files are stacked into one table. Without id you could not tell which row came from where.

# %d/%m/%Y
Pattern for a date: day, month, year with four digits.
> parse_date("03/04/2026", "%d/%m/%Y")
= The slashes are normal characters that must be there. %y is the year with two digits, %b a short month name.

# %m/%d/%Y
Pattern for a date, month first, as in the USA.
> parse_date("03/04/2026", "%m/%d/%Y")
! Same text, another day. Look for a value above 12 to find out which one is right.

# skip = 1 => the right {{skip}}
Ignores lines at the top of the file.
> read_csv(I("exported today\na,b\n1,2"), skip = 1, show_col_types = FALSE)
= skip counts lines. comment = "#" ignores everything after that sign instead.

# haven
Reads files from SPSS, SAS and Stata.
$ library(haven)
$ read_sav("survey.sav")   # SPSS
$ read_dta("panel.dta")    # Stata
= Labels of the answers are kept. as_factor() turns them into readable text.

# data.table::fread
Reads very large text files fast.
$ data.table::fread("big.csv")
= It uses several processor cores and guesses the separator.
! You get a data.table. Use as_tibble() to go on with the tidyverse.

# filter(age > 30, city == "Lux")
Keeps the rows for which all conditions are TRUE.
> df <- tibble(age = c(25, 40, NA), city = c("Lux", "Lux", "Lux"))
> df |> filter(age > 30, city == "Lux")
= A comma means "and". For "or" use |.
! Rows with NA in the condition are dropped as well.

# filter, select, mutate, arrange => {{verbs}} chain ; take orders, {{keep, pick, add, sort}}
The dplyr verbs: filter keeps rows, select picks columns, mutate adds columns, arrange sorts.
> orders <- tibble(item = c("tea", "mug", "pen"), qty = c(2, 5, 1), price = c(3, 8, 1))
> orders |> filter(qty > 1) |> select(item, qty, price) |> mutate(total = qty * price) |> arrange(desc(total))
= Each verb takes a table first and gives a table back. So they fit together with |>.

# if_else()
Chooses between two values for each row.
> x <- c(5, 12, NA)
> if_else(x > 10, "big", "small", missing = "?")
= Stricter than ifelse(): both answers must have the same type. So you notice mistakes early.

# case_when()
A ladder of rules: the first one that is TRUE wins.
> x <- c(3, 12, 25)
> case_when(x < 10 ~ "low", x < 20 ~ "mid", .default = "high")
= Left of ~ is the question, right of it the answer. Each row stops at its first TRUE.
! Order matters. Put the strictest rule at the top.

# .default
The answer for all rows that match no rule.
> case_when(c(1, NA) > 0 ~ "plus", .default = "other")
= Without it, those rows get NA.
! Rows with NA land here too, because NA > 0 is not TRUE.

# recode_values(x, "f" ~ "female") ; recode_values
Swaps fixed values for others. New in dplyr 1.2.
> recode_values(c("f", "m", "x"), "f" ~ "female", "m" ~ "male")
= Every value is looked up in your list. What is not in the list becomes NA, or the value of default.

# recode_values and replace_values ; replace_values
replace_values() changes only the values you name. recode_values() builds a new column from your list.
> x <- c("f", "m", "x")
> replace_values(x, "f" ~ "female")
> recode_values(x, "f" ~ "female")
= Use replace_values() to repair a few typos, recode_values() to translate all of them.

# case_match and recode ; case_match
Older ways to swap values. You will see them in existing code.
$ case_match(x, "f" ~ "female", "m" ~ "male")
$ recode(x, f = "female", m = "male")
= They still run, but the help page points to the newer functions.

# starts_with, ends_with, contains, where(is.numeric), a:c, -id
Helpers that pick columns by name or by type.
> df <- tibble(id = 1, q_a = 2, q_b = 3, note = "x")
> df |> select(starts_with("q_")) |> names()
> df |> select(where(is.numeric), -id) |> names()
> df |> select(id:q_b) |> names()
= They work in select, across, pivot_longer and others. The name for this little language is tidyselect.

# group_by(shop) |> summarise(...) ; group_by
Marks the groups. The next verbs then work group by group.
> df <- tibble(shop = c("a", "a", "b"), qty = c(1, 3, 5))
> df |> group_by(shop) |> summarise(total = sum(qty))
= It only adds a note about the groups. The data stays the same.
! The note can stay after the calculation. .by does it for one step only.

# ungroup()
Removes the groups again.
> df <- tibble(shop = c("a", "a", "b"), qty = c(1, 3, 5))
> df |> group_by(shop) |> mutate(n = n()) |> ungroup() |> mutate(all = n())
= Without ungroup(), the last step would still count per shop.

# summarise() ; summarise
Makes one row per group out of many.
> df <- tibble(shop = c("a", "a", "b"), qty = c(1, 3, 5))
> df |> summarise(total = sum(qty), n = n(), .by = shop)
= Each expression has to give one value per group. Columns that you do not mention are gone.
! Use na.rm = TRUE inside sum() and mean() if there are gaps.

# mutate() with .by
Adds a column with the group value, and keeps all rows.
> df <- tibble(team = c("r", "b", "r"), pts = c(4, 6, 8))
> df |> mutate(avg = mean(pts), .by = team)
= The value is calculated once per group and repeated for each of its rows.

# mutate(avg = mean(pts), .by = team)
The mean per team, written next to every row.
> df <- tibble(team = c("r", "b", "r"), pts = c(4, 6, 8))
> df |> mutate(avg = mean(pts), .by = team)
= In pandas this is groupby with transform.

# mutate() => {{mutate}} keeps ; mutate ~cleaning ; mutate()
Adds or changes columns. The number of rows stays the same.
> tibble(x = 1:3) |> mutate(double = x * 2, big = double > 3)
= New columns can be used at once, further along in the same call.

# .by
Says for which groups this one step is calculated.
> df <- tibble(shop = c("a", "a", "b"), qty = c(1, 3, 5))
> df |> summarise(total = sum(qty), .by = shop)
= The table has no groups before and none after. So nothing can stick around.
! Groups come in order of appearance. group_by() sorts them.

# n()
The number of rows in the current group.
> df <- tibble(shop = c("a", "a", "b"))
> df |> summarise(n = n(), .by = shop)
> df |> count(shop)
= It takes no argument and works only inside summarise, mutate or filter. count() is the short way.

# n_distinct
How many different values there are.
> n_distinct(c("a", "b", "a"))
> n_distinct(c(1, NA, NA))
= Same as length(unique(x)). NA counts as one value, unless you set na.rm = TRUE.

# tidyselect
The small language for picking columns: names, ranges, helpers, minus.
> df <- tibble(a = 1, b = 2, c = "x")
> df |> select(a:b) |> names()
> df |> select(!where(is.character)) |> names()
= Inside these functions, a column name stands for its position. That is why a:c works.

# all_of
Picks the columns whose names are stored in a vector. Error if one is missing.
> want <- c("a", "z")
> tibble(a = 1, b = 2) |> select(all_of("a"))
> tibble(a = 1, b = 2) |> select(all_of(want))

# any_of
Picks the columns that exist and ignores the others.
> want <- c("a", "z")
> tibble(a = 1, b = 2) |> select(any_of(want))
= Good for removing: select(-any_of("tmp")) never fails.

# with_ties = FALSE
Gives exactly n rows, even if the last place is shared.
> df <- tibble(p = c("a", "b", "c"), eur = c(9, 7, 7))
> df |> slice_max(eur, n = 2)
> df |> slice_max(eur, n = 2, with_ties = FALSE)
= Without it, all rows that share the last place are kept. With it, the first one in the table wins.

# left_join
Keeps all rows of the left table and adds columns from the right one.
> a <- tibble(id = 1:2)
> b <- tibble(id = c(2, 3), city = c("Lux", "Trier"))
> a |> left_join(b, by = "id")
= For each left row it looks for rows with the same key. No partner: NA. Several partners: the row is repeated.
! Count the rows before and after. More rows means that a key is not unique.

# full_join
Keeps all rows from both tables.
> a <- tibble(id = 1:2, x = c("p", "q"))
> b <- tibble(id = 2:3, city = c("Lux", "Trier"))
> a |> full_join(b, by = "id")
= Gaps on both sides are filled with NA. So you see what is missing where.

# join_by(id == person_id) ; join_by
Says which columns have to match. The names may differ.
> a <- tibble(id = 1:2)
> b <- tibble(person_id = 2, city = "Lux")
> a |> left_join(b, join_by(id == person_id))
= Other comparisons work too: >=, between(), closest().

# semi_join, anti_join => semi and anti
Filter one table by another one. semi keeps rows with a partner, anti those without.
> a <- tibble(id = 1:3)
> b <- tibble(id = c(2, 2))
> a |> semi_join(b, by = "id")
> a |> anti_join(b, by = "id")
= They only ask "is there a partner?". So no columns are added and no rows are repeated.

# age >= from
A join with "at least" instead of "equal".
> people <- tibble(age = c(10, 70))
> bands <- tibble(from = c(0, 18, 65), band = c("child", "adult", "senior"))
> people |> left_join(bands, join_by(age >= from))
= 70 is at least 0, 18 and 65. So it gets three rows. closest() keeps one.

# closest()
Keeps only the nearest match.
> people <- tibble(age = c(10, 70))
> bands <- tibble(from = c(0, 18, 65), band = c("child", "adult", "senior"))
> people |> left_join(bands, join_by(closest(age >= from)))
= Of all limits that are below the age, it takes the highest one. This is called a rolling join.

# bind_cols
Puts tables side by side, row 1 next to row 1.
> bind_cols(tibble(x = 1:2), tibble(y = c("a", "b")))
= It looks at the position only and never checks if the rows belong together.

# bind_rows(jan, feb, .id = "month") ; bind_rows
Puts tables underneath each other.
> jan <- tibble(x = 1); feb <- tibble(x = 2, y = "new")
> bind_rows(jan = jan, feb = feb, .id = "month")
= Columns are matched by name. What one table does not have becomes NA. .id notes where the row came from.

# separate_longer_delim(parts, delim = ";")
Splits a cell and makes one row for each part.
> tibble(id = 1:2, parts = c("a;b", "c")) |> separate_longer_delim(parts, delim = ";")
= The other columns are repeated. In pandas: split, then explode. separate_wider_delim() makes new columns instead.

# names_prefix
Cuts off a start that all the old column names share.
> tibble(id = 1, wk_1 = 5, wk_2 = 7) |> pivot_longer(-id, names_to = "week", names_prefix = "wk_", values_to = "n")

# names_transform
Converts the old names to another type.
> tibble(id = 1, "2024" = 5) |> pivot_longer(-id, names_to = "year", names_transform = as.integer)
= Column names are always text. Here you get real numbers at once.

# names_pattern
Keeps only the part of the name that is in brackets.
> tibble(id = 1, kg_2024 = 5, kg_2025 = 6) |> pivot_longer(-id, names_to = "year", names_pattern = "kg_(.*)")
= It is a regex. With two pairs of brackets you can fill two new columns.

# List column => list columns ; A {{list column}}
A column in which each cell holds a whole object: a vector, a table, a model.
> tibble(id = 1:2, v = list(1:3, "a"))
> tibble(g = c("a", "a", "b"), x = 1:3) |> nest(.by = g)
= A data frame is a list of columns, and a column may be a list too. Take one thing out with df$v[[1]].

# unnest()
Opens a list column: each inner row becomes a normal row.
> df <- tibble(g = c("a", "a", "b"), x = 1:3) |> nest(.by = g)
> df |> unnest(data)
= The outer columns are repeated. It is the opposite of nest().

# split() plus map() ; split()
Cuts a table into a named list of tables, one per group.
> df <- tibble(g = c("a", "a", "b"), x = c(1, 3, 5))
> df |> split(~g) |> map_dbl(\(d) mean(d$x))
= You then run the same function on every piece.

# world |> split(~land) |> map(\(d) lm(...))
One model per country, in a named list.
> world <- tibble(land = rep(c("A", "B"), each = 3), year = rep(1:3, 2), life = c(50, 52, 54, 70, 71, 72))
> world |> split(~land) |> map(\(d) lm(life ~ year, data = d)) |> map_dbl(\(m) coef(m)[["year"]])
= split makes one table per country, map fits a model to each, map_dbl takes one number out.

# broom
Turns model objects into tidy tables.
> m <- lm(mpg ~ wt, data = mtcars)
> broom::tidy(m)
= It has a method for many kinds of models, and the column names are always the same. That is why you can stack the results.

# tidy() => {{tidy}} for terms
One row per term of the model: estimate, standard error, p-value.
> broom::tidy(lm(mpg ~ wt, data = mtcars))
= The estimate of wt says: one unit more weight, about 5.3 miles per gallon less.

# glance() => {{glance}} for the whole model
One row per model: R², number of rows, and more.
> broom::glance(lm(mpg ~ wt, data = mtcars)) |> select(r.squared, p.value, nobs)
= Good for comparing many models in one table.

# augment() => {{augment}} for the points
One row per data point, with the predicted value and the error.
> broom::augment(lm(mpg ~ wt, data = mtcars)) |> select(mpg, wt, .fitted, .resid) |> head(2)
= .fitted is what the model says, .resid is the real value minus that. Plot .resid to find what the model misses.

# coef(m)
The numbers of the model: where the line starts and how steep it is.
> m <- lm(mpg ~ wt, data = mtcars)
> coef(m)
> coef(m)[["wt"]]
= A named vector, so you can pick by name.

# summary(m)
A long report about one model.
> summary(lm(mpg ~ wt, data = mtcars))$r.squared
= It is a list, too. print() only makes it look like a report. names(summary(m)) shows what is inside.

# R²
The share of the ups and downs that the model explains. From 0 to 1.
> m <- lm(mpg ~ wt, data = mtcars)
> y <- mtcars$mpg
> 1 - sum(resid(m)^2) / sum((y - mean(y))^2)
> summary(m)$r.squared
= It compares the errors of your line with the errors of simply using the mean.
! A high value does not prove that the line has the right shape. Look at the plot.

# DESCRIPTION
The fact sheet of an R package: name, version, needed packages.
$ Package: reps
$ Version: 0.1.0
$ Imports: dplyr, stringr
= install.packages() reads it to find out what else has to be installed.

# CRAN
The official store for R packages.
$ install.packages("dplyr")
= Every package is tested there on several systems before it goes online. GitHub has the newest version, without that check.

# library()
Loads a package, so you can use its functions by name.
> library(stringr)
> str_length("abc")
= It puts the package on R's search path. If two packages have the same name for a function, the one loaded last wins.
! Install once with install.packages(), load in every session with library().

# pkg::fun() ; {{::}} removes
Takes a function from exactly this package, without loading it.
> dplyr::n_distinct(c(1, 1, 2))
> stats::sd(c(1, 2, 3))
= No search, no doubt. Good for functions that you need only once.

# filter() => a {{filter()}} ; filter()
Two functions with the same name: stats::filter() smooths a series, dplyr::filter() keeps rows.
> tibble(x = 1:4) |> dplyr::filter(x > 2)
> stats::filter(1:5, rep(1/3, 3))
= R takes the first one it finds on the search path, so the package that you loaded last.
! The error "object 'x' not found" in filter often means: dplyr is not loaded.

# pak::pak("dplyr")
Installs packages, faster than install.packages().
$ install.packages("pak")
$ pak::pak("dplyr")
$ pak::pak("tidyverse/dplyr")   # from GitHub
= It downloads several at the same time and checks first if everything fits together.

# browser()
Stops the R code at this line, so you can look around.
$ f <- function(x) {
$   y <- x * 2
$   browser()     # type y, then n (next) or c (continue)
$   y + 1
$ }
= You are then inside the function, with its variables. Q leaves.
! Take it out again before you hand in.

# ?function
Opens the help page of a function.
$ ?mean
$ ??regression   # search in all help pages
= Go to the examples at the bottom first. example(mean) runs them.

# select, across ; across
Does the same thing to several columns at once.
> df <- tibble(shop = "a", kg = 1.234, eur = 5.678)
> df |> mutate(across(c(kg, eur), \(x) round(x, 1)))
> df |> mutate(across(where(is.numeric), list(double = \(x) x * 2)))
= First you pick columns, as in select(). Then the function runs on each of them. Without a name the old column is replaced.

# tidyverse => {{tidyverse}} returns ; {{tidyverse}} function
A family of R packages that share one style: dplyr, tidyr, ggplot2, readr, purrr, stringr, forcats and more.
$ install.packages("tidyverse")
$ library(tidyverse)   # loads the core ones
= They all take a tidy table first and fit together with |>.

# data frame => data frames ; data frame
A table in R: a list of columns that all have the same length.
> df <- data.frame(name = c("Ana", "Ben"), age = c(30, 25))
> df$age
> is.list(df)
> nrow(df)
= Each column is a vector with its own type. That is why df$age gives a plain vector.

# lm() => lm()
Fits a straight line (a linear model).
> m <- lm(mpg ~ wt, data = mtcars)
> coef(m)
= y ~ x reads "y explained by x". It picks the line with the smallest sum of squared errors.

# merge() => merge()
The join of base R.
> a <- data.frame(id = 1:2, x = c("p", "q"))
> b <- data.frame(id = 2:3, y = c("r", "s"))
> merge(a, b, by = "id")
> merge(a, b, by = "id", all.x = TRUE)
= Without extras it is an inner join. all.x = TRUE is a left join, all = TRUE a full join.
! It sorts the rows by the key. dplyr joins keep the order.
`
