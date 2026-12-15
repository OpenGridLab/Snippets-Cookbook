#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int main() {
    int n, target;
    cin >> n >> target;
    vector<int> nums(n);
    for (int &x : nums) cin >> x;

    // Remember each number's index. For every new number, check whether
    // the number it needs was already seen.
    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) {
            cout << it->second << " " << i << "\n";
            return 0;
        }
        seen[nums[i]] = i;
    }
    cout << "no answer\n";
}
