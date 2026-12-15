const fs = require('fs');
const s = fs.readFileSync(0, 'utf-8').trim();
const last = new Map();
let maxLen = 0, start = 0;
for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (last.has(ch) && last.get(ch) >= start) {
        start = last.get(ch) + 1;
    }
    last.set(ch, i);
    maxLen = Math.max(maxLen, i - start + 1);
}
console.log(maxLen);
