import * as fabric from 'fabric';
import Component from '@/interface/component';
import { componentNames, rejectMessages } from '@/consts';

const imageOption = {
  padding: 0,
  crossOrigin: 'anonymous',
};

/**
 * ImageLoader components
 * @extends {Component}
 * @class ImageLoader
 * @param {Graphics} graphics - Graphics instance
 * @ignore
 */
class ImageLoader extends Component {
  constructor(graphics) {
    super(componentNames.IMAGE_LOADER, graphics);
  }

  /**
   * Load image from url
   * @param {?string} imageName - File name
   * @param {?(fabric.Image|string)} img - fabric.Image instance or URL of an image
   * @returns {Promise}
   */
  load(imageName, img) {
    let promise;

    if (!imageName && !img) {
      // Back to the initial state, not error.
      const canvas = this.getCanvas();

      canvas.backgroundImage = null;
      canvas.renderAll();

      promise = new Promise<void>((resolve) => {
        this.setCanvasImage('', null);
        resolve();
      });
    } else {
      promise = this._setBackgroundImage(img).then((oImage) => {
        this.setCanvasImage(imageName, oImage);
        this.adjustCanvasDimension();

        return oImage;
      });
    }

    return promise;
  }

  /**
   * Set background image
   * @param {?(fabric.Image|String)} img fabric.Image instance or URL of an image to set background to
   * @returns {Promise}
   * @private
   */
  async _setBackgroundImage(img) {
    if (!img) {
      return Promise.reject(rejectMessages.loadImage);
    }

    const canvas = this.getCanvas();

    try {
      let fabricImage = img;

      // If img is a string URL, convert it to a fabric.Image
      if (typeof img === 'string') {
        fabricImage = await fabric.Image.fromURL(img, imageOption as any);
      }

      if (typeof canvas.setBackgroundImage === 'function') {
        await canvas.setBackgroundImage(fabricImage, imageOption);
      } else {
        canvas.backgroundImage = fabricImage;
      }

      const oImage = canvas.backgroundImage;

      if (oImage && (oImage.getElement || oImage.src)) {
        return oImage;
      } else {
        throw new Error(rejectMessages.loadingImageFailed);
      }
    } catch (error) {
      return Promise.reject(error.message || rejectMessages.loadingImageFailed);
    }
  }
}

export default ImageLoader;
