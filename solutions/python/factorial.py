def factorial(n):
    # n! = n * (n-1)!, and the chain stops at 0! = 1.
    if n <= 1:
        return 1
    return n * factorial(n - 1)


print(factorial(int(input())))
