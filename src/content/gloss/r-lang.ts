export default String.raw`
# sapply() ; base sapply()
Runs a function on every element and tries to simplify the result.
> sapply(1:3, \(x) x^2)
> sapply(list(1:3, 4:5), range)
> sapply(list(), length)
= It builds a list first. All results of length 1 become a vector, equal lengths become a matrix, anything else stays a list.
! The type depends on the data. Inside functions use vapply() or map_dbl().

# Filter()
Base R version of keep(): keeps the elements for which the test is TRUE.
> Filter(\(x) x > 2, c(1, 5, 3))
! Capital F. The small filter() is a dplyr verb for rows.

# Reduce()
Base R version of reduce(): folds many values into one.
> Reduce(\(a, b) a + b, 1:4)
> Reduce(\(a, b) a + b, 1:4, accumulate = TRUE)

# recycling
R repeats the shorter vector until it is as long as the other one.
> c(1, 2, 3, 4) + c(10, 20)
> c(1, 2, 3) + c(10, 20)
= A single number has length 1, so x * 2 is recycling too.
! No warning if the lengths fit a whole number of times. That hides mistakes.

# R recycles
R repeats the shorter vector, position by position, down the columns of a matrix.
> m <- matrix(0, nrow = 2, ncol = 3)
> m + c(1, 2)
> m + c(1, 2, 3)
= R sees the matrix as one long vector, filled column by column, and repeats the short one along it.
! The second result looks right at first, but the values are spread diagonally.

# & (and), | (or), ! (not)
Combine TRUE/FALSE questions, element by element.
> x <- c(2, 7, 12)
> x > 5 & x < 10
> x < 5 | x > 10
> !(x > 5)
= The double versions && and || look at one value only. Use those inside if ().
! ! takes the whole rest: !x > 5 means !(x > 5). Brackets make it clear.

# sum() ; mean() gives a share
Counting with TRUE and FALSE: TRUE is 1, FALSE is 0.
> age <- c(15, 30, 42)
> sum(age >= 18)
> mean(age >= 18)
= R turns the logical vector into numbers before adding. The mean of zeros and ones is the share of ones.

# NA == NA
Are two unknown values equal? Unknown, so NA.
> NA == NA
> x <- c(1, NA)
> x == NA
> is.na(x)
= Any question about an unknown value has an unknown answer. Except when it does not matter: NA & FALSE is FALSE.

# NA => {{NA}} in R ; {{NA}} stays ; becomes {{NA}}
"Not available": a value that exists, but that we do not know.
> NA + 1
> sum(c(1, NA, 3))
> sum(c(1, NA, 3), na.rm = TRUE)
= Every type has its own NA, so a column keeps its type with holes in it.
! NA is not "NA" in quotes. That is a text of two letters.

# x == NA
Never works. It gives NA for every element.
> x <- c(1, NA, 3)
> x[x == NA]
> x[!is.na(x)]
= The comparison with something unknown is unknown, also for the NA itself.

# is.na
TRUE for every missing value.
> x <- c(4, NA, 6)
> is.na(x)
> sum(is.na(x))
= It also gives TRUE for NaN, the result of 0 / 0.

# logical < integer < double < character
The order in which R converts mixed types.
> typeof(c(TRUE, 2L))
> typeof(c(2L, 1.5))
> c(TRUE, 1.5, "a")
= Every step keeps the information. The other way round it could get lost, so there you have to ask: as.numeric("3").

# typeof
How R stores the value inside.
> typeof(1L)
> typeof(1)
> typeof(factor("a"))
= There are only a few basic types. A factor is stored as integer, a data frame as list.

# class ~rtypes
What kind of object it is. Functions look at it to decide what to do.
> class(1)
> class(factor("a"))
> class(tibble(x = 1))
= print() and summary() are many functions in one: R looks at the class and picks the fitting version. That is called a method.

# c(1, NULL, 2)
NULL is nothing, so it leaves no trace in a vector.
> length(c(1, NULL, 2))
> length(c(1, NA, 2))

# c(1, NA, 2)
NA keeps its place: there is a value, we just do not know it.
> x <- c(1, NA, 2)
> length(x)
> mean(x, na.rm = TRUE)

# m[row, column]
Picks from a matrix: rows first, then columns.
> m <- matrix(1:6, nrow = 2)
> m
> m[2, 3]
> m[1, ]
= A matrix is one vector plus a note with its dimensions. The position is calculated from row and column.
! One row or column comes back as a plain vector. Use m[1, , drop = FALSE] to keep a matrix.

# [ ]
Picks elements and keeps the container.
> x <- list(a = 1, b = "z")
> x["a"]
> class(x["a"])
= From a list you get a shorter list, from a data frame a smaller data frame.

# [[ ]]
Takes out the one thing inside.
> x <- list(a = 1, b = "z")
> x[["a"]] + 1
> class(x[["b"]])
= x$a is the short way to write x[["a"]]. Use [[ ]] when the name is stored in a variable.
! A position that does not exist gives an error: "subscript out of bounds".

# tibble()
A modern data frame: prints nicely and surprises you less.
> tibble(x = 1:3, y = x * 2)
> tibble(x = 1:3)$z
= It is a data frame with a few stricter rules. It never changes text or names, and prints only what fits on the screen.
! Only single values are recycled in it, not vectors of length 2.

# df[rows, columns]
Picks rows and columns of a data frame. An empty side means "all".
> df <- data.frame(name = c("Ana", "Ben"), age = c(30, 25))
> df[df$age > 28, ]
> df[, "age"]
= The left side takes positions or TRUE/FALSE, the right side takes names or positions.
! Do not forget the comma. df[1] is the first column, not the first row.

# Factor levels => {{Levels}} have an order ; level order ; small integers plus a list of labels
The allowed values of a factor, in the order you choose.
> f <- factor(c("high", "low"), levels = c("low", "high"))
> levels(f)
> as.integer(f)
> sort(f)
= Each value is stored as the number of its level. Sorting and plotting use that number, not the letters.
! as.integer() on a factor with numbers as labels gives the codes. Use as.numeric(as.character(f)).

# ifelse
Chooses a value for every element of a vector.
> x <- c(12, 7, NA)
> ifelse(x >= 10, "pass", "fail")
= It calculates both answers for the whole vector, then picks by TRUE or FALSE. NA stays NA.
! It loses dates and factors. if_else() from dplyr is stricter and safer.

# if () => {{if ()}} looks
Runs code only if one condition is TRUE.
> x <- 12
> if (x > 10) "big" else "small"
> if (c(1, 20) > 10) "big"
= It wants exactly one TRUE or FALSE. Since R 4.2, a longer vector is an error.
! NA is an error as well: "missing value where TRUE/FALSE needed".

# next => {{next}} skips
Goes straight to the next round of the loop.
> for (i in 1:4) { if (i == 2) next; print(i) }
= The Python word is continue.

# break => {{break}} leaves
Ends the loop at once.
> for (i in 1:10) { if (i == 3) break; print(i) }
= With loops in loops, only the inner one ends.

# Curly brackets
Put several lines into one block.
> { a <- 2; a * 5 }
= The block has a value: its last line. That is why a function needs no return().
! Write } else { on one line. At the top level, an else on a new line is an error.

# \(v) ; function(v)
The short way to write a function without a name.
> sapply(1:3, \(v) v * 10)
> (function(v) v * 10)(2)
= Exactly the same as function(v). It exists since R 4.1. The backslash should look like a lambda sign.

# |> => x |> f(y) ; |> ; The {{native pipe}}
Puts the left side in as the first argument of the function on the right.
> c(4, 9) |> sqrt() |> sum()
> quote(x |> f(y))
= R rewrites the code before it runs. As you can see, only f(x, y) is left.
! The function needs its brackets. For another argument, use its name and an underscore: df |> lm(y ~ x, data = _).

# x |> mean()
The native pipe wants a call, so with brackets.
> c(1, 3) |> mean()
= R has to put the left side in between the brackets. Without them there is no place for it. %>% is less strict here.

# %>%
The older pipe, from the package magrittr. Loaded with the tidyverse.
> c(4, 9) %>% sqrt %>% sum
= It is a real function that runs each time, so a tiny bit slower than |>. A dot marks the place for the left side.

# pets %>% lm(kg ~ age, data = .)
The dot says where the left side goes.
> pets <- tibble(age = c(1, 2, 3), kg = c(2, 4, 7))
> pets %>% lm(kg ~ age, data = .) %>% coef()
= lm wants the formula first, not the data. With the native pipe you write data = _ instead.

# map_dbl, map_int, map_chr, map_lgl ; map_dbl
Like map(), but you get a vector of one type back: double, integer, text, logical.
> map_dbl(list(a = 1:3, b = 4:6), mean)
> map_chr(c("x", "y"), toupper)
> map_dbl(1:2, \(x) c(x, x))
= It checks that every answer has length 1 and the right type. If not, it stops and tells you where.

# map_dbl(tests, "p.value")
A name instead of a function: take this element out of each one.
> tests <- list(list(p.value = 0.01, n = 5), list(p.value = 0.4, n = 8))
> map_dbl(tests, "p.value")
= purrr turns the name into \(x) x[["p.value"]]. A number works as well, it takes that position.

# map() => {{map}} returns a list
One result per element, in a list. So the results can be anything, even models.
> map(1:2, \(n) letters[1:n])
= For single values, map_dbl() and its relatives give you a plain vector.

# message() => {{Message}} informs ; message()
Tells the user something and goes on.
> f <- function() { message("reading file"); 42 }
$ f()
$ #> reading file
$ #> [1] 42
= It goes to a separate channel, not to the normal output. So the result of the function stays clean.
! Do not use print() for this. People cannot turn it off.

# warning() => {{warning}} alerts ; warning()
"This ran, but have a look."
$ as.numeric("abc")
$ #> [1] NA
$ #> Warning message:
$ #> NAs introduced by coercion
= The code goes on. R collects the warnings and shows them at the end.
! Read them. This one means that you lost data.

# stop() => {{stop}} ends ; stop()
Ends the function with an error message.
> half <- function(x) {
>   if (!is.numeric(x)) stop("x must be a number")
>   x / 2
> }
> half(4)
> half("a")
= Nothing after it runs, unless a tryCatch() around it catches the error.

# return()
Leaves the function early with a value.
> f <- function(x) {
>   if (length(x) == 0) return(NA)
>   mean(x)
> }
> f(c())
> f(c(2, 4))
= Without it, the value of the last line is the result.

# str_... => One {{naming rule}} ; str_* functions
The stringr functions: all start with str_, text first, pattern second.
> x <- c("kiwi", "fig")
> str_length(x)
> str_to_upper(x)
> str_detect(x, "i")
= Each works on a whole vector. Because the text comes first, they fit into a pipe.
! Type str_ and press Tab: your editor lists them all.

# str_trim
Removes spaces at the start and the end.
> str_trim("  hi there ")
> str_squish("  hi    there ")
= str_squish() also reduces spaces in the middle to one.

# str_split
Cuts a text at a pattern.
> str_split("a;b", ";")
> str_split_1("a;b", ";")
= You get a list, because each text can have another number of parts. str_split_1() is for a single text and gives a plain vector.

# str_c(collapse = ", ") ; str_c(land, "-", year) ; str_c
Glues texts together.
> str_c("x", 1:3)
> str_c(c("a", "b"), collapse = ", ")
> str_c("a", NA)
= sep goes between the arguments, collapse glues the whole vector into one text.
! One NA makes the result NA. paste() writes the letters "NA" instead.

# glue("{name}: {score}")
Puts values into a text. What is in curly brackets is run as R code.
> name <- c("Ana", "Ben"); score <- c(9, 7)
> glue::glue("{name}: {score + 1}")
= Vectors give one text per element. The Python version is the f-string. Inside the tidyverse, str_glue() does the same.

# grepl, sub and regmatches
Base R tools for text: is it in there, replace the first one, take matches out.
> x <- c("a1", "b")
> grepl("[0-9]", x)
> sub("[a-z]", "#", "abc")
> regmatches("a1b22", gregexpr("[0-9]+", "a1b22"))
= Here the pattern comes first and the text later. stringr has it the other way round.

# nchar, substr, paste, sprintf, gsub, grepl
The base R text functions.
> nchar("hello")
> substr("hello", 2, 4)
> paste("a", "b", sep = "-")
> sprintf("%.1f kg", 2.345)
> gsub("l", "L", "hello")
= In the same order in stringr: str_length, str_sub, str_c, (none), str_replace_all. grepl is str_detect.

# "\\d" => \d is written "\\d" ; "\\d"
In a normal R text a backslash needs a second one.
> nchar("\\d")
> cat("\\d")
> str_extract("a12", "\\d+")
= R reads the text first and turns \\ into one \. Only then does the regex engine see \d.
! "\d" with one backslash is an error in R.

# r"(\d+)"
A raw text: what you type is what you get. No double backslashes.
> r"(\d+)" == "\\d+"
> str_extract("a12", r"(\d+)")
= The round brackets belong to the marks, not to the pattern. It exists since R 4.0.

# str_match
Takes the bracket groups apart, one column for each.
> str_match(c("ana@uni", "none"), "(\\w+)@(\\w+)")
= Column 1 is the whole match, column 2 the first bracket, column 3 the second. No match gives a row of NA.
! Take one group with [, 2].

# \1 => {{\1}} is the first ; A {{backreference}}
In the replacement, \1 stands for what the first bracket matched.
> str_replace("31/12", "(\\d+)/(\\d+)", "\\2-\\1")
= The engine remembers each group while it matches, and fills the numbers in.
! In a normal R text you have to write "\\1".

# complete()
Adds rows for combinations that are missing in the data.
> sales <- tibble(day = c(1, 1, 2), shop = c("a", "b", "a"), n = c(5, 3, 2))
> sales |> complete(day, shop, fill = list(n = 0))
= It makes every combination of the values and joins your data to it. fill says what to write into the new cells.

# mutate(code = str_c(land, "-", year))
Glues two columns into a new one and keeps the old ones.
> tibble(land = "LU", year = 2026) |> mutate(code = str_c(land, "-", year))

# unite
Glues columns into one and removes the old ones.
> tibble(land = "LU", year = 2026) |> unite("code", land, year, sep = "-")
= The opposite is separate_wider_delim(). Use remove = FALSE to keep the old columns.

# dmy, mdy, ymd ; lubridate::dmy()
Read text as dates. The letters say the order: day, month, year.
> dmy("24/12/2026")
> ymd(c("2026-12-24", "2026 Dec 24"))
> dmy("24/12/2026") + 8
= A date is stored as the number of days since 1 January 1970. That is why you can add days.
! Text that does not fit becomes NA, with a warning.

# as.Date
Base R: text to date, with a format.
> as.Date("24/12/2026", "%d/%m/%Y")
> as.numeric(as.Date("1970-01-10"))
= %d day, %m month, %Y year with four digits.
! A wrong format gives NA without any warning.

# %*%, t(A), solve(A), det(A), eigen(A)
Matrix tools in R: multiply, turn, invert, determinant, eigenvalues.
> A <- matrix(c(2, 0, 0, 4), nrow = 2)
> A %*% A
> solve(A)
> det(A)
> eigen(A)$values
= A * A goes cell by cell, A %*% A is the real matrix product, as @ in Python.
! solve(A, b) solves an equation directly. Better than solve(A) %*% b.

# if_any() or if_all()
Use a test on several columns inside filter().
> df <- tibble(id = 1:3, q1 = c(1, NA, 3), q2 = c(NA, NA, 5))
> df |> filter(if_any(c(q1, q2), is.na))
> df |> filter(if_all(c(q1, q2), \(x) !is.na(x)))
= if_any: at least one column passes. if_all: every column passes.

# switch()
Compares one text value with the names and runs the line that fits.
> f <- function(x) switch(x, food = , book = 0.03, wine = 0.14, 0.17)
> f("food")
> f("car")
= food has nothing after the =, so R falls through to the next case. The last one has no name: it is the default.
! Give it one value, not a vector. With a number it picks by position, and then there is no default.

# ls()
Lists the names you have made in this session.
> e <- new.env()
> assign("x", 1, envir = e)
> ls(e)
= Without an argument it looks at the place where you call it. Names that start with a dot stay hidden.

# rm(list = ls())
Removes all names from the session.
> x <- 1
> rm(list = ls())
> exists("x")
= Loaded packages, options and the working folder stay as they are. Only a restart gives a clean session.
`
