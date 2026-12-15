import sys
s = sys.stdin.read()
filtered = [ch.lower() for ch in s if ch.isalnum()]
print("true" if filtered == filtered[::-1] else "false")
