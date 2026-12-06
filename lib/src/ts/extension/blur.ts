import * as fabric from 'fabric';

class Blur extends fabric.filters.Convolute {
  static type = 'Blur';

  constructor(options = {}) {
    super({
      ...options,
      matrix: [1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9],
    });
  }

  getFragmentSource() {
    return `
      precision highp float;
      uniform sampler2D uTexture;
      uniform float uStepW;
      uniform float uStepH;
      varying vec2 vTexCoord;
      void main() {
        vec4 color = vec4(0, 0, 0, 0);
        // Box blur matrix: 1/9 for all 9 pixels
        float factor = 1.0 / 9.0;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, -uStepH)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, -uStepH)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, -uStepH)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, 0.0)) * factor;
        color += texture2D(uTexture, vTexCoord) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, 0.0)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, uStepH)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, uStepH)) * factor;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, uStepH)) * factor;
        float alpha = texture2D(uTexture, vTexCoord).a;
        gl_FragColor = color;
        gl_FragColor.a = alpha;
      }
    `;
  }
}

export default Blur;
