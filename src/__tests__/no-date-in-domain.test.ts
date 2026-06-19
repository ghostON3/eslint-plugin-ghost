import rule from '../rules/no-date-in-domain.js';
import { makeTester } from '../test-utils.js';

const DOMAIN = '/repo/packages/app/src/slots/domain/slot.service.ts';
const INFRA = '/repo/packages/app/src/slots/infra/slot.repo.ts';

const ruleTester = makeTester();
ruleTester.run('no-date-in-domain', rule, {
  valid: [
    { code: 'new Date()', filename: INFRA },
    { code: 'new Date(ts)', filename: DOMAIN },
    { code: `new Date('2024-01-01')`, filename: DOMAIN },
    { code: 'new Date(2024, 0, 1)', filename: DOMAIN },
    { code: 'new Date(0)', filename: DOMAIN },
    { code: `Date.parse('2024')`, filename: DOMAIN },
    { code: 'new Date() // @inline-time-ok: test seed', filename: DOMAIN },
    { code: 'Date.now() // @inline-time-ok: perf', filename: DOMAIN },
  ],
  invalid: [
    { code: 'new Date()', filename: DOMAIN, errors: [{ messageId: 'noDomain' }] },
    { code: 'Date.now()', filename: DOMAIN, errors: [{ messageId: 'noDomain' }] },
    {
      code: 'class S { find() { return new Date() } }',
      filename: DOMAIN,
      errors: [{ messageId: 'noDomain' }],
    },
    {
      code: 'class S { static seed() { return new Date() } }',
      filename: DOMAIN,
      errors: [{ messageId: 'noDomain' }],
    },
    {
      code: 'class S { readonly created = new Date() }',
      filename: DOMAIN,
      errors: [{ messageId: 'noDomain' }],
    },
  ],
});
