#include <iostream>
#include <string>
#include <stack>
using namespace std;
int main() {
    string s;
    if (!(cin >> s)) return 0;
    stack<char> st;
    bool ok = true;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') st.push(ch);
        else {
            if (st.empty()) { ok = false; break; }
            char last = st.top(); st.pop();
            if ((ch == ')' && last != '(') || (ch == ']' && last != '[') || (ch == '}' && last != '{')) {
                ok = false; break;
            }
        }
    }
    if (!st.empty()) ok = false;
    cout << (ok ? "true" : "false") << "\n";
    return 0;
}
