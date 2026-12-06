import 'jest-canvas-mock';

// Enhanced canvas mocking for Fabric v7 filters
if (typeof HTMLCanvasElement !== 'undefined') {
  // Mock WebGL support to return null, forcing Fabric to use 2D canvas
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  
  HTMLCanvasElement.prototype.getContext = function(contextType, attributes) {
    if (contextType === 'webgl' || contextType === 'webgl2' || contextType === 'experimental-webgl') {
      // Return null to indicate WebGL not available, forcing fallback to 2D
      return null;
    }
    const ctx = originalGetContext.call(this, contextType, attributes);
    
    // Ensure 2D context has required methods
    if (ctx && contextType === '2d') {
      if (!ctx.getImageData) {
        ctx.getImageData = function(x, y, w, h) {
          return {
            data: new Uint8ClampedArray(w * h * 4),
            width: w,
            height: h,
          };
        };
      }
      if (!ctx.putImageData) {
        ctx.putImageData = function() {};
      }
    }
    
    return ctx;
  };
}

import * as fabric from 'fabric';

fabric.Object.prototype.objectCaching = false;

// Create a mock image factory for tests since Fabric requires a real source
global.createMockFabricImage = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(200, 0, 0)';
    ctx.fillRect(10, 10, 50, 50);
  }
  const image = new fabric.Image(canvas);
  // Ensure width and height are set for test assertions
  image.width = 100;
  image.height = 100;
  return image;
};
