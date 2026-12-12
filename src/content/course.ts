/** Every lecture, exercise and project of the course, and where it is trained here.
 *  scripts/verify.mjs checks that each lesson exists and that each term really shows up in those lessons. */
export interface Module { date: string; title: string; url: string; kind: 'Lecture' | 'Exercise' | 'Project'; lessons: string[]; terms: string[]; note?: string }

const L = (date: string, title: string, file: string, lessons: string, terms: string): Module => ({ date, title, url: `slides/${file}.html`, kind: 'Lecture', lessons: lessons.split(' '), terms: terms.split(' ') })
const E = (date: string, title: string, file: string, lessons: string, terms: string): Module => ({ date, title, url: `exercises/${file}.html`, kind: 'Exercise', lessons: lessons.split(' '), terms: terms.split(' ') })
const P = (date: string, title: string, file: string, lessons: string, terms: string): Module => ({ date, title, url: `projects/${file}.html`, kind: 'Project', lessons: lessons.split(' '), terms: terms.split(' ') })

export const COURSE = 'https://r-training.uni.lu/mads4/'
export const course: Module[] = [
  L('2026-09-15', 'Course introduction', 'course_introduction', 'names vectors pipes habits', '<- |> reproducible'),
  L('2026-09-15', 'Development tools', 'positron', 'workspace packages', 'Positron setwd install.packages data/'),
  L('2026-09-15', 'Markdown basics', 'quarto', 'markdown habits', 'bibliography echo fig-cap inline ^[ |---| $$'),
  L('2026-09-15', 'Version control', 'git', 'git', 'add commit push pull .gitignore clone conflict fork init log'),
  E('2026-09-15', 'Datasaurus', 'exercise01_datasaurus', 'grouping verbs2 ggplot polish models', 'summarise across cor facet_wrap theme lm Datasaurus'),
  L('2026-09-25', 'Introduction to R and Python', 'intro_r_python', 'operators names rtypes', 'precedence identical bitwAnd short-circuit divmod && -5'),
  L('2026-09-25', 'Data types and structures', 'data_structures', 'collections names counting rtypes missing frames vectors', 'typeof deepcopy tuple set popitem update factor NULL NaN insert items Inf list recycl'),
  E('2026-09-25', 'Introduction', 'exercise02_introduction', 'operators vectors missing frames collections', 'data.frame na.rm is.na isinstance [['),
  L('2026-09-28', 'Packages', 'packages_libraries', 'packages robust', 'CRAN Bioconductor pak conda uv conflicted tryCatch pip'),
  L('2026-09-28', 'Control flow', 'control_flow', 'rflow functions rtypes slices comprehend', 'next break while repeat match seq_len matrix switch'),
  L('2026-09-28', 'Functions', 'functions', 'functions scope robust pipes', '*args **kwargs docstring closure reduce nonlocal stopifnot placeholder lambda return'),
  E('2026-09-28', 'Functions and control flow', 'exercise03_functions_control_flow', 'functions rflow rtypes slices pipes robust', 'ValueError FizzBuzz repeat match stop map_dbl count_neighbours'),
  L('2026-10-05', 'String manipulation', 'stringr', 'regex strings stringr stringr2', 'str_detect str_extract str_replace str_match str_pad str_sub str_split glue unite complete greedy f-string separate_wider_regex dmy sprintf'),
  E('2026-10-05', 'String manipulation', 'exercise04_stringr', 'regex stringr stringr2 chem', 'str_subset str_length longest SMILES salt stereo'),
  L('2026-10-12', 'Problem solving', 'computer_advice', 'workspace habits', 'duck reproduce assistant duplicates'),
  L('2026-10-12', 'Backups', 'backup', 'workspace', '3-2-1'),
  P('2026-10-12', 'Sherlock Holmes', 'project01_sherlock', 'regex strings stringr stringr2 rtypes slices counting', 'findall Counter str_flatten (.) count_neighbours seq_len'),
  L('2026-10-23', 'Good programming practice', 'good_practice', 'workspace robust habits', 'snake_case formatter logging stopifnot comment browser message seed'),
  L('2026-10-30', 'Principles of tidy data', 'tidy', 'tidy stringr2', 'tidy separate_wider_delim replace_na ymd'),
  L('2026-10-30', 'Import data', 'import', 'tidy files', 'col_types skip col_names n_max read_excel haven id fread read_csv2 spec problems excel_sheets'),
  E('2026-10-30', 'Import', 'exercise05_import', 'tidy files', 'col_integer col_skip read_delim'),
  L('2026-11-06', 'dplyr: selection and transformation', 'wrangling', 'verbs verbs2 tidy joins', 'filter filter_out select relocate rename mutate across case_when between distinct if_else all_of any_of where replace_values glimpse if_any rename_with arrange'),
  L('2026-11-06', 'dplyr: grouping and summarising', 'grouping', 'grouping verbs2', 'summarise count .by group_by reframe rowwise c_across ungroup n_distinct quantile slice_head rowSums'),
  E('2026-11-06', 'Wrangling and grouping', 'exercise06_dplyr', 'verbs grouping joins verbs2', 'filter_out case_when across .by rowwise reframe distinct starts_with'),
  L('2026-11-13', 'dplyr: joins and pivots', 'joins', 'joins pivot verbs verbs2', 'left_join inner_join full_join right_join semi_join anti_join cross_join closest pivot_longer pivot_wider lag lead row_number min_rank pull bind_rows slice_sample coalesce'),
  E('2026-11-13', 'Join and pivot', 'exercise07_joinpivot', 'joins pivot verbs', 'key anti_join semi_join pivot_longer .value closest case_when'),
  L('2026-11-16', 'Plotting: part 1', 'plotting', 'ggplot statplots', 'aes geom_point geom_line geom_bar geom_col geom_histogram geom_density geom_boxplot geom_violin facet_wrap facet_grid group inherit.aes stat position Simpson'),
  L('2026-11-16', 'Plotting: part 2', 'plotting_advanced', 'polish statplots', 'fct_infreq fct_reorder fct_rev after_stat coord_cartesian coord_polar scale_y_log10 scale_colour_brewer viridis guides labs theme ggsave element_text element_blank theme_set "fill" "dodge"'),
  E('2026-11-16', 'Plotting penguins', 'exercise08_plotting', 'ggplot polish statplots', 'geom_smooth viridis theme_bw caption shape label_comma guide_legend element_text'),
  L('2026-11-27', 'NumPy', 'numpy', 'arrays axis linalg', 'dtype int8 arange linspace zeros eye default_rng reshape mask fancy broadcast reduce @ det inv eig outer unique triu_indices fill_diagonal argmax ... unravel_index'),
  E('2026-11-27', 'NumPy', 'exercise13_numpy', 'arrays axis linalg', 'cumsum integers unique vstack sqrt'),
  L('2026-11-27', 'pandas', 'pandas', 'select groupby cleaning index', 'Series loc iloc query assign drop rename set_index reindex fill_value apply describe nunique value_counts isin explode factorize fillna bfill dropna sort_values agg transform size'),
  L('2026-12-04', 'pandas: pivots and joins', 'pandas_joins', 'reshape merge index', 'melt pivot pivot_table unstack stack merge concat how indicator ignore_index swaplevel reset_index join'),
  E('2026-12-04', 'Protein complexes', 'exercise14_protein_complexes', 'cleaning merge groupby index', 'explode drop_duplicates isin value_counts str.split to_numeric validate'),
  P('2026-12-04', 'Protein complexes', 'project02_protein_complexes', 'axis linalg index cleaning collections', 'A.T triu_indices factorize fill_diagonal astype any union'),
  L('2026-12-11', 'Case study: Gapminder', 'lm_gapminder', 'models gapminder', 'nest map map_dbl glance tidy augment unnest split slice_min scale_size_area gganimate snake'),
  E('2026-12-11', 'Gapminder', 'exercise09_gapminder', 'models gapminder', 'list lm r.squared fct_reorder semi_join pivot_wider'),
  { date: '2026-12-18', title: 'Cheminformatics', url: 'schedule.html', kind: 'Lecture', lessons: ['chem'], terms: ['SMILES', 'weight', 'salt'], note: 'Slides were not online on 12 December 2026. This lesson covers the topic in general. Check it against the lecture.' },
]
