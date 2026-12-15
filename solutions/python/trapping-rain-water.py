import sys
tokens = [int(x) for x in sys.stdin.read().split()]
if tokens:
    n = tokens[0]
    h = tokens[1:1+n]
    left, right = 0, n - 1
    left_max = right_max = water = 0
    while left < right:
        if h[left] < h[right]:
            if h[left] >= left_max:
                left_max = h[left]
            else:
                water += left_max - h[left]
            left += 1
        else:
            if h[right] >= right_max:
                right_max = h[right]
            else:
                water += right_max - h[right]
            right -= 1
    print(water)
