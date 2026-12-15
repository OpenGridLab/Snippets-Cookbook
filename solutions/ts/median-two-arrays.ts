const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/).map((x: string) => parseInt(x, 10));
if (tokens.length >= 2) {
    const m = tokens[0], n = tokens[1];
    const a = tokens.slice(2, 2 + m);
    const b = tokens.slice(2 + m, 2 + m + n);
    const merged = [...a, ...b].sort((x, y) => x - y);
    const total = m + n;
    const median = (total % 2 === 1) ? merged[Math.floor(total / 2)] : (merged[total / 2 - 1] + merged[total / 2]) / 2.0;
    console.log(median.toFixed(1));
}
