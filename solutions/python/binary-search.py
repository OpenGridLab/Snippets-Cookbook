import sys
tokens = sys.stdin.read().split()
if tokens:
    n, target = int(tokens[0]), int(tokens[1])
    nums = [int(x) for x in tokens[2:2+n]]
    low, high, ans = 0, n - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            ans = mid
            break
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    print(ans)
