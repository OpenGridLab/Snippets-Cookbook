const fs = require('fs');
const n = parseInt(fs.readFileSync(0, 'utf-8').trim(), 10);
if (n <= 2) {
    console.log(n);
} else {
    let a = 1, b = 2;
    for (let i = 3; i <= n; i++) {
        const c = a + b;
        a = b;
        b = c;
    }
    console.log(b);
}
