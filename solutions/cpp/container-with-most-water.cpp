#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> h(n);
    for (int i = 0; i < n; i++) cin >> h[i];
    int left = 0, right = n - 1, max_area = 0;
    while (left < right) {
        int area = min(h[left], h[right]) * (right - left);
        max_area = max(max_area, area);
        if (h[left] < h[right]) left++;
        else right--;
    }
    cout << max_area << "\n";
    return 0;
}
