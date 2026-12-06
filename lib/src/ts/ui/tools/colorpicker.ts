import forEach from 'tui-code-snippet/collection/forEach';
import CustomEvents from 'tui-code-snippet/customEvents/customEvents';
import tuiColorPicker from 'tui-color-picker';

const PICKER_COLOR = [
  '#000000',
  '#2a2a2a',
  '#545454',
  '#7e7e7e',
  '#a8a8a8',
  '#d2d2d2',
  '#ffffff',
  '',
  '#ff4040',
  '#ff6518',
  '#ffbb3b',
  '#03bd9e',
  '#00a9ff',
  '#515ce6',
  '#9e5fff',
  '#ff5583',
];

interface ColorpickerOptions {
  defaultColor?: string;
  toggleDirection?: 'up' | 'down';
  usageStatistics?: boolean;
}

interface PickerInstance {
  on: (_eventName: string, _handler: (_value: any) => void) => void;
  off: () => void;
  destroy: () => void;
}

class Colorpicker {
  colorpickerElement: HTMLElement;
  usageStatistics?: boolean;

  private _show: boolean;
  private _colorpickerElement: HTMLElement;
  private _toggleDirection: 'up' | 'down';
  private _color: string;

  picker!: PickerInstance;
  pickerElement!: HTMLElement;
  pickerControl!: HTMLElement;
  colorElement!: HTMLElement;

  eventHandler!: {
    pickerToggle: (_event: MouseEvent) => void;
    pickerHide: () => void;
  };

  constructor(
    colorpickerElement: HTMLElement,
    { defaultColor = '#7e7e7e', toggleDirection = 'up', usageStatistics }: ColorpickerOptions
  ) {
    this.colorpickerElement = colorpickerElement;
    this.usageStatistics = usageStatistics;

    this._show = false;
    this._colorpickerElement = colorpickerElement;
    this._toggleDirection = toggleDirection;

    this._makePickerButtonElement(defaultColor);
    this._makePickerLayerElement(
      colorpickerElement,
      colorpickerElement.getAttribute('title') || ''
    );
    this._color = defaultColor;

    this.picker = tuiColorPicker.create({
      container: this.pickerElement,
      preset: PICKER_COLOR,
      color: defaultColor,
      usageStatistics: this.usageStatistics,
    }) as PickerInstance;

    this._addEvent();
  }

  destroy(): void {
    this._removeEvent();
    this.picker.destroy();
    this.colorpickerElement.innerHTML = '';

    forEach(this, (_value, key) => {
      this[key] = null;
    });
  }

  get color(): string {
    return this._color;
  }

  set color(color: string) {
    this._color = color;
    this._changeColorElement(color);
  }

  private _changeColorElement(color: string): void {
    if (color) {
      this.colorElement.classList.remove('transparent');
      this.colorElement.style.backgroundColor = color;
    } else {
      this.colorElement.style.backgroundColor = '#fff';
      this.colorElement.classList.add('transparent');
    }
  }

  private _makePickerButtonElement(defaultColor: string): void {
    this.colorpickerElement.classList.add('tui-image-editor-button');

    this.colorElement = document.createElement('div');
    this.colorElement.className = 'color-picker-value';

    if (defaultColor) {
      this.colorElement.style.backgroundColor = defaultColor;
    } else {
      this.colorElement.classList.add('transparent');
    }
  }

  private _makePickerLayerElement(colorpickerElement: HTMLElement, title: string): void {
    const label = document.createElement('label');
    const triangle = document.createElement('div');

    this.pickerControl = document.createElement('div');
    this.pickerControl.className = 'color-picker-control';

    this.pickerElement = document.createElement('div');
    this.pickerElement.className = 'color-picker';

    label.innerHTML = title;
    triangle.className = 'triangle';

    this.pickerControl.appendChild(this.pickerElement);
    this.pickerControl.appendChild(triangle);

    colorpickerElement.appendChild(this.pickerControl);
    colorpickerElement.appendChild(this.colorElement);
    colorpickerElement.appendChild(label);
  }

  private _addEvent(): void {
    this.picker.on('selectColor', (value: { color: string }) => {
      this._changeColorElement(value.color);
      this._color = value.color;
      // from CustomEvents.mixin
      // @ts-expect-error: injected by mixin at runtime
      this.fire('change', value.color);
    });

    this.eventHandler = {
      pickerToggle: this._pickerToggleEventHandler.bind(this),
      pickerHide: () => this.hide(),
    };

    this.colorpickerElement.addEventListener('click', this.eventHandler.pickerToggle);
    document.body.addEventListener('click', this.eventHandler.pickerHide);
  }

  private _removeEvent(): void {
    this.colorpickerElement.removeEventListener('click', this.eventHandler.pickerToggle);
    document.body.removeEventListener('click', this.eventHandler.pickerHide);
    this.picker.off();
  }

  private _pickerToggleEventHandler(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const isInPickerControl = target && this._isElementInColorPickerControl(target);

    if (!isInPickerControl || (isInPickerControl && this._isPaletteButton(target!))) {
      this._show = !this._show;
      this.pickerControl.style.display = this._show ? 'block' : 'none';
      this._setPickerControlPosition();
      // @ts-expect-error: injected by mixin at runtime
      this.fire('changeShow', this);
    }

    event.stopPropagation();
  }

  private _isPaletteButton(target: HTMLElement): boolean {
    return target.className === 'tui-colorpicker-palette-button';
  }

  private _isElementInColorPickerControl(element: HTMLElement): boolean {
    let parentNode: HTMLElement | null = element;

    while (parentNode && parentNode !== document.body) {
      if (parentNode === this.pickerControl) {
        return true;
      }
      parentNode = parentNode.parentElement;
    }

    return false;
  }

  hide(): void {
    this._show = false;
    this.pickerControl.style.display = 'none';
  }

  private _setPickerControlPosition(): void {
    const controlStyle = this.pickerControl.style;
    const halfPickerWidth = this._colorpickerElement.clientWidth / 2 + 2;
    const left = this.pickerControl.offsetWidth / 2 - halfPickerWidth;
    let top = (this.pickerControl.offsetHeight + 10) * -1;

    if (this._toggleDirection === 'down') {
      top = 30;
    }

    controlStyle.top = `${top}px`;
    controlStyle.left = `-${left}px`;
  }
}

// mixin adds fire/on/off/once/etc at runtime
CustomEvents.mixin(Colorpicker as any);

export default Colorpicker;
