#include <stdio.h>
#include <string.h>

int main(void) {
    char s[256];
    if (fgets(s, sizeof s, stdin) == NULL) return 0;
    s[strcspn(s, "\r\n")] = '\0';  // drop the newline that fgets keeps

    // Swap characters from both ends until the two positions meet.
    for (int i = 0, j = (int)strlen(s) - 1; i < j; i++, j--) {
        char tmp = s[i];
        s[i] = s[j];
        s[j] = tmp;
    }
    puts(s);
    return 0;
}
