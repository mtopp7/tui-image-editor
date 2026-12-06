import * as fabric from 'fabric';

/**
 * Mask object
 * @class Mask
 * @extends {fabric.filters.BlendImage}
 * @ignore
 */
class Mask extends fabric.filters.BlendImage {
  [key: string]: any;

  applyTo(pipelineState) {
    if (!this.mask || !pipelineState) {
      return;
    }

    const canvas = pipelineState.canvasEl;
    if (!canvas) {
      return;
    }

    const { width, height } = canvas;
    const maskCanvasEl = this._createCanvasOfMask(width, height);
    const ctx = canvas.getContext('2d');
    const maskCtx = maskCanvasEl.getContext('2d');
    const imageData = ctx.getImageData(0, 0, width, height);

    this._drawMask(maskCtx);
    this._mapData(maskCtx, imageData, width, height);

    pipelineState.imageData = imageData;
  }

  _createCanvasOfMask(width, height) {
    const maskCanvasEl = document.createElement('canvas');

    maskCanvasEl.width = width;
    maskCanvasEl.height = height;

    return maskCanvasEl;
  }

  _drawMask(maskCtx) {
    const { mask } = this;
    const maskImg = mask.getElement();
    const { angle, left, scaleX, scaleY, top } = mask;

    maskCtx.save();
    maskCtx.translate(left, top);
    maskCtx.rotate((angle * Math.PI) / 180);
    maskCtx.scale(scaleX, scaleY);
    maskCtx.drawImage(maskImg, -maskImg.width / 2, -maskImg.height / 2);
    maskCtx.restore();
  }

  _mapData(maskCtx, imageData, width, height) {
    const { data, height: imgHeight, width: imgWidth } = imageData;
    const sourceData = data;
    const len = imgWidth * imgHeight * 4;
    const maskData = maskCtx.getImageData(0, 0, width, height).data;

    for (let i = 0; i < len; i += 4) {
      sourceData[i + 3] = maskData[i]; // adjust value of alpha data
    }
  }
}

export default Mask;
