import sys
s = sys.stdin.read().strip()
last = {}
max_len = start = 0
for i, ch in enumerate(s):
    if ch in last and last[ch] >= start:
        start = last[ch] + 1
    last[ch] = i
    max_len = max(max_len, i - start + 1)
print(max_len)
