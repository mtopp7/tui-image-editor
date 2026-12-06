declare module '@css/*.styl';
declare module '*.styl';
declare module '@css/index.styl';
declare module 'tui-image-editor' {
  const ImageEditor: any;
  export default ImageEditor;
}

declare global {
  interface Object {
    [key: string]: any;
  }

  interface Window {
    saveAs?: (_blob: Blob, _filename: string) => void;
  }

  const XDomainRequest: any;
}

export {};
