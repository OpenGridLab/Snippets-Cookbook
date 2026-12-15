const fs = require('fs');
const s: string = fs.readFileSync(0, 'utf-8');
const filtered = s.toLowerCase().replace(/[^a-z0-9]/g, '');
const reversed = filtered.split('').reverse().join('');
console.log(filtered === reversed ? "true" : "false");
