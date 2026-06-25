import rule from '../rules/require-error-logged.js';
import { makeTester } from '../test-utils.js';
const ruleTester = makeTester();
ruleTester.run('require-error-logged', rule, {
  valid: [
    { code: `try {} catch(e) { this.logger.error('m', { cause: e }); return null }` },
    { code: `try {} catch(e) { log.warn('m', e); return null }` },
    { code: `try {} catch(e) { throw new Error('m', { cause: e }) }` },
    { code: 'try {} catch(e) { throw e }' },
  ],
  invalid: [
    { code: 'try {} catch(e) { return null }', errors: [{ messageId: 'notLogged' }] },
    {
      code: `try {} catch(e) { this.logger.error('something failed'); return null }`,
      errors: [{ messageId: 'notLogged' }],
    },
    {
      code: `try {} catch(e) { this.logger.info('caught', { e }); return null }`,
      errors: [{ messageId: 'notLogged' }],
    },
  ],
});
