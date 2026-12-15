#include <stdio.h>
int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int h[100];
    for (int i = 0; i < n; i++) scanf("%d", &h[i]);
    int left = 0, right = n - 1, max_area = 0;
    while (left < right) {
        int height = h[left] < h[right] ? h[left] : h[right];
        int area = height * (right - left);
        if (area > max_area) max_area = area;
        if (h[left] < h[right]) left++;
        else right--;
    }
    printf("%d\n", max_area);
    return 0;
}
