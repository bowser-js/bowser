import js from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import { configs, plugins } from 'eslint-config-airbnb-extended';

export default [
  { ignores: ['src/*.js', 'src/*.d.ts'] },
  js.configs.recommended,
  plugins.typescriptEslint,
  importPlugin.flatConfigs.recommended,
  // Stylistic plugin
  plugins.stylistic,
  // Import X plugin
  plugins.importX,
  // Airbnb base recommended config
  ...configs.base.recommended,
  ...configs.base.typescript,
  {
    files: ['**/*.{js,mjs,cjs,ts}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-underscore-dangle': 0,
      'no-void': 0,
      'import/prefer-default-export': 1,
      'import-x/extensions': [
        'error',
        'always',
        {
          ignorePackages: true,
          js: 'always',
        },
      ],
      '@stylistic/max-len': 0,
      '@stylistic/arrow-parens': 0,
    },
  },
  {
    files: ['src/*.ts'],
    rules: {
      // Resolve .js imports with the TypeScript resolver, but check the
      // extension as written, before resolution changes it to .ts.
      'import/no-unresolved': 'off',
      'import-x/extensions': 'off',
      'import/extensions': ['error', 'always', { ignorePackages: true }],
    },
  },
];
