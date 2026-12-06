import extend from 'tui-code-snippet/object/extend';
import forEach from 'tui-code-snippet/collection/forEach';
import style from '@/ui/template/style';
import standardTheme from '@/ui/theme/standard';
import { styleLoad } from '@/util';

import icon from '@svg/default.svg';

export interface ThemeDictionary {
  [key: string]: any;
}

export default class Theme {
  styles: Record<string, any>;

  constructor(customTheme: ThemeDictionary = {}) {
    // Merge standard + custom theme, then flatten
    this.styles = this._changeToObject(extend({}, standardTheme, customTheme));

    // Inject CSS into DOM
    styleLoad(this._styleMaker());

    // Load default SVG icons once
    this._loadDefaultSvgIcon();
  }

  /**
   * Get a style value or CSS text
   */
  getStyle(type: string): any {
    let result: any;
    const firstProperty = type.replace(/\..+$/, '');
    const option = this.styles[type];

    switch (type) {
      case 'common.bi':
        result = this.styles[type].image;
        break;

      case 'menu.icon':
        result = {
          active: this.styles[`${firstProperty}.activeIcon`],
          normal: this.styles[`${firstProperty}.normalIcon`],
          hover: this.styles[`${firstProperty}.hoverIcon`],
          disabled: this.styles[`${firstProperty}.disabledIcon`],
        };
        break;

      case 'submenu.icon':
        result = {
          active: this.styles[`${firstProperty}.activeIcon`],
          normal: this.styles[`${firstProperty}.normalIcon`],
        };
        break;

      case 'submenu.label':
        result = {
          active: this._makeCssText(this.styles[`${firstProperty}.activeLabel`]),
          normal: this._makeCssText(this.styles[`${firstProperty}.normalLabel`]),
        };
        break;

      case 'submenu.partition':
        result = {
          vertical: this._makeCssText(
            extend({}, option, { borderLeft: `1px solid ${option.color}` })
          ),
          horizontal: this._makeCssText(
            extend({}, option, { borderBottom: `1px solid ${option.color}` })
          ),
        };
        break;

      case 'range.disabledPointer':
      case 'range.disabledBar':
      case 'range.disabledSubbar':
      case 'range.pointer':
      case 'range.bar':
      case 'range.subbar':
        option.backgroundColor = option.color;
        result = this._makeCssText(option);
        break;

      default:
        result = this._makeCssText(option);
        break;
    }

    return result;
  }

  /**
   * Build CSS text for injection
   */
  private _styleMaker(): string {
    const submenuLabelStyle = this.getStyle('submenu.label');
    const submenuPartitionStyle = this.getStyle('submenu.partition');

    return style({
      subMenuLabelActive: submenuLabelStyle.active,
      subMenuLabelNormal: submenuLabelStyle.normal,
      submenuPartitionVertical: submenuPartitionStyle.vertical,
      submenuPartitionHorizontal: submenuPartitionStyle.horizontal,

      biSize: this.getStyle('common.bisize'),
      subMenuRangeTitle: this.getStyle('range.title'),
      submenuRangePointer: this.getStyle('range.pointer'),
      submenuRangeBar: this.getStyle('range.bar'),
      submenuRangeSubbar: this.getStyle('range.subbar'),

      submenuDisabledRangePointer: this.getStyle('range.disabledPointer'),
      submenuDisabledRangeBar: this.getStyle('range.disabledBar'),
      submenuDisabledRangeSubbar: this.getStyle('range.disabledSubbar'),

      submenuRangeValue: this.getStyle('range.value'),
      submenuColorpickerTitle: this.getStyle('colorpicker.title'),
      submenuColorpickerButton: this.getStyle('colorpicker.button'),
      submenuCheckbox: this.getStyle('checkbox'),
      menuIconSize: this.getStyle('menu.iconSize'),
      submenuIconSize: this.getStyle('submenu.iconSize'),
      menuIconStyle: this.getStyle('menu.icon'),
      submenuIconStyle: this.getStyle('submenu.icon'),
    });
  }

  /**
   * Convert theme keys like "menu.activeIcon" → { menu: { activeIcon: value } }
   */
  private _changeToObject(styleOptions: ThemeDictionary): Record<string, any> {
    const styleObject: Record<string, any> = {};

    forEach(styleOptions, (value, key) => {
      const keyExplode = key.match(/^(.+)\.([a-z]+)$/i);
      if (!keyExplode) return;

      const [, property, subProperty] = keyExplode;

      if (!styleObject[property]) {
        styleObject[property] = {};
      }
      styleObject[property][subProperty] = value;
    });

    return styleObject;
  }

  /**
   * Convert style object → CSS text
   */
  private _makeCssText(styleObject: Record<string, any>): string {
    const converterStack: string[] = [];

    forEach(styleObject, (value, key) => {
      if (key === 'backgroundImage' && value !== 'none') {
        value = `url(${value})`;
      }

      converterStack.push(`${this._toUnderScore(key)}: ${value}`);
    });

    return converterStack.join(';');
  }

  /**
   * camelCase → kebab-case
   */
  private _toUnderScore(targetString: string): string {
    return targetString.replace(/([A-Z])/g, (_, letter) => `-${letter.toLowerCase()}`);
  }

  /**
   * Inject default SVG icon set into DOM
   */
  private _loadDefaultSvgIcon(): void {
    if (!document.getElementById('tui-image-editor-svg-default-icons')) {
      const parser = new DOMParser();
      const encodedURI = icon.replace(/data:image\/svg\+xml;base64,/, '');
      const dom = parser.parseFromString(atob(encodedURI), 'text/xml');

      document.body.appendChild(dom.documentElement);
    }
  }

  private _makeIconClassName(iconType: string, isSubmenu: boolean): string {
    const iconStyleInfo = isSubmenu ? this.getStyle('submenu.icon') : this.getStyle('menu.icon');
    const { path, name } = iconStyleInfo[iconType];

    return path && name ? iconType : `${iconType} use-default`;
  }

  private _makeSvgIconPrefix(iconType: string, isSubmenu: boolean): string {
    const iconStyleInfo = isSubmenu ? this.getStyle('submenu.icon') : this.getStyle('menu.icon');
    const { path, name } = iconStyleInfo[iconType];

    return path && name ? `${path}#${name}-` : '#';
  }

  private _makeSvgItem(useIconTypes: string[], menuName: string, isSubmenu: boolean): string {
    return useIconTypes
      .map((iconType) => {
        const svgIconPrefix = this._makeSvgIconPrefix(iconType, isSubmenu);
        const iconName = this._toUnderScore(menuName);
        const svgIconClassName = this._makeIconClassName(iconType, isSubmenu);

        return `<use xlink:href="${svgIconPrefix}ic-${iconName}" class="${svgIconClassName}"/>`;
      })
      .join('');
  }

  /**
   * Public API: build SVG icon set
   */
  makeMenSvgIconSet(useIconTypes: string[], menuName: string, isSubmenu = false): string {
    return `<svg class="svg_ic-${isSubmenu ? 'submenu' : 'menu'}">${this._makeSvgItem(
      useIconTypes,
      menuName,
      isSubmenu
    )}</svg>`;
  }
}
