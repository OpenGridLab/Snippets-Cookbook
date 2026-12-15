#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int max_sum, current;
    scanf("%d", &max_sum);
    current = max_sum;
    for (int i = 1; i < n; i++) {
        int x;
        scanf("%d", &x);
        current = (x > current + x) ? x : current + x;
        if (current > max_sum) max_sum = current;
    }
    printf("%d\n", max_sum);
    return 0;
}
