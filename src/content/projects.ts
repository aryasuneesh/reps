import type { Project } from './types'

export const projects: Project[] = [
  {
    id: 'text', title: 'A book, by the numbers', lang: 'Python, then again in R', hours: '4 to 6 hours',
    pitch: 'Take a public-domain novel and find out who the main characters are, where each appears, and how the mood shifts.',
    data: 'Any plain text book from gutenberg.org. Pick one you know.',
    steps: ['Load the file and cut off the licence text at both ends with a regex.', 'Split it into chapters. Check the number by eye.', 'Count words without the 50 most boring ones. Show the top 20.', 'Count 4 characters per chapter in a tidy table.', 'Plot one line per character across the chapters.', 'Write 5 sentences on what the plot shows.'],
    stretch: 'Count which two characters appear in the same paragraph most often.', talk: 'Which regex was hardest, and how did you check that it misses nothing?',
  },
  {
    id: 'transport', title: 'Is my bus really always late?', lang: 'Python', hours: '6 to 8 hours',
    pitch: 'Join timetables with stops and find the best and worst connected places.',
    data: 'Luxembourg public transport timetables (GTFS) from data.public.lu.',
    steps: ['Read stops, stop_times, trips and routes with fixed column types.', 'Check every key: unique, never missing.', 'Merge them. After each merge, check the row count.', 'Departures per stop and hour as a pivot table.', 'Draw a heatmap of hour against line.', 'Find the 10 stops with the longest evening gap.'],
    stretch: 'Build a small route finder with BFS over the stops.', talk: 'Where did rows multiply, and how did you notice?',
  },
  {
    id: 'health', title: 'One model per country', lang: 'R', hours: '5 to 7 hours',
    pitch: 'See which countries follow a straight line in some indicator, and which tell a different story.',
    data: 'Any indicator from ourworldindata.org. Choose something other than life expectancy.',
    steps: ['Import with readr, types set in code.', 'Clean names, drop regions that are not countries with an anti join.', 'Nest per country and fit one line each.', 'Pull slope and R² with broom.', 'Plot R² sorted with fct_reorder.', 'Facet the 9 worst fits and look up what happened there.', 'Render it as a Quarto report.'],
    stretch: 'Try a model with a bend and compare the fit.', talk: 'What does a low R² tell you, and what does it not?',
  },
  {
    id: 'spend', title: 'Your own data', lang: 'Python or R', hours: '4 to 6 hours',
    pitch: 'Analyse something you produce yourself: steps, music, bank export, screen time. You already know the right answers, so you notice mistakes.',
    data: 'An export from an app you use. Keep it on your own computer and out of Git.',
    steps: ['Write down three questions before you open the file.', 'Clean types, dates and duplicates.', 'Answer each question with one table and one plot.', 'Find one thing that surprised you. Check whether it is a data error.', 'Put the cleaning into functions with input checks.'],
    stretch: 'Make it run again with next month\'s export without changing the code.', talk: 'Which of your three questions could the data not answer?',
  },
  {
    id: 'mini-pandas', title: 'Build a tiny pandas', lang: 'Python, standard library only', hours: '6 to 10 hours',
    pitch: 'Write groupby, join and pivot yourself on a list of dicts. Nothing teaches them better.',
    data: 'None. Make small tables by hand.',
    steps: ['`where(rows, test)` and `pick(rows, cols)`', '`group(rows, key)` with a defaultdict', '`summarise(rows, key, col, f)`', '`join(left, right, key, how)` with a dict as index: O(n), no nested loops', '`melt` and `pivot`', 'Tests for empty tables, missing keys and duplicate keys'],
    stretch: 'Time it against pandas with 100,000 rows and explain the difference.', talk: 'Why is your join O(n + m), and what happens with duplicate keys?',
  },
  {
    id: 'game', title: 'Maze lab', lang: 'Python', hours: '6 to 10 hours',
    pitch: 'Create random mazes, solve them, and show the search step by step.',
    data: 'None.',
    steps: ['Carve a maze with DFS and backtracking.', 'Print it as text.', 'Solve it with BFS and mark the way.', 'Give the cells different costs and solve it with Dijkstra and a heap.', 'Count visited cells for both and compare over 200 mazes with NumPy.', 'Plot the result.'],
    stretch: 'Add A* and find out when it wins.', talk: 'Why does BFS fail as soon as the costs differ?',
  },
]
