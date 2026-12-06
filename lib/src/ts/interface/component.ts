export interface Graphics {
  [key: string]: any;
  fire: (_eventName: string, ..._args: any[]) => any;
  setCanvasImage: (_name: string, _image: any) => void;
  getCanvasElement: () => HTMLCanvasElement;
  getCanvas: () => any;
  getCanvasImage: () => any;
  getImageName: () => string;
  getEditor: () => any;
  setImageProperties: (_setting: Record<string, any>, _withRendering?: boolean) => void;
  setCanvasCssDimension: (_dimension: Record<string, any>) => void;
  setCanvasBackstoreDimension: (_dimension: Record<string, any>) => void;
  adjustCanvasDimension: () => void;
  adjustCanvasDimensionBase: () => void;
}

export default class Component {
  [key: string]: any;
  name: string;
  graphics: Graphics;

  constructor(name: string, graphics: Graphics) {
    this.name = name;
    this.graphics = graphics;
  }

  fire(...args: any[]) {
    return this.graphics.fire.apply(this.graphics, args);
  }

  setCanvasImage(name: string, oImage: any) {
    this.graphics.setCanvasImage(name, oImage);
  }

  getCanvasElement(): HTMLCanvasElement {
    return this.graphics.getCanvasElement();
  }

  getCanvas(): any {
    return this.graphics.getCanvas();
  }

  getCanvasImage(): any {
    return this.graphics.getCanvasImage();
  }

  getImageName(): string {
    return this.graphics.getImageName();
  }

  getEditor(): any {
    return this.graphics.getEditor();
  }

  getName(): string {
    return this.name;
  }

  setImageProperties(setting: Record<string, any>, withRendering?: boolean) {
    this.graphics.setImageProperties(setting, withRendering);
  }

  setCanvasCssDimension(dimension: Record<string, any>) {
    this.graphics.setCanvasCssDimension(dimension);
  }

  setCanvasBackstoreDimension(dimension: Record<string, any>) {
    this.graphics.setCanvasBackstoreDimension(dimension);
  }

  adjustCanvasDimension() {
    this.graphics.adjustCanvasDimension();
  }

  adjustCanvasDimensionBase() {
    this.graphics.adjustCanvasDimensionBase();
  }
}
