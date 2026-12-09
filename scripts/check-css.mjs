// Fails if a stylesheet in dist/ produces any warning in esbuild's CSS parser,
// the parser the Angular CLI uses. Catches invalid syntax such as the IE7
// "*display" hack, which consumers see as [css-syntax-error] warnings.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const files = readdirSync(dist).filter((f) => f.endsWith('.css'));
if (files.length === 0) throw new Error('No CSS in dist/: run the build first');

let failed = false;
for (const file of files) {
  const { warnings } = await transform(readFileSync(path.join(dist, file), 'utf8'), {
    loader: 'css',
    sourcefile: `dist/${file}`,
    target: ['chrome120', 'firefox120', 'safari17'],
  });
  for (const w of warnings) {
    failed = true;
    const loc = w.location ? `:${w.location.line}:${w.location.column}` : '';
    console.error(`dist/${file}${loc} ${w.text} [${w.id}]`);
  }
}
if (failed) process.exit(1);
console.log(`CSS OK: ${files.join(', ')}`);
