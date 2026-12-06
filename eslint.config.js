import js from '@eslint/js';
import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';

export default [
  {
    ignores: ['node_modules', 'dist', '**/*.js', 'eslint.config.js'],
  },
  {
    files: ['lib/src/**/*.ts', 'lib/src/**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: './tsconfig.json',
      },
      globals: {
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        alert: 'readonly',
        atob: 'readonly',
        Blob: 'readonly',
        DOMParser: 'readonly',
        XMLHttpRequest: 'readonly',
        location: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...tsPlugin.configs.recommended.rules,
      'no-console': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/no-this-alias': 'warn',
      'prefer-const': 'error',
      'no-var': 'error',
      'no-prototype-builtins': 'warn',
      'no-undef': 'error',
      'no-unexpected-multiline': 'warn',
      'no-useless-assignment': 'error',
      'no-import-assign': 'warn',
      'require-jsdoc': 'off',
    },
  },
];
