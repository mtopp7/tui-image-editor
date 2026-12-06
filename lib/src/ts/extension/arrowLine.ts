import * as fabric from 'fabric';

const ARROW_ANGLE = 30;
const CHEVRON_SIZE_RATIO = 2.7;
const TRIANGLE_SIZE_RATIO = 1.7;
const RADIAN_CONVERSION_VALUE = 180;

class ArrowLine extends fabric.Line {
  [key: string]: any;

  static type = 'line';

  constructor(points, options: any = {}) {
    super(points, options);
    this.arrowType = options.arrowType;
  }

  _render(ctx) {
    const { x1: fromX, y1: fromY, x2: toX, y2: toY } = this.calcLinePoints();
    const linePosition = {
      fromX,
      fromY,
      toX,
      toY,
    };
    this.ctx = ctx;
    ctx.lineWidth = this.strokeWidth;

    this._renderBasicLinePath(linePosition);
    this._drawDecoratorPath(linePosition);

    this._renderStroke(ctx);
  }

  _renderBasicLinePath({ fromX, fromY, toX, toY }) {
    this.ctx.beginPath();
    this.ctx.moveTo(fromX, fromY);
    this.ctx.lineTo(toX, toY);
  }

  _drawDecoratorPath(linePosition) {
    this._drawDecoratorPathType('head', linePosition);
    this._drawDecoratorPathType('tail', linePosition);
  }

  _drawDecoratorPathType(type, linePosition) {
    switch (this.arrowType[type]) {
      case 'triangle':
        this._drawTrianglePath(type, linePosition);
        break;
      case 'chevron':
        this._drawChevronPath(type, linePosition);
        break;
      default:
        break;
    }
  }

  _drawTrianglePath(type, linePosition) {
    const decorateSize = this.ctx.lineWidth * TRIANGLE_SIZE_RATIO;

    this._drawChevronPath(type, linePosition, decorateSize);
    this.ctx.closePath();
  }

  _drawChevronPath(type, { fromX, fromY, toX, toY }, decorateSize = null) {
    const { ctx } = this;
    if (!decorateSize) {
      decorateSize = this.ctx.lineWidth * CHEVRON_SIZE_RATIO;
    }

    const [standardX, standardY] = type === 'head' ? [fromX, fromY] : [toX, toY];
    const [compareX, compareY] = type === 'head' ? [toX, toY] : [fromX, fromY];

    const angle =
      (Math.atan2(compareY - standardY, compareX - standardX) * RADIAN_CONVERSION_VALUE) / Math.PI;
    const rotatedPosition = (changeAngle) =>
      this.getRotatePosition(decorateSize, changeAngle, {
        x: standardX,
        y: standardY,
      });

    ctx.moveTo(...rotatedPosition(angle + ARROW_ANGLE));
    ctx.lineTo(standardX, standardY);
    ctx.lineTo(...rotatedPosition(angle - ARROW_ANGLE));
  }

  getRotatePosition(distance, angle, referencePosition) {
    const radian = (angle * Math.PI) / RADIAN_CONVERSION_VALUE;
    const { x, y } = referencePosition;

    return [distance * Math.cos(radian) + x, distance * Math.sin(radian) + y];
  }
}

export default ArrowLine;
