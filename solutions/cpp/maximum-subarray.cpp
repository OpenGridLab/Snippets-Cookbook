#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (!(cin >> n)) return 0;
    int max_sum, current, x;
    cin >> max_sum;
    current = max_sum;
    for (int i = 1; i < n; i++) {
        cin >> x;
        current = max(x, current + x);
        max_sum = max(max_sum, current);
    }
    cout << max_sum << "\n";
    return 0;
}
