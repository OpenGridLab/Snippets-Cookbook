#include <iostream>
#include <string>
#include <cctype>
using namespace std;
int main() {
    string s;
    getline(cin, s);
    int left = 0, right = (int)s.length() - 1;
    bool ok = true;
    while (left < right) {
        while (left < right && !isalnum((unsigned char)s[left])) left++;
        while (left < right && !isalnum((unsigned char)s[right])) right--;
        if (tolower((unsigned char)s[left]) != tolower((unsigned char)s[right])) {
            ok = false; break;
        }
        left++; right--;
    }
    cout << (ok ? "true" : "false") << "\n";
    return 0;
}
