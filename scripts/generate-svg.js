const fs = require('fs');
const path = require('path');

const svgPath = path.resolve(__dirname, '../lib/src/svg/default.svg');
const outPath = path.resolve(__dirname, '../lib/src/svg/default.svg.js');

const b64 = fs.readFileSync(svgPath).toString('base64');
fs.writeFileSync(outPath, `export default "data:image/svg+xml;base64,${b64}";\n`);
console.log('Generated', outPath);
