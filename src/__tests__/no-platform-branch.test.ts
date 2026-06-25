import rule from '../rules/no-platform-branch.js';
import { makeTester } from '../test-utils.js';

const JSX = { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } };
const ruleTester = makeTester();
ruleTester.run('no-platform-branch', rule, {
  valid: [
    { code: 'const s = Platform.select({ ios: { padding: 16 }, android: { padding: 12 } })' },
    { code: 'const isDesktop = isTauri()' },
    { code: 'function helper() { return Platform.OS }' },
  ],
  invalid: [
    {
      ...JSX,
      code: 'function Header() { return Platform.isTV ? <A /> : <B /> }',
      errors: [{ messageId: 'noPlatformBranch' }],
    },
    {
      ...JSX,
      code: 'function Footer() { return isTauri() ? <A /> : <B /> }',
      errors: [{ messageId: 'noPlatformBranch' }],
    },
    {
      ...JSX,
      code: 'function Nav() { return window.__TAURI__ ? <A /> : <B /> }',
      errors: [{ messageId: 'noPlatformBranch' }],
    },
    {
      ...JSX,
      code: `function S() { return <V>{Platform.OS === 'ios' ? <A/> : <B/>}</V> }`,
      errors: [{ messageId: 'noPlatformBranch' }],
    },
    {
      ...JSX,
      code: 'function Header() { const c = Platform.isTV ? <A/> : <B/>; return c }',
      errors: [{ messageId: 'noPlatformBranch' }],
    },
  ],
});
