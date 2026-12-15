#include <stdio.h>
#include <string.h>
int main() {
    char s[200];
    if (scanf("%199s", s) != 1) return 0;
    char stack[200];
    int top = 0, ok = 1;
    for (int i = 0; s[i]; i++) {
        char ch = s[i];
        if (ch == '(' || ch == '[' || ch == '{') stack[top++] = ch;
        else {
            if (top == 0) { ok = 0; break; }
            char last = stack[--top];
            if ((ch == ')' && last != '(') || (ch == ']' && last != '[') || (ch == '}' && last != '{')) {
                ok = 0; break;
            }
        }
    }
    if (top != 0) ok = 0;
    printf("%s\n", ok ? "true" : "false");
    return 0;
}
