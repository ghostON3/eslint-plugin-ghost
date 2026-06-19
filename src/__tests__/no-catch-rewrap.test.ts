import rule from '../rules/no-catch-rewrap.js';
import { makeTester } from '../test-utils.js';
const ruleTester = makeTester();
ruleTester.run('no-catch-rewrap', rule, {
  valid: [
    { code: `try {} catch(e) { throw new Error('m', { cause: e }) }` },
    { code: `try {} catch(e) { throw new DomainException({ code: 'X', cause: e }) }` },
    { code: 'try {} catch(e) { throw e }' },
    { code: 'try {} catch(e) { throw new Error(e.message) }' },
  ],
  invalid: [
    {
      code: `try {} catch(e) { throw new Error('DB write failed') }`,
      errors: [{ messageId: 'noCause' }],
    },
    {
      code: `try {} catch(e) { throw new InternalServerErrorException('oops') }`,
      errors: [{ messageId: 'noCause' }],
    },
  ],
});
