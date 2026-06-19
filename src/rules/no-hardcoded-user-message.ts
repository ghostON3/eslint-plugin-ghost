import { ESLintUtils } from '@typescript-eslint/utils';
const createRule = ESLintUtils.RuleCreator(() => '');

const KNOWN = new Set([
  'BadRequestException',
  'UnauthorizedException',
  'ForbiddenException',
  'NotFoundException',
  'ConflictException',
  'UnprocessableEntityException',
  'InternalServerErrorException',
  'HttpException',
]);

function isExceptionClass(name: string): boolean {
  return KNOWN.has(name) || name.endsWith('Exception') || name.endsWith('Error');
}

export default createRule({
  name: 'no-hardcoded-user-message',
  meta: {
    type: 'suggestion',
    docs: { description: 'Exception constructors must not receive raw English string literals.' },
    messages: {
      hardcodedUserMessage:
        "Pass { code: 'ERROR_CODE' } instead of a raw string. Client resolves codes to locale strings.",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      NewExpression(node) {
        if (
          node.callee.type === 'Identifier' &&
          isExceptionClass(node.callee.name) &&
          node.arguments.length >= 1
        ) {
          const first = node.arguments[0];
          if (first && first.type === 'Literal' && typeof first.value === 'string') {
            context.report({ messageId: 'hardcodedUserMessage', node: first });
          }
        }
      },
    };
  },
});
