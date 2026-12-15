const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/);
if (tokens.length >= 1) {
    const n = parseInt(tokens[0], 10);
    const h = tokens.slice(1, 1 + n).map((x: string) => parseInt(x, 10));
    let left = 0, right = n - 1, maxArea = 0;
    while (left < right) {
        const area = Math.min(h[left], h[right]) * (right - left);
        maxArea = Math.max(maxArea, area);
        if (h[left] < h[right]) left++;
        else right--;
    }
    console.log(maxArea);
}
