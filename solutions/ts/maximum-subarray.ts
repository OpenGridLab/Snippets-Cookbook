const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/).map((x: string) => parseInt(x, 10));
if (tokens.length > 1) {
    const nums = tokens.slice(1, 1 + tokens[0]);
    let maxSum = nums[0], current = nums[0];
    for (let i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        maxSum = Math.max(maxSum, current);
    }
    console.log(maxSum);
}
