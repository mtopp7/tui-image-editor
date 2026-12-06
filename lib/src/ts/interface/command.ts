import extend from 'tui-code-snippet/object/extend';
import errorMessage from '@/factory/errorMessage';

const createMessage = errorMessage.create;
const errorTypes = errorMessage.types;

export interface CommandActions {
  name: string;
  execute: (..._args: any[]) => any;
  undo: (..._args: any[]) => any;
  executeCallback?: () => void;
  undoCallback?: () => void;
}

export default class Command {
  name: string;
  args: any[];
  execute: CommandActions['execute'];
  undo: CommandActions['undo'];
  executeCallback: (() => void) | null;
  undoCallback: (() => void) | null;
  undoData: Record<string, any>;

  constructor(actions: CommandActions, args: any[]) {
    this.name = actions.name;
    this.args = args;

    // IMPORTANT: tui-image-editor expects these to overwrite the methods
    this.execute = actions.execute;
    this.undo = actions.undo;

    this.executeCallback = actions.executeCallback || null;
    this.undoCallback = actions.undoCallback || null;

    this.undoData = {};
  }

  /** fallback if actions.execute is missing */
  protected _unimplementedExecute() {
    throw new Error(createMessage(errorTypes.UN_IMPLEMENTATION, 'execute'));
  }

  /** fallback if actions.undo is missing */
  protected _unimplementedUndo() {
    throw new Error(createMessage(errorTypes.UN_IMPLEMENTATION, 'undo'));
  }

  get isRedo() {
    return Object.keys(this.undoData).length > 0;
  }

  setUndoData(
    undoData: Record<string, any>,
    cachedUndoDataForSilent: Record<string, any> | null,
    isSilent: boolean
  ) {
    if (cachedUndoDataForSilent) {
      undoData = cachedUndoDataForSilent;
    }

    if (!isSilent) {
      extend(this.undoData, undoData);
      cachedUndoDataForSilent = null;
    } else if (!cachedUndoDataForSilent) {
      cachedUndoDataForSilent = undoData;
    }

    return cachedUndoDataForSilent;
  }

  setExecuteCallback(callback: () => void) {
    this.executeCallback = callback;
    return this;
  }

  setUndoCallback(callback: () => void) {
    this.undoCallback = callback;
    return this;
  }
}
