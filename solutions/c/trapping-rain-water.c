#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int h[100];
    for (int i = 0; i < n; i++) scanf("%d", &h[i]);
    int left = 0, right = n - 1, left_max = 0, right_max = 0, water = 0;
    while (left < right) {
        if (h[left] < h[right]) {
            if (h[left] >= left_max) left_max = h[left];
            else water += left_max - h[left];
            left++;
        } else {
            if (h[right] >= right_max) right_max = h[right];
            else water += right_max - h[right];
            right--;
        }
    }
    printf("%d\n", water);
    return 0;
}
