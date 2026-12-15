const fs = require('fs');

const input = fs.readFileSync(0, 'utf-8').trim().split(/\s+/);
if (input.length >= 2) {
    const n = parseInt(input[0], 10);
    const target = parseInt(input[1], 10);
    const seen = new Map();
    for (let i = 0; i < n; i++) {
        const x = parseInt(input[2 + i], 10);
        if (seen.has(target - x)) {
            console.log(seen.get(target - x) + " " + i);
            process.exit(0);
        }
        seen.set(x, i);
    }
    console.log("no answer");
}
