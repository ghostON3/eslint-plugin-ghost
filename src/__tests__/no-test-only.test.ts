import rule from '../rules/no-test-only.js';
import { makeTester } from '../test-utils.js';

const ruleTester = makeTester();
ruleTester.run('no-test-only', rule, {
  valid: [
    { code: `it('works', () => {})` },
    { code: `test('works', () => {})` },
    { code: `describe('s', () => {})` },
    { code: 'const only = true' },
  ],
  invalid: [
    { code: `it.only('x', () => {})`, errors: [{ messageId: 'noTestOnly' }] },
    { code: `test.only('x', () => {})`, errors: [{ messageId: 'noTestOnly' }] },
    { code: `describe.only('s', () => {})`, errors: [{ messageId: 'noTestOnly' }] },
    { code: `fit('x', () => {})`, errors: [{ messageId: 'noTestOnly' }] },
    { code: `fdescribe('s', () => {})`, errors: [{ messageId: 'noTestOnly' }] },
  ],
});
