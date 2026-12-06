import * as fabric from 'fabric';
import extend from 'tui-code-snippet/object/extend';

/**
 * Apply transformation matrix to a point
 * @param {fabric.Point} point - Point to transform
 * @param {Array} matrix - 6-element transformation matrix [a, b, c, d, e, f]
 * @returns {fabric.Point} Transformed point
 * @private
 */
function transformPoint(point, matrix) {
  const [a, b, c, d, e, f] = matrix;
  return new fabric.Point(a * point.x + c * point.y + e, b * point.x + d * point.y + f);
}

/**
 * Apply transformation matrix to an object
 * @param {fabric.Object} obj - Object to transform
 * @param {Array} transformMatrix - 6-element transformation matrix [a, b, c, d, e, f]
 * @private
 */
function applyTransformToObject(obj, transformMatrix) {
  const point = new fabric.Point(obj.left, obj.top);
  const transformed = transformPoint(point, transformMatrix);
  obj.left = transformed.x;
  obj.top = transformed.y;
}

/**
 * Cached selection's info
 * @type {Array}
 * @private
 */
let cachedUndoDataForChangeDimension = null;

/**
 * Set cached undo data
 * @param {Array} undoData - selection object
 * @private
 */
export function setCachedUndoDataForDimension(undoData) {
  cachedUndoDataForChangeDimension = undoData;
}

/**
 * Get cached undo data
 * @returns {Object} cached undo data
 * @private
 */
export function getCachedUndoDataForDimension() {
  return cachedUndoDataForChangeDimension;
}

/**
 * Make undo data
 * @param {fabric.Object} obj - selection object
 * @param {Function} undoDatumMaker - make undo datum
 * @returns {Array} undoData
 * @private
 */
export function makeSelectionUndoData(obj, undoDatumMaker) {
  let undoData;

  // In Fabric v7, the type is 'ActiveSelection' (capitalized)
  if (obj.type === 'activeSelection' || obj.type === 'ActiveSelection') {
    undoData = obj.getObjects().map((item) => {
      const { angle, left, top, scaleX, scaleY, width, height } = item;

      applyTransformToObject(item, obj.calcTransformMatrix());
      const result = undoDatumMaker(item);

      item.set({
        angle,
        left,
        top,
        width,
        height,
        scaleX,
        scaleY,
      });

      return result;
    });
  } else {
    undoData = [undoDatumMaker(obj)];
  }

  return undoData;
}

/**
 * Make undo datum
 * @param {number} id - object id
 * @param {fabric.Object} obj - selection object
 * @param {boolean} isSelection - whether or not object is selection
 * @returns {Object} undo datum
 * @private
 */
export function makeSelectionUndoDatum(id, obj, isSelection) {
  return isSelection
    ? {
        id,
        width: obj.width,
        height: obj.height,
        top: obj.top,
        left: obj.left,
        angle: obj.angle,
        scaleX: obj.scaleX,
        scaleY: obj.scaleY,
      }
    : extend({ id }, obj);
}
