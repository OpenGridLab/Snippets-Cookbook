# Style guide

A solution is a recipe, not a lecture. Someone should be able to copy it,
run it, and understand it in a minute.

## The rules

1. **Complete and runnable.** Copy, paste, run, and it works.
2. **Deterministic output.** Same output every time.
3. **Short.** Aim for under 30 lines.
4. **Comments only where they help.** Explain the *why*, not the obvious.
   Good: `// j starts after i, so no pair repeats`. Bad: `// add one to i`.
5. **Standard library only.**
6. **Original work.** Your own code, your own description.

## Descriptions in `problems.json`

One or two sentences, in your own words, saying what the program does.
Say what is read and what is printed when it isn't obvious.

## Reading input

Tests feed `input.txt` to the program on standard input. The common patterns:

| Language | Read one number | Read one line |
|---|---|---|
| C | `scanf("%d", &n);` | `fgets(s, sizeof s, stdin);` (then strip the newline) |
| C++ | `cin >> n;` | `getline(cin, s);` |
| Python | `n = int(input())` | `s = input()` |
| Java | `in.nextInt()` | `in.nextLine()` (with a `Scanner in = new Scanner(System.in)`) |

Keep the input format identical across languages, since they share one `input.txt`.

## Naming

- Problem names: `two-sum`, `reverse-string`. Lowercase words joined by hyphens.
- Java: file `TwoSum.java`, class `public class TwoSum`. The tools convert for you.
- Tags: 2 to 6 lowercase keywords people would search for: `array`, `hash-map`, `loop`.

## Output

Print exactly what `expected.txt` holds. Trailing newlines at the very end of
the output are ignored; everything else must match.
