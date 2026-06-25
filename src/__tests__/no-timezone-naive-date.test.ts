import rule from '../rules/no-timezone-naive-date.js';
import { makeTester } from '../test-utils.js';
const PRESENTER = '/src/slot/slot.presenter.ts';
const REPO = '/src/slot/slot.repository.ts';
const ruleTester = makeTester();
ruleTester.run('no-timezone-naive-date', rule, {
  valid: [
    { code: 'date.toISOString()', filename: REPO },
    { code: 'const iso = date.toISOString()', filename: PRESENTER },
    { code: 'const timestamp = slot.start.toISOString()', filename: PRESENTER },
  ],
  invalid: [
    {
      code: 'class P { toResponse(s) { return { start: s.start.toISOString() } } }',
      filename: PRESENTER,
      errors: [{ messageId: 'timezoneNaive' }],
    },
  ],
});
