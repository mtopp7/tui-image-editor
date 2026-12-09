// Builds dist/:
//   tui-image-editor.js   UMD (require, AMD, or <script> setting window.tui.ImageEditor)
//   tui-image-editor.mjs  ES module (used by bundlers such as the Angular CLI)
//   tui-image-editor.css  colour picker styles + styles compiled from lib/src/css
import { $ } from 'bun';
import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import stylus from 'stylus';

const root = path.resolve(import.meta.dir, '..');
const src = path.join(root, 'lib/src');
const dist = path.join(root, 'dist');

// CSS is built separately below, so the stylesheet import in the JS is a no-op.
const ignoreStylus: Bun.BunPlugin = {
  name: 'ignore-stylus',
  setup(build) {
    build.onResolve({ filter: /\.styl$/ }, (args) => ({ path: args.path, namespace: 'styl' }));
    build.onLoad({ filter: /.*/, namespace: 'styl' }, () => ({ contents: '', loader: 'js' }));
  },
};

async function bundle(entry: string, format: 'esm' | 'cjs') {
  const result = await Bun.build({
    entrypoints: [path.join(src, entry)],
    format,
    target: 'browser',
    minify: true,
    sourcemap: 'external',
    plugins: [ignoreStylus],
  });
  if (!result.success) {
    result.logs.forEach((log) => console.error(log));
    throw new Error(`${format} build failed`);
  }
  const code = result.outputs.find((o) => o.kind === 'entry-point')!;
  const map = result.outputs.find((o) => o.kind === 'sourcemap')!;
  return {
    code: (await code.text()).replace(/\n\/\/# debugId=.*\s*$/, '\n'),
    map: JSON.parse(await map.text()),
  };
}

async function writeJs(file: string, code: string, map: object) {
  await Bun.write(path.join(dist, file), `${code.trimEnd()}\n//# sourceMappingURL=${file}.map\n`);
  await Bun.write(path.join(dist, `${file}.map`), JSON.stringify({ ...map, file }));
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await $`node ${path.join(root, 'scripts/generate-svg.js')}`;

// ES module
const esm = await bundle('index.ts', 'esm');
await writeJs('tui-image-editor.mjs', esm.code, esm.map);

// UMD: wrap the CommonJS build. The header is one line, so the source map
// only needs one extra empty line prepended to its mappings.
const cjs = await bundle('bundle-entry.ts', 'cjs');
const umdHeader =
  '(function(root,factory){var m;' +
  "if(typeof exports==='object'&&typeof module==='object'){module.exports=factory().default;}" +
  "else if(typeof define==='function'&&define.amd){define([],function(){return factory().default;});}" +
  'else{m=factory();root.tui=root.tui||{};root.tui.ImageEditor=m.default;' +
  'root.tui.colorPicker=root.tui.colorPicker||m.colorPicker;root.tui.util=root.tui.util||m.util;}' +
  "})(typeof self!=='undefined'?self:this,function(){var module={exports:{}},exports=module.exports;\n";
const umdFooter = '\nreturn module.exports;});';
await writeJs('tui-image-editor.js', umdHeader + cjs.code.trimEnd() + umdFooter, {
  ...cjs.map,
  mappings: `;${cjs.map.mappings}`,
});

// CSS: the cleaned colour picker styles come first so the editor's own rules
// override them, then the styles compiled from Stylus. Shipping the picker
// styles here means consumers never load tui-color-picker's own stylesheet,
// whose IE7 hacks fail strict CSS parsers such as esbuild (Angular CLI).
const pickerCss = await Bun.file(path.join(src, 'css/vendor/tui-color-picker.css')).text();
const styl = path.join(src, 'css/index.styl');
const css =
  pickerCss +
  stylus(await Bun.file(styl).text())
    .set('filename', styl)
    .set('paths', [path.dirname(styl)])
    .render();
const cssTmp = path.join(dist, '.tui-image-editor.css');
await Bun.write(cssTmp, css);
const cssResult = await Bun.build({ entrypoints: [cssTmp], minify: true });
if (!cssResult.success) throw new Error('CSS build failed');
await Bun.write(path.join(dist, 'tui-image-editor.css'), await cssResult.outputs[0].text());
await rm(cssTmp);

await $`node ${path.join(root, 'scripts/third-party-licenses.js')}`;
console.log('Built dist/');
