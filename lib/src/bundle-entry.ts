// Entry for the UMD build (dist/tui-image-editor.js). It has no side effects:
// scripts/build.ts wraps it and assigns window.tui.* only when the bundle is
// loaded with a plain <script> tag, matching the original UMD bundle.
import ImageEditor from './index';
import * as colorPicker from 'tui-color-picker';
import forEach from 'tui-code-snippet/collection/forEach';

const util = { forEach };

export default ImageEditor;
export { ImageEditor, colorPicker, util };
