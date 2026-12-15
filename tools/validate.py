#!/usr/bin/env python3
"""Check the structure of the repository: manifest, names, files and tests.

Usage:
    python3 tools/validate.py
"""
import json
import re
import sys

from common import (CATEGORIES, LANGUAGES, MANIFEST, NAME_RE, SOLUTIONS, TESTS,
                    FIELD_ORDER, load_json, solution_filename, pascal_case)

DIFFICULTIES = {"beginner", "intermediate", "advanced"}
AUTHOR_RE = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
MAX_LINES = 30

errors = []
warnings = []


def error(msg):
    errors.append(msg)


def read_json(path):
    try:
        return load_json(path)
    except FileNotFoundError:
        error(f"{path.name}: file not found")
    except json.JSONDecodeError as e:
        error(f"{path.name}: invalid JSON (line {e.lineno}, column {e.colno}): {e.msg}")
    return None


def contains_todo(value):
    if isinstance(value, str):
        return "TODO" in value
    if isinstance(value, list):
        return any(contains_todo(v) for v in value)
    return False


def check_categories(categories):
    ids = set()
    if not isinstance(categories, list):
        error("categories.json must be a list of {id, label} objects")
        return ids
    for c in categories:
        if not (isinstance(c, dict) and isinstance(c.get("id"), str) and isinstance(c.get("label"), str)):
            error(f"categories.json: every entry needs a text 'id' and 'label' (got {c!r})")
            continue
        if c["id"] in ids:
            error(f"categories.json: duplicate id '{c['id']}'")
        ids.add(c["id"])
    return ids


def check_languages(languages):
    if not isinstance(languages, dict):
        error("languages.json must be an object like {\"python\": {\"label\": \"Python\", \"ext\": \"py\"}}")
        return {}
    good = {}
    for key, v in languages.items():
        if not (isinstance(v, dict) and isinstance(v.get("label"), str) and isinstance(v.get("ext"), str)):
            error(f"languages.json: '{key}' needs a text 'label' and 'ext'")
            continue
        good[key] = v
    return good


