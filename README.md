# CodePantry

**Short, tested solutions to common programming problems, in the languages we study. Search it, copy it, learn from it.**

Built by students for the students. Free and open source.

> **Status:** early version. The site, the tooling and 3 starter problems work. This README is the project plan, and we are now growing the problem list toward 50.

---

## Why this exists

Every first-year student hits the same wall: "How do I read a file in C++?", "How do I reverse a string in Python?", "How do I solve Two Sum in Java?" The answers exist, but they are scattered across blog posts, videos and forum threads that are long, outdated, or written for experts.

CodePantry is one clean place where:

- every solution is **short**, usually under 30 lines
- every solution is **tested**, because CI actually runs it and checks the output
- the same problem is shown in **several languages side by side**
- a beginner can **find it in seconds** by searching or filtering
- anyone in the department can **contribute** by opening a pull request

It also doubles as the team's first real project: it teaches Git workflow, code review, frontend basics and CI/CD, with no backend needed to start.

---

## Goals and non-goals

**Goals**

- A fast, mobile-friendly static site that stays quick even with hundreds of problems
- At least 50 tested problems across 3 or more languages at launch
- A contribution process so simple that a first-semester student can add a problem on day one
- Automatic testing, so a broken solution can never be published

**Non-goals (for now)**

- No accounts, no logins, no database
- No in-browser code execution
- No tutorials or long explanations. A solution is a recipe, not a lecture
- No copied code or copied problem statements. Everything is written by us

---

## How the data is organised

The whole site is driven by **one manifest file, `problems.json`**, plus **one folder per language** that holds the solution files.

The site never scans folders and never guesses. It reads the manifest, and loads only the files the manifest names.

### `problems.json`

```json
{
  "problems": [
    {
      "name": "two-sum",
      "title": "Two Sum",
      "description": "Given a list of numbers and a target, find the two numbers that add up to the target.",
      "category": "arrays",
      "difficulty": "beginner",
      "tags": ["array", "hash-map", "loop"],
      "languages": ["c", "cpp", "python", "java"],
      "author": "github-username"
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `name` | Unique id. Lowercase, hyphens only. It is used in file names and links, so **never change it after publishing** |
| `title` | The readable name shown on the site |
| `description` | One or two sentences, written in your own words |
| `category` | One id from `data/categories.json` |
| `difficulty` | `beginner`, `intermediate` or `advanced` |
| `tags` | 2 to 6 search keywords |
| `languages` | The languages this problem has a solution in. **Only these are loaded** |
| `author` | Your GitHub username, so you get credit |

### Solution files

```
solutions/
├── c/
│   └── two-sum.c
├── cpp/
│   └── two-sum.cpp
├── python/
│   └── two-sum.py
└── java/
    └── TwoSum.java
```

**The rule:** for a problem named `two-sum` with `"python"` in its `languages`, the site loads exactly `solutions/python/two-sum.py`, and nothing else.

- If a language is **not** listed in `languages`, the site never requests its file, even if the file exists
- If a language folder is **not** in `data/languages.json` (for example `rust/`), the site ignores it completely
- If a language is listed but its file is **missing**, CI fails the pull request

**Java exception:** Java requires the file name to match the public class name, and class names can't contain hyphens. So Java files use PascalCase: `two-sum` becomes `TwoSum.java` with `public class TwoSum`. The conversion is automatic and lives in one function, so nobody has to think about it.

### Supported languages: `data/languages.json`

```json
{
  "c":      { "label": "C",      "ext": "c" },
  "cpp":    { "label": "C++",    "ext": "cpp" },
  "python": { "label": "Python", "ext": "py" },
  "java":   { "label": "Java",   "ext": "java" }
}
```

The key is the folder name and the value of `languages` in `problems.json`. Adding a new language later means adding one line here, one folder, and one rule in `tools/run_tests.py`.

### Solution rules

1. **Complete and runnable.** Copy, paste, run, and it works
2. **Deterministic output.** Same output every time, so no random numbers or current time
3. **Short.** Aim for under 30 lines
4. **Comments only where they help.** Explain the *why*, not the obvious
5. **Standard library only.** No external packages
6. **Original work.** Write your own code and your own problem description

---

## How testing works

The tests are what make CodePantry trustworthy.

```
tests/
└── two-sum/
    ├── input.txt        (optional: what the program reads)
    └── expected.txt     (the exact output every solution must print)
