const path = require('path');

const babelConfig = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' }, modules: 'commonjs' }],
    ['@babel/preset-typescript'],
  ],
};

module.exports = {
  rootDir: '.',
  testEnvironment: 'jsdom',
  moduleFileExtensions: ['ts', 'js'],
  transform: {
    '^.+\\.[jt]s$': ['babel-jest', babelConfig],
    '^.+\\.svg$': '<rootDir>/__mocks__/svgMock.js',
    '^.+\\.styl$': '<rootDir>/__mocks__/stylusMock.js',
  },
  transformIgnorePatterns: ['<rootDir>/node_modules/'],
  testMatch: ['<rootDir>/lib/tests/**/*.spec.ts'],
  testPathIgnorePatterns: ['<rootDir>/old-tui-image-editor/'],
  roots: ['<rootDir>/lib', '<rootDir>/__mocks__'],
  clearMocks: true,
  moduleNameMapper: {
    '^canvas$': '<rootDir>/__mocks__/emptyMock.js',
    '^@/(.*)$': '<rootDir>/lib/src/ts/$1',
    '^@css/(.*)$': '<rootDir>/lib/src/css/$1',
    '^@svg/(.*)$': '<rootDir>/lib/src/svg/$1',
    '^fixtures/(.*)$': '<rootDir>/__mocks__/fileMock.js',
  },
  setupFiles: [path.resolve(__dirname, './jest-setup.js')],
  setupFilesAfterEnv: ['<rootDir>/lib/tests/index.js'],
};
