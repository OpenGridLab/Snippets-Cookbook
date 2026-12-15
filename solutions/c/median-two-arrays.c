#include <stdio.h>
int main() {
    int m, n;
    if (scanf("%d %d", &m, &n) != 2) return 0;
    int a[100], b[100], merged[200];
    for (int i = 0; i < m; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n; i++) scanf("%d", &b[i]);
    int i = 0, j = 0, k = 0;
    while (i < m && j < n) merged[k++] = (a[i] < b[j]) ? a[i++] : b[j++];
    while (i < m) merged[k++] = a[i++];
    while (j < n) merged[k++] = b[j++];
    int total = m + n;
    if (total % 2 == 1) printf("%.1f\n", (double)merged[total / 2]);
    else printf("%.1f\n", (merged[total / 2 - 1] + merged[total / 2]) / 2.0);
    return 0;
}
