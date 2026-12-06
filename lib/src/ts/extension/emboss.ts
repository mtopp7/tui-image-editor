import * as fabric from 'fabric';

class Emboss extends fabric.filters.Convolute {
  static type = 'Emboss';

  constructor(options = {}) {
    super({
      ...options,
      matrix: [1, 1, 1, 1, 0.7, -1, -1, -1, -1],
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
        // Emboss matrix: [1, 1, 1, 1, 0.7, -1, -1, -1, -1]
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, -uStepH)) * 1.0;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, -uStepH)) * 1.0;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, -uStepH)) * 1.0;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, 0.0)) * 1.0;
        color += texture2D(uTexture, vTexCoord) * 0.7;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, 0.0)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(-uStepW, uStepH)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(0.0, uStepH)) * -1.0;
        color += texture2D(uTexture, vTexCoord + vec2(uStepW, uStepH)) * -1.0;
        float alpha = texture2D(uTexture, vTexCoord).a;
        gl_FragColor = color;
        gl_FragColor.a = alpha;
      }
    `;
  }
}

export default Emboss;
