export default String.raw`
# ^ => {{^}} for power
Power in R. 2^3 is 8.
> 2^3
> -2^2
> (-2)^2
= Power runs before the minus sign. So -2^2 is -(2^2).
! In Python ^ means something else (a bit operation). There, power is **.

# %/%
Divides and rounds down.
> 7 %/% 2
> -7 %/% 2
= It fits together with the rest: 7 is 2 * (7 %/% 2) + 7 %% 2. The Python version is //.

# %%
What is left after whole division.
> 7 %% 2
> 1:6 %% 2 == 0
= The result takes the sign of the second number: -7 %% 3 is 2. The Python version is %.

# -2:3
The whole numbers from -2 to 3.
> -2:3
> -(2:3)
> n <- 3
> 1:n-1
= The colon runs after the minus sign, but before * and +. So 1:n-1 means (1:n) - 1.
! Write 1:(n - 1) when that is what you mean.

# -2^2
Minus four, because power runs first.
> -2^2
> (-2)^2

# bitwAnd(6, 3)
Compares two whole numbers bit by bit.
> bitwAnd(6, 3)
> bitwOr(6, 3)
= 6 is 110, 3 is 011. Only the middle bit is 1 in both: 010, which is 2.
! In R, & is for TRUE and FALSE, not for bits.

# identical
Are two objects exactly the same, in type and content? One TRUE or FALSE.
> identical(c(1, 2), c(1, 2))
> identical(1L, 1)
> 1L == 1
= == compares value by value and gives a vector. identical() looks at the whole object at once, so it is safe inside if ().
! After calculations with decimals, use isTRUE(all.equal(a, b)).

# unique()
Drops repeated values and keeps the first of each.
> unique(c("b", "a", "b"))
> length(unique(c(1, 1, 2)))
= It keeps the order of first appearance. It does not sort.

# intersect
Values that are in both vectors.
> intersect(c(1, 2, 3), c(2, 3, 4))
= The result has no repeats. Same as unique(a[a %in% b]).

# union ; union()
All values from both vectors, each one once.
> union(c(1, 2), c(2, 3))

# setdiff
Values in the first vector that are missing in the second.
> setdiff(c(1, 2, 3), c(2))
> setdiff(c(2), c(1, 2, 3))
! The order matters. Swap the two and you get another answer.

# x %in% a ; %in%
For each value: is it somewhere in the other vector?
> c("a", "z") %in% c("a", "b")
> x <- c(5, 8, 5)
> x[x %in% c(5, 6)]
= It looks every value up in a hash table of the right side. It never gives NA.
! x == c(5, 6) is not the same. It compares position by position and recycles.

# c("3", 4) ; c()
Glues values into one vector.
> c(1, 2, 3)
> c("3", 4)
> c(a = 1, b = 2)
= A vector has exactly one type. So R converts everything to the loosest one, here text.
! c(list(1), 2) gives a list, not a vector.

# x$new <- 1
Adds an element to a named list, or a column to a data frame.
> x <- list(a = 5)
> x$new <- 1
> names(x)
= If the name exists, the value is replaced. If not, it is added at the end.
! x$ne also finds "new" when you read: $ accepts the start of a name in lists. [["ne"]] does not.

# x$old <- NULL
Removes an element from a list.
> x <- list(a = 1, old = 2)
> x$old <- NULL
> names(x)
= Assigning NULL means "take it away". To store a NULL on purpose, use x["old"] <- list(NULL).

# names(x)
The names of the elements.
> x <- c(red = 2, blue = 5)
> names(x)
> x["blue"]
> names(x)[2] <- "green"
> x
= Names are a small extra note attached to the vector. You can read them and write them.

# NULL
The empty object: nothing at all. It has length 0.
> c(1, NULL, 2)
> length(NULL)
> is.null(list(a = 1)$b)
= NULL is "there is no box". NA is "there is a box, but we do not know what is in it".
! x == NULL gives an empty result. Use is.null(x).

# ... => {{...}} collects
Takes all extra arguments and passes them on.
> shout <- function(...) toupper(paste(...))
> shout("hi", "there", sep = "-")
> f <- function(...) names(list(...))
> f(a = 1, b = 2)
= list(...) turns them into a normal list. Most often you just hand them to another function.
! A typo in an argument name can disappear in there without an error.

# <<-
Assigns to a variable outside the function.
> n <- 0
> up <- function() n <<- n + 1
> up()
> up()
> n
= R looks for the name in the functions around, then at the top. <- always makes a local one.
! Hard to follow. Return the value and assign it outside instead.

# purrr::map() ; map()
Runs a function on every element and returns a list.
> map(1:2, \(x) x * 10)
> map_dbl(c(1, 4, 9), sqrt)
= It makes a list of the right length, then fills it one by one. Names are kept.
! The result is always a list, even if every answer is one number. For a vector use map_dbl() and its relatives.

# keep()
Keeps the elements for which the test is TRUE.
> keep(list(1, "a", 3), is.numeric) |> length()
> keep(1:6, \(x) x %% 2 == 0)
= discard() is the opposite. For data frames use filter().

# reduce()
Folds many values into one, step by step.
> reduce(1:4, \(a, b) a * b)
> accumulate(1:4, \(a, b) a * b)
= First the result of 1 and 2, then that with 3, and so on. accumulate() shows every step on the way.
! Classic use: reduce(list_of_tables, left_join, by = "id").
`
