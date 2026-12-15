import sys
s = sys.stdin.read().strip()
stack = []
pairs = {')': '(', ']': '[', '}': '{'}
ok = True
for ch in s:
    if ch in '([{':
        stack.append(ch)
    elif ch in ')]}':
        if not stack or stack[-1] != pairs[ch]:
            ok = False
            break
        stack.pop()
if stack:
    ok = False
print("true" if ok else "false")
