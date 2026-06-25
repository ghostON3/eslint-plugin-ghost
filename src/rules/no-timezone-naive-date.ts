import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator(() => '');
const DISPLAY = [/presenter/i, /response/i];
const STORAGE = [/repository/i, /store/i, /migration/i, /schema/i, /logger/i];
const STORAGE_VARS = new Set(['isoString', 'iso', 'timestamp', 'serialized']);

function isDisplayLayer(filename: string): boolean {
  if (STORAGE.some((p) => p.test(filename))) return false;
  return (
    DISPLAY.some((p) => p.test(filename)) || filename.endsWith('.tsx') || filename.endsWith('.jsx')
  );
}

function isStorageVar(node: TSESTree.CallExpression): boolean {
  const p = node.parent;
  return (
    p?.type === 'VariableDeclarator' && p.id.type === 'Identifier' && STORAGE_VARS.has(p.id.name)
  );
}

export default createRule({
  name: 'no-timezone-naive-date',
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow .toISOString() in display-layer files.' },
    messages: {
      timezoneNaive:
        '.toISOString() loses timezone. Use Intl.DateTimeFormat in display layer. // @timezone-ok: <reason> to suppress.',
    },
    schema: [],
  },
  defaultOptions: [],
  create(context) {
    if (!isDisplayLayer(context.filename)) return {};
    return {
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'toISOString' &&
          node.arguments.length === 0 &&
          !isStorageVar(node)
        ) {
          const src = context.sourceCode;
          const after = src.getTokenAfter(node, { includeComments: true });
          if (after?.type === 'Line' && after.value.includes('@timezone-ok')) return;
          context.report({ messageId: 'timezoneNaive', node });
        }
      },
    };
  },
});
