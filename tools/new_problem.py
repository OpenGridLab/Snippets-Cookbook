#!/usr/bin/env python3
"""Add a new problem: a manifest entry plus starter files to fill in.

Usage:
    python3 tools/new_problem.py two-sum
    python3 tools/new_problem.py two-sum --languages python cpp
"""
import argparse
import sys

from common import (LANGUAGES, MANIFEST, NAME_RE, TESTS, dump_manifest, load_json,
                    pascal_case, solution_path)

TEMPLATES = {
    "c": "#include <stdio.h>\n\nint main(void) {\n    // TODO: write the solution\n    return 0;\n}\n",
    "cpp": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // TODO: write the solution\n}\n",
    "python": "# TODO: write the solution\n",
    "java": ("public class {class_name} {{\n    public static void main(String[] args) {{\n"
             "        // TODO: write the solution\n    }}\n}}\n"),
}


def main():
    parser = argparse.ArgumentParser(description="Create a new problem with starter files.")
    parser.add_argument("name", help="lowercase words joined by hyphens, like two-sum")
    parser.add_argument("--languages", nargs="+", metavar="LANG",
                        help="language keys to create (default: all in data/languages.json)")
    args = parser.parse_args()

    name = args.name
    if not NAME_RE.match(name):
        print("error: the name must be lowercase words joined by hyphens, like 'two-sum'")
        return 2

    languages = load_json(LANGUAGES)
    chosen = args.languages or list(languages)
    bad = [l for l in chosen if l not in languages]
    if bad:
        print(f"error: not in data/languages.json: {', '.join(bad)}")
        return 2
    if lang_is_java_unsafe(name, chosen):
        print(f"error: '{pascal_case(name)}' can't be a Java class name (it can't start with a digit)")
        return 2

    manifest = load_json(MANIFEST)
    if any(p["name"] == name for p in manifest["problems"]):
        print(f"error: '{name}' is already in problems.json")
        return 2

    files = {lang: solution_path(name, lang, languages[lang]["ext"]) for lang in chosen}
    test_dir = TESTS / name
    existing = [str(p) for p in [*files.values(), test_dir] if p.exists()]
    if existing:
        print("error: these already exist, nothing was changed:\n  " + "\n  ".join(existing))
        return 2

    manifest["problems"].append({
        "name": name,
        "title": "TODO " + name.replace("-", " ").title(),
        "description": "TODO",
        "category": "TODO",
        "difficulty": "TODO",
        "tags": ["TODO", "TODO"],
        "languages": chosen,
        "author": "TODO",
    })
    manifest["problems"].sort(key=lambda p: p["name"])
    MANIFEST.write_text(dump_manifest(manifest), encoding="utf-8")

    for lang, path in files.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        template = TEMPLATES.get(lang, "")
        path.write_text(template.format(class_name=pascal_case(name)) if "{class_name}" in template else template,
                        encoding="utf-8")
    test_dir.mkdir(parents=True)
    (test_dir / "input.txt").write_text("", encoding="utf-8")
    (test_dir / "expected.txt").write_text("", encoding="utf-8")

    print(f"Created '{name}'. Next:")
    print("  1. Fill in every TODO in problems.json")
    print("  2. Write the solutions:")
    for path in files.values():
        print(f"       {path.relative_to(path.parents[2])}")
    print(f"  3. Put the program's input in tests/{name}/input.txt (delete it if there is none)")
    print(f"     and its exact output in tests/{name}/expected.txt")
    print(f"  4. python3 tools/validate.py && python3 tools/run_tests.py {name}")
    return 0


def lang_is_java_unsafe(name, chosen):
    return "java" in chosen and not pascal_case(name).isidentifier()


if __name__ == "__main__":
    sys.exit(main())
