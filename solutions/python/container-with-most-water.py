import sys
tokens = sys.stdin.read().split()
if tokens:
    n = int(tokens[0])
    h = [int(x) for x in tokens[1:1+n]]
    left, right, max_area = 0, n - 1, 0
    while left < right:
        area = min(h[left], h[right]) * (right - left)
        max_area = max(max_area, area)
        if h[left] < h[right]:
            left += 1
        else:
            right -= 1
    print(max_area)
