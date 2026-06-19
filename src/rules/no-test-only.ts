import { ESLintUtils } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(
  () =>
    'https://github.com/ghostON3/elo-evolution-v2/blob/main/docs/superpowers/specs/2026-05-03-ast-enforcement-design.md',
);

export default createRule({
  name: 'no-test-only',
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow focused test markers (.only / fit / fdescribe) in committed code.',
    },
    messages: {
      noTestOnly: 'Focused test must not be committed. Use --testNamePattern locally.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      CallExpression(node) {
        const callee = node.callee;
        if (
          callee.type === 'MemberExpression' &&
          callee.property.type === 'Identifier' &&
          callee.property.name === 'only' &&
          callee.object.type === 'Identifier' &&
          ['it', 'test', 'describe'].includes(callee.object.name)
        ) {
          context.report({ messageId: 'noTestOnly', node });
        }
        if (callee.type === 'Identifier' && ['fit', 'fdescribe'].includes(callee.name)) {
          context.report({ messageId: 'noTestOnly', node });
        }
      },
    };
  },
});
