#include <iostream>
using namespace std;
int main() {
    int n;
    if (!(cin >> n)) return 0;
    if (n <= 2) { cout << n << "\n"; return 0; }
    int a = 1, b = 2, c;
    for (int i = 3; i <= n; i++) {
        c = a + b;
        a = b;
        b = c;
    }
    cout << b << "\n";
    return 0;
}
