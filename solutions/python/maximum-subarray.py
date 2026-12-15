import sys
tokens = [int(x) for x in sys.stdin.read().split()]
if tokens:
    n = tokens[0]
    nums = tokens[1:1+n]
    max_sum = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        max_sum = max(max_sum, current)
    print(max_sum)
