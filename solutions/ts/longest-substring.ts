const fs = require('fs');
const s: string = fs.readFileSync(0, 'utf-8').trim();
const last = new Map<string, number>();
let maxLen = 0, start = 0;
for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (last.has(ch) && (last.get(ch) as number) >= start) {
        start = (last.get(ch) as number) + 1;
    }
    last.set(ch, i);
    maxLen = Math.max(maxLen, i - start + 1);
}
console.log(maxLen);
