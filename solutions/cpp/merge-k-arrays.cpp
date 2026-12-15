#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int k;
    if (!(cin >> k)) return 0;
    vector<int> all;
    for (int i = 0; i < k; i++) {
        int sz; cin >> sz;
        for (int j = 0; j < sz; j++) { int x; cin >> x; all.push_back(x); }
    }
    sort(all.begin(), all.end());
    for (size_t i = 0; i < all.size(); i++) {
        cout << all[i] << (i + 1 == all.size() ? "\n" : " ");
    }
    return 0;
}
