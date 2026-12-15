import sys
tokens = [int(x) for x in sys.stdin.read().split()]
if tokens:
    k = tokens[0]
    idx = 1
    all_nums = []
    for _ in range(k):
        sz = tokens[idx]
        all_nums.extend(tokens[idx+1:idx+1+sz])
        idx += 1 + sz
    all_nums.sort()
    print(" ".join(map(str, all_nums)))
