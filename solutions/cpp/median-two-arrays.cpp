#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;
int main() {
    int m, n;
    if (!(cin >> m >> n)) return 0;
    vector<int> a(m), b(n), merged;
    for (int i = 0; i < m; i++) cin >> a[i];
    for (int i = 0; i < n; i++) cin >> b[i];
    int i = 0, j = 0;
    while (i < m && j < n) merged.push_back(a[i] < b[j] ? a[i++] : b[j++]);
    while (i < m) merged.push_back(a[i++]);
    while (j < n) merged.push_back(b[j++]);
    int total = m + n;
    double median = (total % 2 == 1) ? merged[total / 2] : (merged[total / 2 - 1] + merged[total / 2]) / 2.0;
    cout << fixed << setprecision(1) << median << "\n";
    return 0;
}
