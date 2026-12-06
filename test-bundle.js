// Try to load the bundle
try {
  const pkg = require('./dist/tui-image-editor.js');
  console.log('Bundle loaded successfully');
  console.log('Exports:', Object.keys(pkg || {}));
} catch (err) {
  console.error('Error loading bundle:', err.message);
  console.error('Stack:', err.stack);
}
