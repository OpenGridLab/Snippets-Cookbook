_, target = map(int, input().split())
nums = list(map(int, input().split()))

# Remember each number's index. For every new number, check whether
# the number it needs was already seen.
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i
else:
    print("no answer")
