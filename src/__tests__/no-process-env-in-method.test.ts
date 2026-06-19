import rule from '../rules/no-process-env-in-method.js';
import { makeTester } from '../test-utils.js';

const SRC = '/src/auth/auth.service.ts';
const CONFIG = '/src/config/jwt.config.ts';
const BOOT = '/src/bootstrap.ts';

const ruleTester = makeTester();
ruleTester.run('no-process-env-in-method', rule, {
  valid: [
    { code: 'const SECRET = process.env.JWT_SECRET', filename: SRC },
    { code: 'class C { get() { return process.env.X } }', filename: CONFIG },
    { code: 'class C { get() { return process.env.X } }', filename: BOOT },
    {
      code: 'class C { get() {\n  return process.env.X // @inline-env-ok: override\n} }',
      filename: SRC,
    },
  ],
  invalid: [
    {
      code: 'class A { getSecret() { return process.env.JWT_SECRET } }',
      filename: SRC,
      errors: [{ messageId: 'noEnvInMethod' }],
    },
    {
      code: 'class A { static build() { return process.env.APP_MODE } }',
      filename: SRC,
      errors: [{ messageId: 'noEnvInMethod' }],
    },
    {
      code: 'class A { readonly mode = process.env.NODE_ENV }',
      filename: SRC,
      errors: [{ messageId: 'noEnvInMethod' }],
    },
    {
      code: 'class A { handle = () => process.env.PORT }',
      filename: SRC,
      errors: [{ messageId: 'noEnvInMethod' }],
    },
  ],
});
