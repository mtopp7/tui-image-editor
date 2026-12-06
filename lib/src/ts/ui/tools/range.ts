import forEach from 'tui-code-snippet/collection/forEach';
import CustomEvents from 'tui-code-snippet/customEvents/customEvents';
import { toInteger, clamp } from '@/util';
import { keyCodes } from '@/consts';

const INPUT_FILTER_REGEXP = /(-?)([0-9]*)[^0-9]*([0-9]*)/g;

export interface RangeElements {
  slider: HTMLElement;
  input?: HTMLInputElement | null;
}

export interface RangeOptions {
  min?: number;
  max?: number;
  value?: number;
  useDecimal?: boolean;
  realTimeEvent?: boolean;
}

class Range {
  rangeElement: HTMLElement;
  rangeInputElement?: HTMLInputElement | null;

  bar!: HTMLElement;
  subbar!: HTMLElement;
  pointer!: HTMLElement;

  rangeWidth!: number;

  private _value: number;
  private _min: number;
  private _max: number;
  private _absMax: number;
  private _useDecimal?: boolean;
  private _userInputTimer: any;
  realTimeEvent: boolean;

  firstPosition!: number;
  firstLeft!: number;

  eventHandler!: {
    startChangingSlide: (_event: MouseEvent) => void;
    stopChangingSlide: (_event: MouseEvent) => void;
    changeSlide: (_event: MouseEvent) => void;
    changeSlideFinally: (_event: MouseEvent) => void;
    changeInput: (_event: KeyboardEvent) => void;
    changeInputFinally: (_event: FocusEvent | KeyboardEvent) => void;
    changeInputWithArrow: (_event: KeyboardEvent) => void;
  };

  constructor(rangeElements: RangeElements, options: RangeOptions = {}) {
    this._value = options.value ?? 0;

    this.rangeElement = rangeElements.slider;
    this.rangeInputElement = rangeElements.input ?? null;

    this._drawRangeElement();

    this.rangeWidth = this._getRangeWidth();
    this._min = options.min ?? 0;
    this._max = options.max ?? 100;
    this._useDecimal = options.useDecimal;
    this._absMax = this._max - this._min;
    this.realTimeEvent = options.realTimeEvent ?? false;
    this._userInputTimer = null;

    this.eventHandler = {
      startChangingSlide: this._startChangingSlide.bind(this),
      stopChangingSlide: this._stopChangingSlide.bind(this),
      changeSlide: this._changeSlide.bind(this),
      changeSlideFinally: this._changeSlideFinally.bind(this),
      changeInput: this._changeInput.bind(this),
      changeInputFinally: this._changeValueWithInput.bind(this, true),
      changeInputWithArrow: this._changeValueWithInputKeyEvent.bind(this),
    };

    this._addClickEvent();
    this._addDragEvent();
    this._addInputEvent();

    this.value = options.value ?? 0;
    this.trigger('change');
  }

  destroy(): void {
    this._removeClickEvent();
    this._removeDragEvent();
    this._removeInputEvent();

    this.rangeElement.innerHTML = '';

    forEach(this, (_value, key) => {
      this[key] = null;
    });
  }

  get max(): number {
    return this._max;
  }

  set max(maxValue: number) {
    this._max = maxValue;
    this._absMax = this._max - this._min;
    this.value = this._value;
  }

  get min(): number {
    return this._min;
  }

  set min(minValue: number) {
    this._min = minValue;
    this.max = this._max;
  }

  get value(): number {
    return this._value;
  }

  set value(value: number) {
    value = this._useDecimal ? value : toInteger(value);

    const absValue = value - this._min;
    let leftPosition = (absValue * this.rangeWidth) / this._absMax;

    if (leftPosition > this.rangeWidth) leftPosition = this.rangeWidth;
    if (leftPosition < 0) leftPosition = 0;

    this.pointer.style.left = `${leftPosition}px`;
    this.subbar.style.right = `${this.rangeWidth - leftPosition}px`;

    this._value = value;

    if (this.rangeInputElement) {
      this.rangeInputElement.value = String(value);
    }
  }

  trigger(type: string): void {
    // @ts-expect-error injected by CustomEvents.mixin
    this.fire(type, this._value);
  }

  private _getRangeWidth(): number {
    const getWidth = (el: HTMLElement) => toInteger(window.getComputedStyle(el).width);

    return getWidth(this.rangeElement) - getWidth(this.pointer);
  }

  private _drawRangeElement(): void {
    this.rangeElement.classList.add('tui-image-editor-range');

    this.bar = document.createElement('div');
    this.bar.className = 'tui-image-editor-virtual-range-bar';

    this.subbar = document.createElement('div');
    this.subbar.className = 'tui-image-editor-virtual-range-subbar';

    this.pointer = document.createElement('div');
    this.pointer.className = 'tui-image-editor-virtual-range-pointer';

    this.bar.appendChild(this.subbar);
    this.bar.appendChild(this.pointer);
    this.rangeElement.appendChild(this.bar);
  }

  private _addInputEvent(): void {
    if (!this.rangeInputElement) return;

    this.rangeInputElement.addEventListener('keydown', this.eventHandler.changeInputWithArrow);
    this.rangeInputElement.addEventListener('keydown', this.eventHandler.changeInput);
    this.rangeInputElement.addEventListener('blur', this.eventHandler.changeInputFinally);
  }

