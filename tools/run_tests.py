#!/usr/bin/env python3
"""Run every solution and compare its output with tests/<name>/expected.txt.

Usage:
    python3 tools/run_tests.py             # every problem
    python3 tools/run_tests.py two-sum     # one or more problems

Languages whose compiler isn't installed are skipped on your machine.
In CI (the CI environment variable is set) a missing compiler is a failure.

Output is compared exactly, except that line endings are normalised and
trailing newlines at the very end are ignored.
"""
import difflib
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from common import LANGUAGES, MANIFEST, TESTS, load_json, solution_path

COMPILE_TIMEOUT = 60
RUN_TIMEOUT = 10
IN_CI = bool(os.environ.get("CI"))


# One rule per language. Each planner returns (compile command or None, run command).
def plan_c(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["gcc", "-std=c11", "-o", str(exe), str(src), "-lm"], [str(exe)]


def plan_cpp(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["g++", "-std=c++17", "-o", str(exe), str(src)], [str(exe)]


def plan_python(src, work):
    return None, [sys.executable, str(src)]


def plan_java(src, work):
    # The file name equals the public class name, so the class name is the stem.
    return ["javac", "-d", str(work), str(src)], ["java", "-cp", str(work), src.stem]


def plan_js(src, work):
    return None, ["node", str(src)]


def plan_rust(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["rustc", "-O", "-o", str(exe), str(src)], [str(exe)]


def plan_go(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["go", "build", "-o", str(exe), str(src)], [str(exe)]


def plan_ts(src, work):
    return None, ["node", str(src)]


def plan_swift(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["swiftc", "-o", str(exe), str(src)], [str(exe)]


def plan_kotlin(src, work):
    jar = work / "prog.jar"
    return ["kotlinc", str(src), "-include-runtime", "-d", str(jar)], ["java", "-jar", str(jar)]


def plan_ruby(src, work):
    return None, ["ruby", str(src)]


def plan_php(src, work):
    return None, ["php", str(src)]


def plan_cs(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["csc", f"/out:{exe}", str(src)], [str(exe)]


def plan_scala(src, work):
    return ["scalac", "-d", str(work), str(src)], ["scala", "-cp", str(work), "Main"]


def plan_hs(src, work):
    exe = work / ("prog.exe" if os.name == "nt" else "prog")
    return ["ghc", "-outputdir", str(work), "-o", str(exe), str(src)], [str(exe)]


# language key -> (programs that must be installed, planner)
RUNNERS = {
    "c": (["gcc"], plan_c),
    "cpp": (["g++"], plan_cpp),
    "python": ([], plan_python),
    "java": (["javac", "java"], plan_java),
    "js": (["node"], plan_js),
    "rust": (["rustc"], plan_rust),
    "go": (["go"], plan_go),
    "ts": (["node"], plan_ts),
    "swift": (["swiftc"], plan_swift),
    "kotlin": (["kotlinc", "java"], plan_kotlin),
    "ruby": (["ruby"], plan_ruby),
    "php": (["php"], plan_php),
    "cs": (["csc"], plan_cs),
    "scala": (["scalac", "scala"], plan_scala),
    "hs": (["ghc"], plan_hs),
}


def indent(text, prefix="      "):
    lines = text.strip().splitlines()[:15]
    return "\n".join(prefix + line for line in lines)


def normalise(text):
    return text.replace("\r\n", "\n").rstrip("\n")


def run_solution(lang, src, stdin_text):
    """Return ('ok', stdout), ('fail', reason) or ('skip', reason)."""
    tools, plan = RUNNERS[lang]
    missing = [t for t in tools if shutil.which(t) is None]
    if missing:
        reason = f"{', '.join(missing)} not installed"
        return ("fail" if IN_CI else "skip"), reason

    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        compile_cmd, run_cmd = plan(src, work)
        try:
            if compile_cmd:
                c = subprocess.run(compile_cmd, capture_output=True, text=True,
                                   encoding="utf-8", errors="replace", timeout=COMPILE_TIMEOUT)
                if c.returncode != 0:
                    return "fail", "did not compile:\n" + indent(c.stderr or c.stdout)
            r = subprocess.run(run_cmd, input=stdin_text, capture_output=True, text=True,
                               encoding="utf-8", errors="replace", timeout=RUN_TIMEOUT, cwd=work)
        except subprocess.TimeoutExpired:
            return "fail", f"took longer than {RUN_TIMEOUT} seconds"
        if r.returncode != 0:
            return "fail", f"exited with code {r.returncode}:\n" + indent(r.stderr)
        return "ok", r.stdout


def main(argv):
    manifest = load_json(MANIFEST)
    languages = load_json(LANGUAGES)
    problems = {p["name"]: p for p in manifest["problems"]}

    wanted = argv or list(problems)
    unknown = [n for n in wanted if n not in problems]
    if unknown:
        print(f"error: not in problems.json: {', '.join(unknown)}")
        return 2

    counts = {"ok": 0, "fail": 0, "skip": 0}
    for name in wanted:
        p = problems[name]
        print(name)
        expected = normalise((TESTS / name / "expected.txt").read_text(encoding="utf-8"))
        input_file = TESTS / name / "input.txt"
        stdin_text = input_file.read_text(encoding="utf-8") if input_file.is_file() else ""

        for lang in p["languages"]:
            if lang not in RUNNERS:
                status, detail = "fail", "no runner yet. Add one to RUNNERS in tools/run_tests.py"
            else:
                src = solution_path(name, lang, languages[lang]["ext"])
                if not src.is_file():
                    status, detail = "fail", f"missing file {src.name}"
                else:
                    status, detail = run_solution(lang, src, stdin_text)
                    if status == "ok":
                        actual = normalise(detail)
                        if actual == expected:
                            detail = ""
                        else:
                            status = "fail"
                            diff = difflib.unified_diff(
                                expected.splitlines(), actual.splitlines(),
                                "expected", "actual", lineterm="", n=0)
                            detail = "output differs:\n" + indent("\n".join(diff))
            counts[status] += 1
            if status == "ok":
                print(f"  {lang:<8} pass")
            elif status == "skip":
                print(f"  {lang:<8} skip ({detail})")
            else:
                print(f"  {lang:<8} FAIL")
                print(indent(detail, "      "))

    print(f"\n{counts['ok']} passed, {counts['fail']} failed, {counts['skip']} skipped")
    return 1 if counts["fail"] else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
