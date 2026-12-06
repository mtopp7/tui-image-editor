import * as fabric from 'fabric';

class Sharpen extends fabric.filters.Convolute {
  static type = 'Sharpen';

  constructor(options = {}) {
    super({
      ...options,
      matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0],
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
        // Sharpen matrix: [0, -1, 0, -1, 5, -1, 0, -1, 0]
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, -uStepH)) * 0.0;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, -uStepH)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, -uStepH)) * 0.0;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, 0.0)) * -1.0;
        color += texture2D(uTexture, vTexCoord) * 5.0;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, 0.0)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, uStepH)) * 0.0;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, uStepH)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, uStepH)) * 0.0;
        float alpha = texture2D(uTexture, vTexCoord).a;
        gl_FragColor = color;
        gl_FragColor.a = alpha;
      }
    `;
  }
}

export default Sharpen;
