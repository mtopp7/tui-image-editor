export interface LocaleDictionary {
  [key: string]: string;
}

export default class Locale {
  private _locale: LocaleDictionary;

  constructor(locale: LocaleDictionary) {
    this._locale = locale;
  }

  /**
   * Localize a message key
   */
  localize(message: string): string {
    return this._locale[message] || message;
  }
}
