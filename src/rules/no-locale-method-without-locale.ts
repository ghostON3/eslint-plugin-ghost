import { ESLintUtils } from '@typescript-eslint/utils';
const createRule = ESLintUtils.RuleCreator(() => '');
const INTL_CLASSES = new Set(['DateTimeFormat', 'NumberFormat', 'RelativeTimeFormat', 'Collator']);

export default createRule({
  name: 'no-locale-method-without-locale',
  meta: {
    type: 'suggestion',
    docs: { description: 'Intl constructors must receive an explicit locale.' },
    messages: {
      missingLocale:
        'Pass an explicit locale to {{name}}. Implicit locale produces inconsistent output.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      NewExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'Intl' &&
          node.callee.property.type === 'Identifier' &&
          INTL_CLASSES.has(node.callee.property.name) &&
          node.arguments.length === 0
        ) {
          context.report({
            messageId: 'missingLocale',
            node,
            data: { name: `Intl.${node.callee.property.name}` },
          });
        }
      },
    };
  },
});
