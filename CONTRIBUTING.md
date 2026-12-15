# Contributing a problem

Welcome. You can add a problem on your first day. You need Git, Python 3, and
whichever compilers you want to test with (gcc for C, g++ for C++, a JDK for Java).
Languages you don't have installed are skipped locally, and CI runs them all.

## Steps

1. **Fork** the repository on GitHub, then clone your fork.
2. Create a branch: `git switch -c add-two-sum`
3. Generate the starter files:

   ```bash
   python3 tools/new_problem.py two-sum
   # only some languages:
   python3 tools/new_problem.py two-sum --languages python cpp
   ```

   This adds an entry to `problems.json` (kept in alphabetical order) and creates
   one starter file per language plus `tests/two-sum/`.
4. **Fill in the manifest entry.** Replace every `TODO` in `problems.json`.
   See the field table in the README. Use your own GitHub username as `author`.
5. **Write the solutions** in `solutions/<language>/`. Follow `docs/STYLE_GUIDE.md`.
6. **Write the test.** Put what the program reads in `tests/two-sum/input.txt`
   (delete the file if the program reads nothing) and the exact output in
   `tests/two-sum/expected.txt`. Every language must print the same thing.
7. **Check your work:**

   ```bash
   python3 tools/validate.py
   python3 tools/run_tests.py two-sum
   ```

8. Preview the site if you like: `python3 -m http.server 8000`, then open
   <http://localhost:8000/#two-sum>.
9. Commit with a clear message and open a pull request:

   ```bash
   git add -A
   git commit -m "add: two-sum (python, cpp)"
   git push -u origin add-two-sum
   ```

CI runs the same two commands on your pull request. A maintainer reviews it.
Fix what they ask for, and once it merges the site updates by itself.

## Rules of thumb

- **One problem per pull request.** Everyone edits `problems.json`, so small
  pull requests keep merge conflicts rare.
- **Never rename a published problem.** The `name` is used in file names and
  shared links.
- **Original work only.** Write your own code and your own description.
- **Deterministic output.** No random numbers, no current time.
- **Standard library only.**
- **Under about 30 lines per file.** Validation warns above that.
- **New category?** Add it to `data/categories.json` in the same pull request.
  A category appears on the site once it has at least one problem.
- **New language?** See "Adding a language" in `docs/ARCHITECTURE.md`.

## Definition of done

- [ ] Manifest entry is complete and valid
- [ ] Every listed language has a solution file with the exact expected name
- [ ] `expected.txt` matches the real output
- [ ] Validation and tests pass locally and in CI
- [ ] Under about 30 lines per file
- [ ] Original work, written by you

## Reviewing

Be kind. Everyone here is learning. Say what is good, then what to change, and
say why. If CI is red, we don't merge.
