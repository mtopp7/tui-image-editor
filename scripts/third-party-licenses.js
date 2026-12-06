// Writes dist/THIRD_PARTY_LICENSES.txt. The minified bundle strips licence
// comments, so the notices of every npm package that ended up in the bundle
// (read from its source map) are collected here.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));
const mapFiles = ['tui-image-editor.js.map', 'tui-image-editor.mjs.map'];

const bundled = new Set();
for (const mapFile of mapFiles) {
  const { sources } = JSON.parse(fs.readFileSync(path.join(root, 'dist', mapFile), 'utf8'));
  for (const src of sources) {
    const i = src.lastIndexOf('node_modules/');
    if (i === -1) continue;
    const parts = src.slice(i + 'node_modules/'.length).split('/');
    bundled.add(parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0]);
  }
}

function licenseText(dir) {
  const files = fs.readdirSync(dir);
  const read = (re) => {
    const f = files.find((name) => re.test(name));
    return f ? fs.readFileSync(path.join(dir, f), 'utf8').trim() : null;
  };
  const license = read(/^licen[cs]e/i);
  const notice = read(/^notice/i);
  return [license, notice].filter(Boolean).join('\n\n');
}

const sections = [...bundled].sort().map((name) => {
  const dir = path.join(root, 'node_modules', name);
  const meta = require(path.join(dir, 'package.json'));
  const text = licenseText(dir);
  if (!text) throw new Error(`No licence file found for bundled package ${name}`);
  return `${name}@${meta.version} (${meta.license})\n\n${text}`;
});

// Vendored into lib/src/ts/polyfill.ts
const mitBody = fs
  .readFileSync(path.join(root, 'LICENSE'), 'utf8')
  .replace(/^Copyright .*\n/gm, '')
  .replace(/^The MIT License\n\n/, '')
  .trim();
sections.push(
  `svgxuse@1.2.6 (MIT)\n\nhttps://github.com/Keyamoon/svgxuse\nCopyright (c) 2017 IcoMoon.io\n\n${mitBody}`
);
sections.push(
  'classList.js (Unlicense / public domain)\n\nhttps://github.com/eligrey/classList.js'
);

const header = `${pkg.name} bundles the following third-party software.\nSee LICENSE for the licence of ${pkg.name} itself.`;
const out = path.join(root, 'dist', 'THIRD_PARTY_LICENSES.txt');
fs.writeFileSync(out, [header, ...sections].join(`\n\n${'-'.repeat(72)}\n\n`) + '\n');
console.log(`Generated ${path.relative(root, out)} (${sections.length} entries)`);
