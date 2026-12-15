import sys
tokens = [int(x) for x in sys.stdin.read().split()]
if tokens:
    m, n = tokens[0], tokens[1]
    a = tokens[2:2+m]
    b = tokens[2+m:2+m+n]
    merged = sorted(a + b)
    total = m + n
    if total % 2 == 1:
        median = float(merged[total // 2])
    else:
        median = (merged[total // 2 - 1] + merged[total // 2]) / 2.0
    print(f"{median:.1f}")