```

All languages share the **same** `expected.txt`. If the Python and Java solutions print different things, one of them is wrong.

1. For each problem and each listed language, `tools/run_tests.py` compiles (if needed) and runs the solution
2. It feeds in `input.txt` if there is one
3. It compares the real output to `expected.txt`
4. If anything fails, the pull request is blocked

`tools/validate.py` separately checks the structure: valid JSON, unique names, every listed file exists, every file in `solutions/` is listed, and every name follows the rules.

Run both locally before you push:

```bash
python3 tools/validate.py                  # check the structure
python3 tools/run_tests.py                 # test everything
python3 tools/run_tests.py two-sum         # test one problem
```

You need Python 3 plus whichever compilers you want to test (gcc for C, g++ for C++, a JDK for Java). Languages you don't have installed are skipped locally, but CI runs them all.

---

## How the website stays fast

Speed is a feature here. The rules:

1. **One small manifest.** The page fetches `problems.json` once. At 200 problems that is only a few dozen KB, and search and filters run on it in memory
2. **Code is loaded on demand.** The list view loads no solution files at all. Opening a problem loads **one** file, the default language (or the language you last chose)
3. **Other languages load when tapped.** Switching to the Java tab fetches `TwoSum.java` the first time, then reuses it from memory
4. **Only listed files are ever requested.** No directory scanning, no guessing, no 404s
5. **Long lists render in chunks** if we ever get a lot of problems
6. **Syntax highlighting runs only on the code being shown**, never on the whole page

---

## Features

- Browse problems by category
- Search by title, tag or description
- A Filters button next to the search bar opens a panel to filter by category, language and level, and to sort by level (a bottom sheet on phones)
- Language tabs on each problem: switch between C, C++, Python and Java
- One-tap **Copy** button
- Light and dark mode, remembered between visits
- Fully responsive and keyboard friendly
- Shareable links to a problem (for example `/#two-sum`)

---

## Tech stack

Deliberately simple, so everyone on the team can understand all of it.

| Part | Choice | Why |
|---|---|---|
| Site | Plain HTML, CSS and JavaScript | No build step, nothing to break, easy to learn |
| Data | `problems.json` and files in `solutions/` | Content contributors never touch site code |
| Tooling | Python 3 scripts in `tools/` | Validation, test running, creating new problems |
| Automation | GitHub Actions | Tests every pull request and deploys the site |
| Hosting | GitHub Pages (free) | Free, and deploys straight from the repository |
| Highlighting | highlight.js 11.11.1, copied into `vendor/highlight/` | Readable code without writing our own, and no outside requests |

---

## Directory tree

```
codepantry/
│
├── README.md                     this file
├── LICENSE                       MIT license
├── CONTRIBUTING.md               step-by-step guide for adding a problem
│
├── index.html                    page shell, loads the scripts below
├── problems.json                 THE MANIFEST: every problem and its languages
│
├── css/
│   └── styles.css                all styling (colors are CSS variables)
│
├── js/
│   ├── config.js                 site title, version, repo link, Java name rule
│   ├── data.js                   loads problems.json and solution files on demand
│   ├── state.js                  current search, filters, theme, chosen language
│   ├── search.js                 search and filter logic
│   ├── ui.js                     renders the list, cards and language tabs
│   ├── panel.js                  opens and closes the sort-and-filter panel
│   ├── copy.js                   copy-to-clipboard button
│   └── app.js                    startup
│
├── data/
│   ├── categories.json           the list of categories
│   └── languages.json            supported languages, labels, file extensions
│
├── solutions/                    one folder per language
│   ├── c/
│   │   └── two-sum.c
│   ├── cpp/
│   │   └── two-sum.cpp
│   ├── python/
│   │   └── two-sum.py
│   └── java/
│       └── TwoSum.java
│
├── tests/                        used by CI only, never loaded by the site
│   └── two-sum/
│       ├── input.txt
│       └── expected.txt
│
├── vendor/
│   └── highlight/                highlight.js, pinned to one version, with its license
│
├── tools/
│   ├── common.py                 paths, the file-name rule and the manifest writer
│   ├── new_problem.py            adds a manifest entry and creates starter files
│   ├── validate.py               checks the manifest, names and files
│   └── run_tests.py              runs every solution and checks its output
│
├── docs/
│   ├── STYLE_GUIDE.md            how we write solutions
│   └── ARCHITECTURE.md           how the pieces fit together
│
└── .github/
    ├── workflows/
    │   ├── check.yml             on every pull request: validate and test
    │   └── deploy.yml            on every push to main: publish the site
    ├── ISSUE_TEMPLATE/
    │   ├── new-problem.md        "I want to add a problem"
    │   └── bug-report.md
    └── PULL_REQUEST_TEMPLATE.md  checklist shown on every pull request
```

