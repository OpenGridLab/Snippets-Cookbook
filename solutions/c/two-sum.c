#include <stdio.h>

int main(void) {
    int n, target, nums[100];
    scanf("%d %d", &n, &target);
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);

    // Try every pair once: j always starts after i, so no pair repeats.
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("%d %d\n", i, j);
                return 0;
            }
        }
    }
    printf("no answer\n");
    return 0;
}
