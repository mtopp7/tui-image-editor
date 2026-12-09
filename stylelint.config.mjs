/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  // The selectors are the public class names set by tui-color-picker.
  rules: {
    'selector-class-pattern': null,
  },
  ignoreFiles: ['dist/**', 'node_modules/**', 'coverage/**', 'examples/**'],
};
