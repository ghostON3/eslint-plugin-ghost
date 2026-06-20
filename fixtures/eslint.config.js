// Flat config that loads the BUILT plugin (dist) and applies the recommended set.
// Used by the proof script to lint fixtures/violations.ts through the real
// ESLint engine.
import tsParser from '@typescript-eslint/parser';
import ghost from '../dist/index.js';

export default [
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { ghost },
    rules: {
      ...ghost.configs.recommended.rules,
    },
  },
];
