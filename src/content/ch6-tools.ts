import { card, idea, oral, predict, type Chapter } from './types'
import * as S from './scenes'

export const ch6: Chapter = {
  id: 'tools', title: 'Tools and habits', tone: 'a', exam: true,
  lessons: [
    {
      id: 'git', title: 'Git without fear', blurb: 'add, commit, push, pull', lang: 'py',
      steps: [
        idea('Three places for your work', 'Folder, staged, history. Commands move files along.', {
          scene: S.gitFlow, code: '# In the terminal\n# git status            what changed?\n# git add plot.qmd      put it in the box\n# git commit -m "Fix axis labels"\n# git pull              get the others\' work\n# git push              share yours',
          why: 'The staging step lets you save related changes together and leave the rest.', alt: 'Positron\'s Source Control panel does the same with buttons.', hood: 'A commit is a snapshot of the whole project with a link to the one before. A branch is just a name for the latest one.',
        }),
        idea('Start, copy, look back', 'Two ways to begin, and how to see the past.', {
          code: '# git init                 make this folder a repository\n# git clone git@gitlab.com:mads4/ex3_me.git    copy one from a server (SSH)\n#\n# git log --oneline        history, newest first\n# git diff                 what changed since the last add?\n# git restore plot.qmd     throw away changes in a file\n# git switch -c new-idea   new branch\n# git pull --rebase        pull without an extra merge commit',
          why: 'In this course each exercise is a private repository with your name on it. Do not fork it: clone it, commit, push. Your last push before the deadline counts. Feedback arrives as a merge request.', alt: 'Fork button: your own copy of someone else\'s project on the server. You change your copy and offer it back with a merge request. Only exercises 1 and 2 were handed out as forks.',
          hood: 'SSH uses a key pair: ssh-keygen makes it, the public half goes to GitLab. git restore cannot be undone for work you never committed. So commit small and often.',
        }),
        predict('git-p1', 'py', 'You committed, but your teammate sees nothing. Why?', '', ['You forgot git add', 'You forgot git push', 'They need a new clone'], 1, 'A commit lives on your computer until you push.'),
        predict('git-p2', 'py', 'git push is rejected because the remote has new work. What now?', '', ['git push --force', 'git pull, solve conflicts if any, then push', 'Delete the repository'], 1, 'Force would throw away your teammate\'s commits. Pull first, every time you start work.'),
        idea('What stays out of Git', 'Git compares text line by line. So it is made for code, not for everything.', {
          code: '# .gitignore\n# .venv/        can be rebuilt\n# *.html        made from the .qmd\n# .RData\n# .env          passwords\n# data/big/     large files', why: 'Leave out private data, files above about 1 MB, binary files, and anything your code can make again.', alt: 'git-lfs tracks big files: Git keeps a small text note, the server keeps the file. Or let a script download the data.', hood: '.gitignore only works for files Git does not track yet. Once committed, a password stays in the history.', still: true,
        }),
        idea('What a conflict looks like', 'Two people changed the same line. Git asks you to choose.', {
          code: '# <<<<<<< HEAD\n# mean(x)\n# =======\n# mean(x, na.rm = TRUE)\n# >>>>>>> teammate',
          why: 'Keep the right version, delete the three marker lines, then add and commit.', alt: 'Small commits and regular pulls mean fewer conflicts.',
        }),
        predict('git-p3', 'py', 'Which of these belongs in .gitignore?', '', ['analysis.qmd', '.venv/ and passwords', 'README.md'], 1, 'Things you can rebuild, and things nobody else should see.'),
      ],
      cards: [
        card('git-k1', 'Git: the daily routine', 'pull, work, status, add, commit, push'),
        card('git-k4', 'Git: fork vs clone', 'A fork is your own copy on the server. A clone is a copy on your computer.'),
        card('git-k2', 'Git: what is a good commit message?', 'Short, says what it does: "Fix axis labels". Not "stuff".'),
        oral('git-k3', 'Why version control, when you could just copy the folder?', 'You see who changed what and why, can go back to any state, and several people can work at once without overwriting each other.'),
        card('git-k9', 'What should never go into Git?', 'Private data and passwords, large or binary files, and anything your code can make again.'),
      ],
    },
    {
      id: 'habits', title: 'Reproducible work', blurb: 'Quarto, packages, debugging', lang: 'r',
      steps: [
        idea('Quarto: text and code in one file', 'Rendering runs everything from the top in a fresh session.', {
          lang: 'r', code: '# ---\n# title: "My report"\n# format: html\n# ---\n#\n# ```{r}\n# #| label: load\n# #| echo: false\n# library(dplyr)\n# ```',
          why: 'If it renders, someone else can run it. Results cannot be out of date.', alt: 'Jupyter notebooks. There, cells can run in any order, which hides mistakes.', hood: '#| sets options per chunk: echo shows code, eval runs it, warning shows warnings.',
        }),
        predict('habits-p1', 'r', 'A chunk works in the console, but rendering says "could not find function filter". Why?', '', ['The document never loads the package', 'Quarto is broken', 'The file is too long'], 0, 'Rendering starts with an empty session. Everything you need has to be in the document.'),
        idea('Install once, load every time', 'And keep a list of what your project needs.', {
          lang: 'r', code: '# install.packages("dplyr")   once, in the console\nlibrary(dplyr)                # in every script\nd <- data.frame(x = 1:3)\nfilter(d, x > 1)              # dplyr\'s: the one loaded last\ndplyr::filter(d, x > 1)       # says exactly which one\nstats::filter(1:5, rep(1, 3)) # base R\'s: sums of 3 neighbours\n\n# Python, in the terminal:\n# uv init, uv add pandas, uv sync',
          why: 'stats and dplyr both have a filter(). The package loaded last wins. :: removes all doubt.', alt: 'pak::pak("dplyr") is a faster installer for R.', hood: 'uv writes pyproject.toml (what you want) and uv.lock (the exact versions). uv sync rebuilds the same .venv elsewhere.',
        }),
        predict('habits-p2', 'r', 'How should a script refer to its data?', '', ['"C:/Users/me/Desktop/data.csv"', '"data/data.csv", relative to the project', 'setwd() on the first line'], 1, 'Your Desktop does not exist on the examiner\'s laptop.'),
        idea('Debugging is a search', 'Halve the space each time.', {
          lang: 'r', code: '# 1. Read the last line of the error\n# 2. Make the smallest example that still fails\n# 3. Print what you think you know: str(x), type(x), x.shape\n# 4. Change one thing at a time\n# 5. Explain the code line by line to a rubber duck',
          why: 'Most bugs are a wrong belief about what a variable holds.', alt: 'Python: breakpoint(). R: browser().', hood: 'In the exam, saying this out loud earns trust, even when you are stuck.',
        }),
        predict('habits-p3', 'r', 'What makes a random result repeatable?', '', ['Running it twice', 'set.seed(1) in R, np.random.default_rng(1) in NumPy', 'Rounding'], 1, 'The same seed gives the same numbers. But R and Python use different generators, so they do not match each other.'),
      ],
      cards: [
        card('habits-k1', 'R: use filter from dplyr for sure', 'dplyr::filter(...)'),
        card('habits-k2', 'First three things to do when code fails', 'Read the error, shrink the example, print the variable and its type.'),
        card('habits-k3', 'What does uv sync do?', 'Builds the project environment with exactly the versions in uv.lock.'),
        oral('habits-k4', 'What makes an analysis reproducible?', 'Code instead of clicks, relative paths, recorded package versions, a fixed seed, and a document that renders from top to bottom in a fresh session.'),
      ],
    },
  ],
}
