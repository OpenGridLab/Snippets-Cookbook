#include <stdio.h>
#include <stdlib.h>
int cmp(const void *a, const void *b) { return (*(int*)a - *(int*)b); }
int main() {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    int arr[300], total = 0;
    for (int i = 0; i < k; i++) {
        int size;
        scanf("%d", &size);
        for (int j = 0; j < size; j++) scanf("%d", &arr[total++]);
    }
    qsort(arr, total, sizeof(int), cmp);
    for (int i = 0; i < total; i++) printf("%d%c", arr[i], (i == total - 1) ? '\n' : ' ');
    return 0;
}
