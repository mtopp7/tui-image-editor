import errorMessage from '@/factory/errorMessage';

const createMessage = errorMessage.create;
const errorTypes = errorMessage.types;

export interface DrawingModeOptions {
  [key: string]: any;
}

export default class DrawingMode {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  /**
   * Start this drawing mode
   * Must be overridden by subclasses
   */
  start(_graphics?: any, _options?: DrawingModeOptions): void {
    throw new Error(createMessage(errorTypes.UN_IMPLEMENTATION, 'start'));
  }

  /**
   * Stop this drawing mode
   * Must be overridden by subclasses
   */
  end(_graphics?: any): void {
    throw new Error(createMessage(errorTypes.UN_IMPLEMENTATION, 'stop'));
  }
}
