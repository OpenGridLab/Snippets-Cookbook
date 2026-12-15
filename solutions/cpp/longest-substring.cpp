#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string s;
    if (!(cin >> s)) return 0;
    vector<int> last(256, -1);
    int max_len = 0, start = 0;
    for (int i = 0; i < (int)s.length(); i++) {
        if (last[(unsigned char)s[i]] >= start) {
            start = last[(unsigned char)s[i]] + 1;
        }
        last[(unsigned char)s[i]] = i;
        max_len = max(max_len, i - start + 1);
    }
    cout << max_len << "\n";
    return 0;
}