  private _removeInputEvent(): void {
    if (!this.rangeInputElement) return;

    this.rangeInputElement.removeEventListener('keydown', this.eventHandler.changeInputWithArrow);
    this.rangeInputElement.removeEventListener('keydown', this.eventHandler.changeInput);
    this.rangeInputElement.removeEventListener('blur', this.eventHandler.changeInputFinally);
  }

  private _changeValueWithInputKeyEvent(event: KeyboardEvent): void {
    const { keyCode, target } = event;
    if (!target) return;

    if (![keyCodes.ARROW_UP, keyCodes.ARROW_DOWN].includes(keyCode)) return;

    let value = Number((target as HTMLInputElement).value);
    value = this._valueUpDownForKeyEvent(value, keyCode);

    if (value < this._min || value > this._max) return;

    const clamped = clamp(value, this._min, this._max);
    this.value = clamped;

    // @ts-expect-error injected by mixin
    this.fire('change', clamped, false);
  }

  private _valueUpDownForKeyEvent(value: number, keyCode: number): number {
    const step = this._useDecimal ? 0.1 : 1;
    if (keyCode === keyCodes.ARROW_UP) value += step;
    if (keyCode === keyCodes.ARROW_DOWN) value -= step;
    return value;
  }

  private _changeInput(event: KeyboardEvent): void {
    clearTimeout(this._userInputTimer);

    const { keyCode } = event;
    if (keyCode < keyCodes.DIGIT_0 || keyCode > keyCodes.DIGIT_9) {
      event.preventDefault();
      return;
    }

    this._userInputTimer = setTimeout(() => {
      const target = event.target as HTMLInputElement;
      this._inputSetValue(target.value);
    }, 350);
  }

  private _inputSetValue(stringValue: string): void {
    let value = this._useDecimal ? Number(stringValue) : toInteger(stringValue);
    value = clamp(value, this._min, this._max);

    this.value = value;
    // @ts-expect-error injected by mixin
    this.fire('change', value, true);
  }

  private _changeValueWithInput(isLast: boolean, event: Event): void {
    const target = event.target as HTMLInputElement;
    const keyCode = (event as KeyboardEvent).keyCode;

    if ([keyCodes.ARROW_UP, keyCodes.ARROW_DOWN].includes(keyCode)) return;

    const stringValue = this._filterForInputText(target.value);
    target.value = stringValue;

    if (stringValue && !isNaN(Number(stringValue))) {
      this._inputSetValue(stringValue);
    }
  }

  private _addClickEvent(): void {
    this.rangeElement.addEventListener('click', this.eventHandler.changeSlideFinally);
  }

  private _removeClickEvent(): void {
    this.rangeElement.removeEventListener('click', this.eventHandler.changeSlideFinally);
  }

  private _addDragEvent(): void {
    this.pointer.addEventListener('mousedown', this.eventHandler.startChangingSlide);
  }

  private _removeDragEvent(): void {
    this.pointer.removeEventListener('mousedown', this.eventHandler.startChangingSlide);
  }

  private _changeSlide(event: MouseEvent): void {
    const diff = event.screenX - this.firstPosition;
    let px = this.firstLeft + diff;

    px = Math.max(0, Math.min(px, this.rangeWidth));

    this.pointer.style.left = `${px}px`;
    this.subbar.style.right = `${this.rangeWidth - px}px`;

    const ratio = px / this.rangeWidth;
    const rawValue = this._absMax * ratio + this._min;
    const value = this._useDecimal ? rawValue : toInteger(rawValue);

    if (value !== this._value) {
      this.value = value;
      if (this.realTimeEvent) {
        // @ts-expect-error injected by mixin
        this.fire('change', value, false);
      }
    }
  }

  private _changeSlideFinally(event: MouseEvent): void {
    event.stopPropagation();
    if ((event.target as HTMLElement).className !== 'tui-image-editor-range') return;

    const px = event.offsetX;
    const ratio = px / this.rangeWidth;
    const value = this._absMax * ratio + this._min;

    this.pointer.style.left = `${px}px`;
    this.subbar.style.right = `${this.rangeWidth - px}px`;

    this.value = value;

    // @ts-expect-error injected by mixin
    this.fire('change', value, true);
  }

  private _startChangingSlide(event: MouseEvent): void {
    this.firstPosition = event.screenX;
    this.firstLeft = toInteger(this.pointer.style.left) || 0;

    document.addEventListener('mousemove', this.eventHandler.changeSlide);
    document.addEventListener('mouseup', this.eventHandler.stopChangingSlide);
  }

  private _stopChangingSlide(): void {
    // @ts-expect-error injected by mixin
    this.fire('change', this._value, true);

    document.removeEventListener('mousemove', this.eventHandler.changeSlide);
    document.removeEventListener('mouseup', this.eventHandler.stopChangingSlide);
  }

  private _filterForInputText(inputValue: string): string {
    return inputValue.replace(INPUT_FILTER_REGEXP, '$1$2$3');
  }
}

CustomEvents.mixin(Range as any);

export default Range;
