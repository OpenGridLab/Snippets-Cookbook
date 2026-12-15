const fs = require('fs');

const input = fs.readFileSync(0, 'utf-8');
const lines = input.split(/\r?\n/);
if (lines[0] !== undefined) {
    const s = lines[0];
    console.log(s.split('').reverse().join(''));
}
