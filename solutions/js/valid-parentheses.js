const fs = require('fs');
const s = fs.readFileSync(0, 'utf-8').trim();
const stack = [];
const pairs = { ')': '(', ']': '[', '}': '{' };
let ok = true;
for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
    else if (ch === ')' || ch === ']' || ch === '}') {
        if (stack.length === 0 || stack[stack.length - 1] !== pairs[ch]) {
            ok = false;
            break;
        }
        stack.pop();
    }
}
if (stack.length > 0) ok = false;
console.log(ok ? "true" : "false");
