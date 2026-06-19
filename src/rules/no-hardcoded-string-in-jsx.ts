import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');

const ATTR_ALLOWLIST = new Set([
  'testID',
  'id',
  'key',
  'type',
  'className',
  'style',
  'href',
  'src',
  'name',
]);
const ATTR_DENYLIST = new Set([
  'placeholder',
  'label',
  'title',
  'alt',
  'accessibilityLabel',
  'accessibilityHint',
]);

function hasLetter(s: string): boolean {
  return /\p{L}/u.test(s);
}

function hasStringLiteral(node: TSESTree.Node): boolean {
  if (node.type === 'Literal' && typeof node.value === 'string' && hasLetter(node.value))
    return true;
  if (node.type === 'BinaryExpression' && node.operator === '+') {
    return hasStringLiteral(node.left) || hasStringLiteral(node.right);
  }
  return false;
}

export default createRule({
  name: 'no-hardcoded-string-in-jsx',
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow hardcoded user-visible strings in JSX.' },
    hasSuggestions: true,
    messages: {
      hardcodedString: "Hardcoded string in JSX. Use t('key') or t('key', { count }) for plurals.",
      wrapWithT: "Wrap with t('')",
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    return {
      JSXText(node) {
        const trimmed = node.value.trim();
        if (!trimmed || !hasLetter(trimmed)) return;
        context.report({
          messageId: 'hardcodedString',
          node,
          suggest: [
            { messageId: 'wrapWithT', fix: (f) => f.replaceText(node, `{t('${trimmed}')}`) },
          ],
        });
      },
      JSXAttribute(node) {
        const name = node.name.type === 'JSXIdentifier' ? node.name.name : '';
        if (!name) return;
        if (ATTR_ALLOWLIST.has(name)) return;
        if (name.startsWith('aria-')) return;
        if (!ATTR_DENYLIST.has(name)) return;
        if (
          node.value?.type === 'Literal' &&
          typeof node.value.value === 'string' &&
          hasLetter(node.value.value)
        ) {
          context.report({ messageId: 'hardcodedString', node: node.value });
        }
      },
      'JSXExpressionContainer > BinaryExpression'(node: TSESTree.BinaryExpression) {
        if (node.operator !== '+') return;
        if (hasStringLiteral(node)) context.report({ messageId: 'hardcodedString', node });
      },
    };
  },
});
