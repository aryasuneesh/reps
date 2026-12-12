export default String.raw`
# aes()
Links columns to things you can see: x, y, colour, size.
> ggplot(mtcars, aes(x = wt, y = mpg, colour = factor(cyl))) + geom_point()
= aes() does not look at the values yet. It only notes "colour comes from cyl". A scale then turns values into colours.
! A fixed look goes outside: geom_point(colour = "red").

# ggplot()
Starts a plot: which table, and which columns go where.
> ggplot(mtcars, aes(x = wt, y = mpg))
= As you can see, this gives only the empty stage with two axes. Points or lines come with the next layer.
! The table goes in with the pipe, the layers with +. Do not mix them up.

# geom_point(colour = "red", size = 3)
A fixed look for all points, not from the data.
> ggplot(mtcars, aes(wt, mpg)) + geom_point(colour = "red", size = 3)
! aes(colour = "red") makes a column with the word "red" and gives it the first standard colour, which is not red.

# aes(group = country)
Says which points belong to the same line.
> df <- tibble(year = rep(1:3, 2), v = c(1, 2, 4, 3, 3, 2), country = rep(c("A", "B"), each = 3))
> ggplot(df, aes(year, v)) + geom_line(aes(group = country))
= Without it, one line zigzags through all points of both countries. A colour for country makes groups too.

# + => Each {{+}} adds
Puts one more layer, scale or theme on the plot.
> p <- ggplot(mtcars, aes(wt, mpg))
> p + geom_point() + geom_smooth(method = "lm", formula = y ~ x)
= The plot is a list of parts. + adds one part and gives a new plot back. Later layers lie on top.
! The + goes at the end of the line, never at the start of the next one.

# A plot as an object => A ggplot is an {{object}}
You can keep a plot in a variable and add to it later.
> p <- ggplot(mtcars, aes(wt, mpg)) + geom_point()
> p + labs(title = "Added later")
= It is drawn only when it is printed. At the top level that happens by itself.
! Inside a loop or a function you need print(p).

# geom_bar ; stat_count
One bar per value. Its height is the number of rows.
> ggplot(mtcars, aes(factor(cyl))) + geom_bar()
= You give only x. The stat behind it, stat_count, counts the rows.

# geom_col
One bar per row. Its height is a value from the table.
> df <- tibble(shop = c("a", "b"), eur = c(5, 9))
> ggplot(df, aes(shop, eur)) + geom_col()
= It takes y as it is and counts nothing. Use it after summarise() or count().

# geom_jitter(width = 0.1) ; geom_jitter
Points with a little random shift, so they do not hide each other.
> ggplot(mtcars, aes(factor(cyl), mpg)) + geom_boxplot(outlier.shape = NA) + geom_jitter(width = 0.1)
= Only the drawing is shifted, not the data.
! Set height = 0 if the y value must be exact. And hide the boxplot's own outliers, or you see them twice.

# geom_boxplot() => boxplot
Five numbers as a picture: the middle half is the box, the line is the median.
> ggplot(mtcars, aes(factor(cyl), mpg)) + geom_boxplot()
= The whiskers reach up to 1.5 box heights. Points beyond are drawn one by one.
! It hides how many points there are and whether they form two humps.

# geom_violin() => violin
Shows the whole shape of the values, not only five numbers.
> ggplot(iris, aes(Species, Petal.Length)) + geom_violin()
= A smooth curve of how often values appear, mirrored to both sides.
! With few points it looks more certain than it is.

# geom_histogram() => histogram ; geom_histogram ; stat_bin
Cuts the numbers into ranges and counts each one.
> ggplot(faithful, aes(eruptions)) + geom_histogram(binwidth = 0.25)
= stat_bin sorts each value into a range and counts. Here you see two humps: short and long eruptions.
! The picture depends on the width. Always try a few.

# after_stat()
Uses a number that the stat calculated.
> ggplot(faithful, aes(eruptions, after_stat(density))) + geom_histogram(binwidth = 0.25) + geom_density()
= The stat makes a small table with count and density. after_stat(density) takes that column, so both layers share one scale.

# factor(x, levels = ...)
Sets the order by hand.
> days <- c("Tue", "Mon", "Tue")
> f <- factor(days, levels = c("Mon", "Tue", "Wed"))
> levels(f)
> table(f)
= Plots and tables follow the levels, even for values that do not appear.
! A value that is missing in levels becomes NA without a warning.

# fct_reorder
Sorts the levels by another column.
> df <- tibble(shop = c("a", "b", "c"), eur = c(5, 9, 2))
> ggplot(df, aes(eur, fct_reorder(shop, eur))) + geom_col()
= For every level it takes the median of the numbers and sorts by that. The rows of the table do not move.
! For another rule, use .fun = max.

# scale_y_log10()
A y axis on which each step multiplies by ten.
> df <- tibble(x = 1:5, y = 10^(1:5))
> ggplot(df, aes(x, y)) + geom_line() + geom_point() + scale_y_log10()
= Steady growth in percent becomes a straight line. Without the log you would only see the last point.
! Zero and negative values cannot be shown.

# scale_colour_viridis_c() => Viridis
A set of colours that gets evenly brighter.
> ggplot(mtcars, aes(wt, mpg, colour = hp)) + geom_point(size = 3) + scale_colour_viridis_c()
= It works for colour-blind readers and in grey. Ends: _c for numbers, _d for categories, _b for steps.

# scale_, then the aes, then the type
How the scale functions get their names.
$ scale_x_log10()            x axis, log steps
$ scale_colour_manual()      colour, chosen by hand
$ scale_fill_viridis_d()     fill, viridis for categories
$ scale_y_continuous()       y axis, normal numbers
= Know the three parts and you can guess the name.

# theme() ; A {{complete theme}}
theme() changes single parts. A complete theme such as theme_minimal() sets everything.
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + theme_minimal() + theme(panel.grid.minor = element_blank())
= The last one wins. So the complete theme goes first, your changes after it.

# facet_wrap
One small plot per group, wrapped into rows.
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + facet_wrap(~cyl)
= The data is split by the column, and all plots share the axes. So you can compare.
! scales = "free_y" gives every plot its own axis. Easy to misread.

# facet_grid
A table of plots: one variable for the rows, one for the columns.
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + facet_grid(am ~ cyl)
= Left of ~ are the rows, right of it the columns. Empty combinations stay empty.

# annotate
Writes one note at a fixed place.
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + annotate("text", x = 4.5, y = 30, label = "heavy cars use more")
= It takes plain values, not columns. geom_text() would write one label for each row of the data.

# inherit.aes = FALSE
This layer ignores the aes from ggplot().
> means <- tibble(m = mean(mtcars$mpg))
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + geom_hline(data = means, aes(yintercept = m), inherit.aes = FALSE)
= Normally a layer takes over x, y and colour. If its own table does not have those columns, you get an error. This switches it off.

# guides() => {{guides}} for the legend
Guides explain a scale: the axis or the legend.
> ggplot(mtcars, aes(wt, mpg, colour = factor(cyl))) + geom_point() + guides(colour = guide_legend(title = "Cylinders", nrow = 1)) + theme(legend.position = "bottom")
= The scale decides which colour a value gets, the guide draws the explanation. guides(colour = "none") hides it.

# element_text, element_line, element_rect
Describe how texts, lines and boxes look inside theme().
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + theme(axis.title = element_text(face = "bold", size = 14), axis.line = element_line(colour = "blue"))
= Each part of the plot is one of the three. The name of the part comes first, the element says how it looks.

# element_blank()
Removes a part of the plot.
> ggplot(mtcars, aes(wt, mpg)) + geom_point() + theme(panel.grid = element_blank())
= It draws nothing and takes no space.

# theme_set(theme_minimal())
Sets the standard look for all plots that follow.
$ theme_set(theme_minimal(base_size = 14))
$ # every ggplot from here on uses it
= It changes a setting of the session, not a plot. Put it at the top of the document.

# legend => draws the {{legend}}
The legend shows how to read the colours back into values.
> ggplot(mtcars, aes(wt, mpg, colour = factor(cyl))) + geom_point() + labs(colour = "Cylinders")
= It appears by itself as soon as colour, size or shape sits inside aes(). Change the title with labs().

# Quarto
Runs the code in a document and builds HTML, PDF or Word out of it.
$ quarto render report.qmd
$ quarto preview report.qmd   # refresh while you write
= First it runs the chunks in a fresh session, then it writes plain Markdown, then pandoc makes the final file.

# pandoc
A converter between text formats.
$ pandoc notes.md -o notes.docx
= It reads the document into a tree of headings, paragraphs and lists, then writes that tree in the other format. Quarto brings it along.

# {python} chunks
A block of code that runs when the document is rendered.
$ ~~~{python}
$ #| echo: false
$ df.head()
$ ~~~
= In the real file you use three backticks instead of ~~~. {r} runs R, {python} runs Python. Lines with #| are options.

# {python} len(df)
Code in the middle of a sentence. The result is written into the text.
$ We have {python} len(df) rows.    # in backticks in the real file
$ We have 1204 rows.                 # after rendering
= The number comes from the data each time. So the text can never be out of date.

# echo: false ; {{echo}} shows code
Hides the code but shows its result.
$ #| echo: false
$ ggplot(df, aes(x, y)) + geom_point()
= The code still runs. For a reader who only wants the plot.

# eval: false ; {{eval}} runs it
Shows the code but does not run it.
$ #| eval: false
$ install.packages("dplyr")
= Good for code that takes long or should not run each time.

# include: false
Runs the code and shows nothing at all.
$ #| include: false
$ library(tidyverse)
= Good for loading packages and data at the top.

# warning: false => {{warning}} shows warnings
Turns warnings in the document on or off.
$ #| warning: false
= It hides the message, not the problem. Read the warning first, then decide.

# #| => {{#|}} sets options
A special comment at the top of a chunk: one option per line.
$ #| label: fig-sales
$ #| fig-cap: "Sales per month"
$ #| echo: false
= Options for the whole document go into the header at the top, under execute:.

# .bib file
A text file with your references.
$ @book{wickham2023,
$   title  = {R for Data Science},
$   author = {Wickham, Hadley and others},
$   year   = {2023}
$ }
= The word after the first bracket is the key. You cite with that key, and the rest is filled in for you.

# Zotero
A free program that collects your references.
$ File > Export Library > BibTeX
= It can write the .bib file for you, so you never have to type one.

# [@key]
Cites in brackets.
$ Tidy data helps [@wickham2014].
$ Tidy data helps (Wickham 2014).
= Page numbers work too: [@wickham2014, p. 4].

# @key => {{@key}} alone
Puts the name into the sentence.
$ @wickham2014 describes tidy data.
$ Wickham (2014) describes tidy data.
`
