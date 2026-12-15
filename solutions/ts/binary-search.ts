const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/);
if (tokens.length >= 2) {
    const n = parseInt(tokens[0], 10);
    const target = parseInt(tokens[1], 10);
    const nums = tokens.slice(2, 2 + n).map((x: string) => parseInt(x, 10));
    let low = 0, high = n - 1, ans = -1;
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (nums[mid] === target) { ans = mid; break; }
        else if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    console.log(ans);
}
