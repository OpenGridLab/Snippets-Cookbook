const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/).map((x: string) => parseInt(x, 10));
if (tokens.length > 0) {
    const h = tokens.slice(1, 1 + tokens[0]);
    let left = 0, right = h.length - 1;
    let leftMax = 0, rightMax = 0, water = 0;
    while (left < right) {
        if (h[left] < h[right]) {
            if (h[left] >= leftMax) leftMax = h[left];
            else water += leftMax - h[left];
            left++;
        } else {
            if (h[right] >= rightMax) rightMax = h[right];
            else water += rightMax - h[right];
            right--;
        }
    }
    console.log(water);
}
