# Architecture

The site is plain HTML, CSS and JavaScript with no build step. The content is
data: one manifest and one folder of solution files per language.

## Data flow

```
index.html
   └─ js/app.js            startup, routing, wiring
        ├─ js/data.js      fetches problems.json + data/*.json once,
        │                  fetches a solution file only when it is shown
        ├─ js/state.js     search, filters, theme, chosen language, open problem
        ├─ js/search.js    pure search and filter functions
        ├─ js/ui.js        draws the filter panel contents, cards, problem page
        ├─ js/panel.js     opens and closes the sort-and-filter panel
        ├─ js/copy.js      copy-to-clipboard button
        └─ js/config.js    site settings and the file-name rule
```

- **Start:** `data.js` loads `problems.json`, `data/categories.json` and
  `data/languages.json` in parallel. Search and filters then run in memory.
- **Sort and filter panel:** the Filters button next to the search bar opens it (a dropdown on wide screens, a bottom sheet on phones). Category, language, level and sort all live in `js/state.js` and are applied by `js/search.js`.
- **List view:** loads no solution files at all. Cards render in chunks of
  `CONFIG.pageSize`.
- **Problem view (`#two-sum`):** loads one file, either the language the person
  last chose or `CONFIG.defaultLanguage`. Other languages load when their tab is
  tapped, then stay in a cache.
- **Only listed files are requested.** For a problem `name` and a language in its
  `languages` list, the path is `solutions/<language>/<file>`. Nothing is scanned.
- **Highlighting** (vendored highlight.js, in `vendor/highlight/`) runs only on
  the code being shown. The colours live in `css/styles.css`.
- **Links:** only `#name` is used. No hash means the list.

## The file-name rule

`solutionFileName()` in `js/config.js` and `solution_filename()` in
`tools/common.py` are the only places that turn a problem name into a file name.
They must stay in sync. Java files are PascalCase (`two-sum` becomes `TwoSum`),
everything else keeps the problem name.

## Tooling

| Script | Job |
|---|---|
| `tools/validate.py` | Structure: valid JSON, unique and sorted names, known categories and languages, every listed file exists, every file in `solutions/` is listed, tests exist, no `TODO` left |
| `tools/run_tests.py` | Compiles and runs each solution, compares output with `tests/<name>/expected.txt` |
| `tools/new_problem.py` | Creates the manifest entry and starter files |
| `tools/common.py` | Paths, the name rule, and the manifest writer shared by the three scripts |

## CI

- `check.yml` runs validate and tests on every pull request. It is also called
  by `deploy.yml`.
- `deploy.yml` runs on every push to `main`: check first, then publish the site
  files (`index.html`, `problems.json`, `css/`, `js/`, `data/`, `solutions/`,
  `vendor/`) to GitHub Pages. `tests/` and `tools/` are not published.

## Adding a language

1. Add one line to `data/languages.json` (key = folder name).
2. Create `solutions/<key>/`.
3. Add a rule to `RUNNERS` in `tools/run_tests.py` (what to install, how to compile and run).
4. Install the compiler in `.github/workflows/check.yml` if CI doesn't have it.
5. Check that the vendored highlight.js knows the language (`hljs.getLanguage('<key>')`).
   If it doesn't, vendor a build that includes it.
6. If the language needs a special file name like Java does, update both
   file-name functions above.

## Turning on the site

1. Set `repoUrl` in `js/config.js` so the GitHub link appears in the header.
2. In the repository settings, set Pages to "GitHub Actions".
3. Push to `main`.
