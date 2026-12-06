import * as fabric from 'fabric';

/**
 * ColorFilter object
 * @class ColorFilter
 * @extends {fabric.filters.BaseFilter}
 * @ignore
 */
class ColorFilter extends fabric.filters.BaseFilter<any, any, any> {
  [key: string]: any;

  static type = 'ColorFilter';

  constructor(options) {
    super();
    if (!options) {
      options = {};
    }
    this.color = options.color || '#FFFFFF';
    this.threshold = options.threshold || 45;
    this.x = options.x || null;
    this.y = options.y || null;
  }

  applyTo(canvas) {
    const { canvasEl } = canvas;
    const context = canvasEl.getContext('2d');
    const imageData = context.getImageData(0, 0, canvasEl.width, canvasEl.height);
    const { data } = imageData;
    const { threshold } = this;
    let filterColor = fabric.Color.sourceFromHex(this.color) as any;
    let i, len;

    if (this.x && this.y) {
      filterColor = this._getColor(imageData, this.x, this.y);
    }

    for (i = 0, len = data.length; i < len; i += 4) {
      if (
        this._isOutsideThreshold(data[i], filterColor[0], threshold) ||
        this._isOutsideThreshold(data[i + 1], filterColor[1], threshold) ||
        this._isOutsideThreshold(data[i + 2], filterColor[2], threshold)
      ) {
        continue;
      }
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
    }
    context.putImageData(imageData, 0, 0);
  }

  _isOutsideThreshold(color1, color2, threshold) {
    const diff = color1 - color2;

    return Math.abs(diff) > threshold;
  }

  _getColor(imageData, x, y) {
    const color = [0, 0, 0, 0];
    const { data, width } = imageData;
    const bytes = 4;
    const position = (width * y + x) * bytes;

    color[0] = data[position];
    color[1] = data[position + 1];
    color[2] = data[position + 2];
    color[3] = data[position + 3];

    return color;
  }
}

export default ColorFilter;