def check_problem(i, p, cat_ids, languages, seen, expected_files):
    if not isinstance(p, dict):
        error(f"problems[{i}] must be an object")
        return None
    name = p.get("name")
    where = f"problem '{name}'" if isinstance(name, str) else f"problems[{i}]"

    missing = [f for f in FIELD_ORDER if f not in p]
    if missing:
        error(f"{where}: missing field(s): {', '.join(missing)}")
    unknown = [f for f in p if f not in FIELD_ORDER]
    if unknown:
        error(f"{where}: unknown field(s): {', '.join(unknown)}")

    for field in ("name", "title", "description", "category", "difficulty", "author"):
        if field in p and (not isinstance(p[field], str) or not p[field].strip()):
            error(f"{where}: '{field}' must be non-empty text")

    for field, value in p.items():
        if contains_todo(value):
            error(f"{where}: '{field}' still contains TODO")

    if isinstance(name, str):
        if not NAME_RE.match(name):
            error(f"{where}: name must be lowercase words joined by hyphens (like 'two-sum')")
        if name in seen:
            error(f"{where}: duplicate name")
        seen.add(name)

    if isinstance(p.get("category"), str) and p["category"] not in cat_ids:
        error(f"{where}: category '{p['category']}' is not in data/categories.json")
    if isinstance(p.get("difficulty"), str) and p["difficulty"] not in DIFFICULTIES:
        error(f"{where}: difficulty must be one of {', '.join(sorted(DIFFICULTIES))}")
    if isinstance(p.get("author"), str) and p["author"].strip() and not AUTHOR_RE.match(p["author"]):
        error(f"{where}: author must be a GitHub username (letters, digits, hyphens)")

    tags = p.get("tags")
    if "tags" in p:
        if not (isinstance(tags, list) and all(isinstance(t, str) for t in tags)):
            error(f"{where}: tags must be a list of text")
        else:
            if not 2 <= len(tags) <= 6:
                error(f"{where}: needs 2 to 6 tags (has {len(tags)})")
            if len(set(tags)) != len(tags):
                error(f"{where}: duplicate tags")
            for t in tags:
                if not NAME_RE.match(t):
                    error(f"{where}: tag '{t}' must be lowercase words joined by hyphens")

    langs = p.get("languages")
    if "languages" in p:
        if not (isinstance(langs, list) and langs and all(isinstance(l, str) for l in langs)):
            error(f"{where}: languages must be a non-empty list of text")
        else:
            if len(set(langs)) != len(langs):
                error(f"{where}: duplicate languages")
            for lang in langs:
                if lang not in languages:
                    error(f"{where}: language '{lang}' is not in data/languages.json")
                    continue
                if not isinstance(name, str) or not NAME_RE.match(name):
                    continue
                if lang == "java" and not pascal_case(name).isidentifier():
                    error(f"{where}: '{pascal_case(name)}' is not a valid Java class name "
                          f"(it can't start with a digit)")
                    continue
                filename = solution_filename(name, lang, languages[lang]["ext"])
                expected_files[lang].add(filename)
                path = SOLUTIONS / lang / filename
                if not path.is_file():
                    error(f"{where}: missing file solutions/{lang}/{filename}")
                else:
                    lines = len(path.read_text(encoding="utf-8").splitlines())
                    if lines > MAX_LINES:
                        warnings.append(f"solutions/{lang}/{filename} has {lines} lines "
                                        f"(aim for under {MAX_LINES})")

    if isinstance(name, str) and NAME_RE.match(name):
        expected = TESTS / name / "expected.txt"
        if not expected.is_file():
            error(f"{where}: missing tests/{name}/expected.txt")
        elif not expected.read_text(encoding="utf-8").strip():
            error(f"{where}: tests/{name}/expected.txt is empty")
    return name


def check_unlisted_files(languages, expected_files, names):
    # Only folders for languages in languages.json count. Others are ignored.
    for lang in languages:
        folder = SOLUTIONS / lang
        if not folder.is_dir():
            continue
        for f in sorted(folder.iterdir()):
            if f.name.startswith(".") or not f.is_file():
                continue
            if f.name not in expected_files[lang]:
                error(f"solutions/{lang}/{f.name} is not listed in problems.json "
                      f"(check the file name and the problem's languages)")
    if TESTS.is_dir():
        for d in sorted(TESTS.iterdir()):
            if d.is_dir() and not d.name.startswith(".") and d.name not in names:
                error(f"tests/{d.name} has no entry in problems.json")


def main():
    manifest = read_json(MANIFEST)
    categories = read_json(CATEGORIES)
    languages = read_json(LANGUAGES)
    if manifest is None or categories is None or languages is None:
        return report(0, 0)

    cat_ids = check_categories(categories)
    languages = check_languages(languages)

    problems = manifest.get("problems") if isinstance(manifest, dict) else None
    if not isinstance(problems, list):
        error('problems.json must look like {"problems": [ ... ]}')
        return report(0, 0)

    seen = set()
    expected_files = {lang: set() for lang in languages}
    names = []
    for i, p in enumerate(problems):
        name = check_problem(i, p, cat_ids, languages, seen, expected_files)
        if isinstance(name, str):
            names.append(name)

    for a, b in zip(names, names[1:]):
        if a > b:
            error(f"problems.json must be in alphabetical order by name ('{b}' should come before '{a}')")
            break

    check_unlisted_files(languages, expected_files, set(names))
    return report(len(problems), sum(len(v) for v in expected_files.values()))


def report(problem_count, file_count):
    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"error: {e}")
    if errors:
        print(f"\n{len(errors)} problem(s) found.")
        return 1
    print(f"OK: {problem_count} problems, {file_count} solution files checked.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
