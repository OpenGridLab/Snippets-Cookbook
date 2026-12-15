const fs = require('fs');

function factorial(n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

const input = fs.readFileSync(0, 'utf-8').trim();
if (input) {
    const n = parseInt(input, 10);
    console.log(factorial(n));
}
