// Example flat config (ESLint 9+).
// `npm i -D eslint-plugin-ghost`, then:
import ghost from 'eslint-plugin-ghost';

export default [
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { ghost },
    rules: {
      // Pull in the curated set...
      ...ghost.configs.recommended.rules,

      // ...or pick rules individually:
      // 'ghost/no-test-only': 'error',
      // 'ghost/no-process-env-in-method': 'error',
    },
  },
];
