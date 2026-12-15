#include <stdio.h>
#include <string.h>
int main() {
    char s[200];
    if (scanf("%199s", s) != 1) return 0;
    int last[256];
    memset(last, -1, sizeof(last));
    int max_len = 0, start = 0;
    for (int i = 0; s[i]; i++) {
        if (last[(unsigned char)s[i]] >= start) {
            start = last[(unsigned char)s[i]] + 1;
        }
        last[(unsigned char)s[i]] = i;
        int len = i - start + 1;
        if (len > max_len) max_len = len;
    }
    printf("%d\n", max_len);
    return 0;
}
