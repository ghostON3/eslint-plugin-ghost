import rule from '../rules/no-hardcoded-user-message.js';
import { makeTester } from '../test-utils.js';
const ruleTester = makeTester();
ruleTester.run('no-hardcoded-user-message', rule, {
  valid: [
    { code: `throw new BadRequestException({ code: 'USER_NOT_FOUND' })` },
    { code: `throw new NotFoundException({ code: 'SLOT_NOT_FOUND' })` },
    { code: `this.logger.error('payment failed', { cause: e })` },
    { code: 'const msg = getMsg(); throw new BadRequestException(msg)' },
  ],
  invalid: [
    {
      code: `throw new BadRequestException('User not found')`,
      errors: [{ messageId: 'hardcodedUserMessage' }],
    },
    {
      code: `throw new NotFoundException('Slot does not exist')`,
      errors: [{ messageId: 'hardcodedUserMessage' }],
    },
    {
      code: `throw new HttpException('Not allowed', 403)`,
      errors: [{ messageId: 'hardcodedUserMessage' }],
    },
    {
      code: `throw new CustomError('something went wrong')`,
      errors: [{ messageId: 'hardcodedUserMessage' }],
    },
  ],
});
