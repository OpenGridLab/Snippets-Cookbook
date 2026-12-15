#include <iostream>
#include <vector>
using namespace std;
int main() {
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int low = 0, high = n - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) { ans = mid; break; }
        else if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    cout << ans << "\n";
    return 0;
}
