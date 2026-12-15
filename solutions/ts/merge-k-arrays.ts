const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\s+/).map((x: string) => parseInt(x, 10));
if (tokens.length > 0) {
    const k = tokens[0];
    let idx = 1;
    const all: number[] = [];
    for (let i = 0; i < k; i++) {
        const sz = tokens[idx];
        all.push(...tokens.slice(idx + 1, idx + 1 + sz));
        idx += 1 + sz;
    }
    all.sort((a: number, b: number) => a - b);
    console.log(all.join(' '));
}