### Categories to start with

Stored in `data/categories.json`. We can grow this list later.

| id | Examples |
|---|---|
| `basics` | print, variables, user input, swap two numbers |
| `strings` | reverse, palindrome check, count vowels, split and join |
| `arrays` | two sum, find min and max, remove duplicates, rotate |
| `sorting-searching` | bubble sort, binary search, sort by key |
| `file-io` | read a file, write a file, count words |
| `data-structures` | stack, queue, linked list, hash map usage |
| `recursion` | factorial, Fibonacci, tower of Hanoi |
| `oop` | class and object, inheritance, interfaces |
| `math` | prime check, GCD, power |
| `errors` | try and catch, custom exceptions, input validation |

---

## How to contribute a problem

Full steps are in `CONTRIBUTING.md`. The short version:

1. **Fork** the repository and clone your fork
2. Run `python3 tools/new_problem.py two-sum`. It adds an entry to `problems.json` (kept in alphabetical order) and creates starter files
3. Fill in the manifest entry, write your solution file(s), and put the exact output in `tests/two-sum/expected.txt`
4. Run `python3 tools/validate.py` and `python3 tools/run_tests.py two-sum`
5. Commit on a new branch with a clear message, such as `add: two-sum (python, cpp)`
6. Open a **pull request**. The CI checks run automatically
7. A maintainer reviews it. Fix anything they ask for, and once it's approved and merged, the site updates by itself

**One problem per pull request.** Since everyone edits `problems.json`, small pull requests keep merge conflicts rare and easy to fix.

**Definition of done**

- [ ] Manifest entry is complete and valid
- [ ] Every listed language has a solution file with the exact expected name
- [ ] `expected.txt` matches the real output
- [ ] Validation and tests pass locally and in CI
- [ ] Under about 30 lines per file
- [ ] Original work, written by you

---

## Running the site locally

```bash
git clone https://github.com/<org-name>/codepantry.git
cd codepantry
python3 -m http.server 8000         # then open http://localhost:8000
```

There is no build step. Open it through a server, not by double-clicking `index.html`, because the page loads its data with `fetch`.

---

## Roadmap

**Phase 0: Setup**
- Create the repository in the organization
- Add the license, this README and `CONTRIBUTING.md`
- Protect the `main` branch: changes only through reviewed pull requests
- Create the issue and pull request templates

**Phase 1: Tooling and first content**
- Write `new_problem.py`, `validate.py` and `run_tests.py`
- Add the GitHub Actions checks
- Write the first 10 problems by hand to prove the format works

**Phase 2: The website**
- Page layout, problem list and problem view with language tabs
- Search, filters, copy button
- Light and dark mode, mobile polish, accessibility pass

**Phase 3: Launch**
- Reach 50 problems
- Deploy and test on real phones
- Share with the department and ask classmates to contribute

---

## Quality rules (the short version)

- If CI is red, we don't merge
- One problem per pull request keeps reviews easy
- No copied code and no copied problem statements. Write your own
- Be kind in reviews. Everyone here is learning

---

## License

Released under the **MIT License**, so anyone can use, study, change and share it. See `LICENSE`.

Every problem is credited to its author through the `author` field in `problems.json`.

---

<div align="center">

**CodePantry** · built by students, for students

</div>
