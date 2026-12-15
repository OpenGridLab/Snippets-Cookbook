"""Helpers shared by validate.py, run_tests.py and new_problem.py."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "problems.json"
CATEGORIES = ROOT / "data" / "categories.json"
LANGUAGES = ROOT / "data" / "languages.json"
SOLUTIONS = ROOT / "solutions"
TESTS = ROOT / "tests"

# Lowercase words joined by single hyphens: "two-sum", "bfs-grid", "3-sum".
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

# The order fields are written in problems.json.
FIELD_ORDER = ["name", "title", "description", "category",
               "difficulty", "tags", "languages", "author"]


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def pascal_case(name):
    """two-sum -> TwoSum"""
    return "".join(part.capitalize() for part in name.split("-"))


def solution_filename(name, lang, ext):
    """The one place that decides a solution's file name.

    Java needs the file name to match the public class, and class names can't
    contain hyphens, so Java files use PascalCase. Everything else keeps the
    problem name. js/config.js has the same rule for the website.
    """
    base = pascal_case(name) if lang == "java" else name
    return f"{base}.{ext}"


def solution_path(name, lang, ext):
    return SOLUTIONS / lang / solution_filename(name, lang, ext)


def dump_manifest(data):
    """Write problems.json with one field per line and lists kept inline."""
    entries = []
    for p in data["problems"]:
        keys = [k for k in FIELD_ORDER if k in p] + [k for k in p if k not in FIELD_ORDER]
        fields = ",\n".join(
            f"      {json.dumps(k)}: {json.dumps(p[k], ensure_ascii=False)}" for k in keys
        )
        entries.append("    {\n" + fields + "\n    }")
    body = ",\n".join(entries)
    return '{\n  "problems": [\n' + body + ("\n" if body else "") + "  ]\n}\n"
