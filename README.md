# tui-image-editor (community fork)

A maintained fork of [TOAST UI Image Editor](https://github.com/nhn/tui.image-editor), which its owner has archived. This fork upgrades it to fabric.js 7 and TypeScript. It is not affiliated with NHN Cloud.

It is a drop-in replacement for `tui-image-editor` 3.15.x: the API and import style are the same. fabric is bundled, so you no longer need to install it, and the colour picker's styles are included in `tui-image-editor.css`.

## Install

Each release attaches a package tarball. Install it with bun:

```sh
bun add https://github.com/mtopp7/tui-image-editor/releases/download/v4.0.1/tui-image-editor-4.0.1.tgz
```

### Angular

Add the stylesheet to `angular.json`:

```json
"styles": ["node_modules/tui-image-editor/dist/tui-image-editor.css"]
```

It already contains the colour picker's styles. Do not also add `node_modules/tui-color-picker/dist/tui-color-picker.css`: that file uses IE7 hacks that the Angular CLI reports as `Expected identifier but found "*" [css-syntax-error]`. If you are upgrading from 3.x or 4.0.0, remove that line.

Then use it in a component:

```ts
import ImageEditor from 'tui-image-editor';

const editor = new ImageEditor(this.host.nativeElement, {
  includeUI: { menuBarPosition: 'bottom' },
  cssMaxWidth: 700,
  cssMaxHeight: 500,
});
```

`dist/tui-image-editor.js` also works as a plain `<script>`, which sets `window.tui.ImageEditor`.

## Build

```sh
bun install
bun run build   # outputs dist/
bun run test
```

## Contributing

1. Fork the repo and branch from `main`.
2. Make your change and add tests under `lib/tests`.
3. Run `bun run lint`, `bun run lint:css`, `bun run test`, `bun run test:types`, `bun run build` and `bun run check:css` before you push.
4. Write commit messages in [Conventional Commits](https://www.conventionalcommits.org/) form, such as `fix: remove IE hacks from colour picker CSS`. A commit hook and CI check this with commitlint.
5. Open a pull request.

Styles are written in Stylus under `lib/src/css`. The colour picker's styles are a cleaned copy in `lib/src/css/vendor/tui-color-picker.css`, linted with Stylelint. `check:css` parses the built stylesheet with esbuild, the parser the Angular CLI uses, and fails on any warning.

To release, set `version` in `package.json`, then push a matching tag (for example `git tag v3.15.4 && git push --tags`). CI builds the package and publishes a GitHub release.

## License

MIT. See [LICENSE](LICENSE). Bundled third-party notices are in `dist/THIRD_PARTY_LICENSES.txt`.
