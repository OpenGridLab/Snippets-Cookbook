#include <stdio.h>

// n! = n * (n-1)!, and the chain stops at 0! = 1.
// A 64-bit integer holds the result up to 20!; beyond that it overflows.
long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%lld\n", factorial(n));
    return 0;
}
