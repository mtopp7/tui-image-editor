# tui-image-editor (community fork)

A maintained fork of [TOAST UI Image Editor](https://github.com/nhn/tui.image-editor), which its owner has archived. This fork upgrades it to fabric.js 7 and TypeScript. It is not affiliated with NHN Cloud.

It is a drop-in replacement for `tui-image-editor` 3.15.x: the API, import style and CSS paths are the same. fabric is bundled, so you no longer need to install it.

## Install

Each release attaches a package tarball. Install it with bun:

```sh
bun add https://github.com/mtopp7/tui-image-editor/releases/download/v3.15.3/tui-image-editor-3.15.3.tgz
```

### Angular

Add the styles to `angular.json`:

```json
"styles": [
  "node_modules/tui-image-editor/dist/tui-image-editor.css",
  "node_modules/tui-color-picker/dist/tui-color-picker.css"
]
```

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
3. Run `bun run lint`, `bun run test`, `bun run test:types` and `bun run build` before you push.
4. Open a pull request.

To release, set `version` in `package.json`, then push a matching tag (for example `git tag v3.15.4 && git push --tags`). CI builds the package and publishes a GitHub release.

## License

MIT. See [LICENSE](LICENSE). Bundled third-party notices are in `dist/THIRD_PARTY_LICENSES.txt`.
